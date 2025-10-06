import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(request: Request) {
  console.log("=== GET /api/admin/orders called ===", new Date().toISOString())
  try {
    const { searchParams } = new URL(request.url)
    const storeId = searchParams.get('storeId')
    
    // Build where clause to filter by store if provided
    const whereClause: any = {}
    if (storeId) {
      whereClause.storeId = storeId
    }
    
    // Force fresh connection
    await prisma.$connect()
    
    const orders = await prisma.order.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
        confirmedBy: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
        shippingZone: true,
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
                image: true
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    })
    
    console.log("Found orders:", orders.length)
    console.log("Order statuses:", orders.map(o => `${o.id.slice(-8)}: ${o.status}`))
    
    const response = NextResponse.json(orders)
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate')
    response.headers.set('Pragma', 'no-cache')
    response.headers.set('Expires', '0')
    return response
  } catch (error) {
    console.error("Error fetching orders:", error)
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred";
    return NextResponse.json(
      { error: "Failed to fetch orders", details: errorMessage },
      { status: 500 }
    )
  }
} 