import { NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"
import { cookies } from "next/headers"

const prisma = new PrismaClient()

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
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
    
    // Fetch the order with the given ID
    const order = await prisma.order.findUnique({
      where: {
        id: params.id,
      },
      include: {
        confirmedBy: {
          select: {
            id: true,
            name: true, 
            email: true,
            role: true,
          },
        },
        items: {
          select: {
            id: true,
            quantity: true,
            price: true,
            commission: true,
            commissionPercentage: true,
            commissionStatus: true,
            product: {
              select: {
                id: true,
                name: true,
                price: true,
                image: true,
              },
            },
          },
        },
      },
    })
    
    // If no order found or the order doesn't belong to the user
    if (!order || (order.userId !== user.id)) {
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
  } finally {
    await prisma.$disconnect()
  }
} 