import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { prisma } from "@/lib/prisma"

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const orderId = params.id;
  try {
    const order = await prisma.order.findUnique({
      where: {
        id: orderId,
      },
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
        items: {
          include: {
            product: {
              select: {
                name: true,
                price: true,
                image: true,
              },
            },
          },
        },
      },
    })
    if (!order) {
      return NextResponse.json(
        { error: "Order not found" },
        { status: 404 }
      )
    }
    return NextResponse.json(order)
  } catch (error) {
    console.error("Error fetching order:", error)
    return NextResponse.json(
      { error: "Failed to fetch order" },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  const orderId = params.id;
  
  console.log("=== PUT /api/admin/orders/[id] called ===")
  console.log("Order ID:", orderId)
  console.log("Request headers:", Object.fromEntries(request.headers.entries()))
  
  // Basic validation for order ID
  if (!orderId || orderId.trim().length === 0) {
    console.log("❌ Invalid order ID")
    return NextResponse.json(
      { error: "Invalid order ID" },
      { status: 400 }
    )
  }
  
  try {
    const data = await request.json()
    console.log("Request body:", data)
    
    // Validate status value
    const validStatuses = [
      "PENDING", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED",
      "NO_RESPONSE_DAY_1", "NO_RESPONSE_DAY_2", "NO_RESPONSE_DAY_3", 
      "POSTPONED", "CANCELLED_DURING_CONFIRMATION", "CANCELLED_DURING_DELIVERY",
      "CONFIRMED", "IN_DELIVERY"
    ]
    if (!data.status || !validStatuses.includes(data.status)) {
      return NextResponse.json(
        { error: "Invalid status value. Must be one of: " + validStatuses.join(", ") },
        { status: 400 }
      )
    }

    // Get the current user from the session
    const cookieStore = await cookies()
    const userSession = cookieStore.get("user_session")
    
    if (!userSession) {
      return NextResponse.json(
        { error: "Not authenticated" },
        { status: 401 }
      )
    }

    const userData = JSON.parse(userSession.value)
    const user = await prisma.user.findUnique({
      where: { email: userData.email }
    })

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      )
    }

    // First verify the order exists
    const existingOrder = await prisma.order.findUnique({
      where: { id: orderId }
    })
    
    if (!existingOrder) {
      return NextResponse.json(
        { error: "Order not found" },
        { status: 404 }
      )
    }
    
    console.log("Found existing order:", {
      id: existingOrder.id,
      currentStatus: existingOrder.status,
      updatingTo: data.status
    })

    // Update the order status with explicit transaction
    const order = await prisma.$transaction(async (tx: any) => {
      const updatedOrder = await tx.order.update({
        where: {
          id: orderId,
        },
        data: {
          status: data.status,
          statusUpdateDescription: data.description || null,
          confirmedById: user.id,
          updatedAt: new Date(),
        },
        include: {
          items: true,
          confirmedBy: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true
            }
          }
        }
      })
      
      console.log("Database update completed:", {
        orderId: updatedOrder.id,
        oldStatus: existingOrder.status,
        newStatus: updatedOrder.status,
        confirmedBy: updatedOrder.confirmedById
      })
      
      return updatedOrder
    })

    // Verify the update was successful by fetching the order again
    const verificationOrder = await prisma.order.findUnique({
      where: { id: orderId },
      select: { id: true, status: true, statusUpdateDescription: true, confirmedById: true }
    })
    
    console.log("Order status updated successfully:", {
      orderId,
      newStatus: order.status,
      description: order.statusUpdateDescription,
      confirmedBy: user.id
    })
    
    console.log("Verification check:", {
      orderId: verificationOrder?.id,
      verifiedStatus: verificationOrder?.status,
      matches: verificationOrder?.status === data.status
    })

    const response = NextResponse.json(order)
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate')
    response.headers.set('Pragma', 'no-cache')
    response.headers.set('Expires', '0')
    return response
  } catch (error) {
    console.error("Error updating order:", {
      orderId,
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined
    })
    
    // Check if it's a Prisma error
    if (error && typeof error === 'object' && 'code' in error) {
      console.error("Prisma error code:", error.code)
    }
    
    return NextResponse.json(
      { 
        error: "Failed to update order",
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    )
  }
} 