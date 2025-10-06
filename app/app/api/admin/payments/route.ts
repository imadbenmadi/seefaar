import { NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

// GET /api/admin/payments - Get all payments
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const storeId = searchParams.get('storeId')
    
    // Build where clause to filter by store if provided
    const whereClause: any = {}
    
    if (storeId) {
      whereClause.user = {
        storeId: storeId
      }
    }
    
    const payments = await prisma.payment.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        items: {
          include: {
            orderItem: {
              include: {
                product: {
                  select: {
                    id: true,
                    name: true,
                    image: true,
                  }
                }
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    return NextResponse.json(payments)
  } catch (error) {
    console.error("Error fetching payments:", error)
    return NextResponse.json(
      { error: "Failed to fetch payments" },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}

// POST /api/admin/payments - Create a new payment
export async function POST(request: Request) {
  try {
    const { userId, method, reference, notes, items } = await request.json()

    // Validate required fields
    if (!userId || !method || !items || !items.length) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    // Get eligible items (verified they exist and are APPROVED)
    // Note: We should also validate that all items belong to the same store
    const orderItems = await prisma.orderItem.findMany({
      where: {
        id: { in: items },
        commissionStatus: "APPROVED",
        order: {
          userId,
        }
      },
      include: {
        product: true,
        order: {
          select: {
            storeId: true
          }
        }
      }
    })

    // Validate that all order items belong to the same store
    if (orderItems.length > 0) {
      const firstStoreId = orderItems[0].order.storeId
      const allSameStore = orderItems.every(item => item.order.storeId === firstStoreId)
      
      if (!allSameStore) {
        return NextResponse.json(
          { error: "All order items must belong to the same store" },
          { status: 400 }
        )
      }
    }

    if (!orderItems.length) {
      return NextResponse.json(
        { error: "No eligible order items found" },
        { status: 400 }
      )
    }

    // Calculate total amount
    const totalAmount = orderItems.reduce(
      (total, item) => total + item.commission,
      0
    )

    // Create payment with items
    const payment = await prisma.payment.create({
      data: {
        userId,
        amount: totalAmount,
        status: "PENDING",
        method,
        reference,
        notes,
        items: {
          create: orderItems.map((item) => ({
            orderItemId: item.id,
            amount: item.commission,
          })),
        },
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        items: {
          include: {
            orderItem: {
              include: {
                product: {
                  select: {
                    id: true,
                    name: true,
                    image: true,
                  }
                }
              }
            }
          }
        }
      },
    })

    // Update order items status to PAID
    await prisma.orderItem.updateMany({
      where: {
        id: { in: orderItems.map((item) => item.id) },
      },
      data: {
        commissionStatus: "PAID",
      },
    })

    return NextResponse.json(payment)
  } catch (error) {
    console.error("Error creating payment:", error)
    return NextResponse.json(
      { error: "Failed to create payment" },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
} 