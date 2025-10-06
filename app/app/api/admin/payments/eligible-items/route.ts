import { NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

// GET /api/admin/payments/eligible-items - Get order items eligible for payment
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId")
    const storeId = searchParams.get("storeId")

    if (!userId) {
      return NextResponse.json(
        { error: "userId is required" },
        { status: 400 }
      )
    }

    // Build where clause to filter by store if provided
    const whereClause: any = {
      commissionStatus: "APPROVED",
      order: {
        userId: userId,
      }
    }

    if (storeId) {
      whereClause.order.storeId = storeId
    }

    // Find order items with APPROVED commission status for the given user
    const orderItems = await prisma.orderItem.findMany({
      where: whereClause,
      include: {
        product: {
          select: {
            id: true,
            name: true,
            image: true,
          }
        }
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    return NextResponse.json(orderItems)
  } catch (error) {
    console.error("Error fetching eligible items:", error)
    return NextResponse.json(
      { error: "Failed to fetch eligible items" },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
} 