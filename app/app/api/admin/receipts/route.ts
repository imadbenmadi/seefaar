import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

// GET /api/admin/receipts - Get all receipts for management
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const userId = searchParams.get('userId')
    
    // Check authentication
    const cookieStore = await cookies()
    const userSession = cookieStore.get("user_session")

    if (!userSession) {
      return NextResponse.json(
        { message: "Not authenticated" },
        { status: 401 }
      )
    }

    const userData = JSON.parse(userSession.value)
    
    // Check if user is admin or super admin
    const user = await prisma.user.findUnique({
      where: { email: userData.email }
    })

    if (!user || (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN')) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 403 }
      )
    }

    // Build query conditions
    const whereConditions: any = {}
    
    if (status) {
      whereConditions.status = status
    }
    
    if (userId) {
      whereConditions.userId = userId
    }

    const receipts = await prisma.receipt.findMany({
      where: whereConditions,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(receipts)
  } catch (error) {
    console.error("Error fetching receipts:", error)
    return NextResponse.json(
      { error: "Failed to fetch receipts" },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}

// POST /api/admin/receipts - Upload a new receipt (for clients)
export async function POST(request: Request) {
  try {
    const { storeName, amount, image, appOfferId } = await request.json()

    // Validate required fields
    if (!storeName || !amount || !image) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    // Check authentication
    const cookieStore = await cookies()
    const userSession = cookieStore.get("user_session")

    if (!userSession) {
      return NextResponse.json(
        { message: "Not authenticated" },
        { status: 401 }
      )
    }

    const userData = JSON.parse(userSession.value)
    
    // Get user
    const user = await prisma.user.findUnique({
      where: { email: userData.email }
    })

    if (!user) {
      return NextResponse.json(
        { message: "User not found" },
        { status: 404 }
      )
    }

    // Create receipt
    const receipt = await prisma.receipt.create({
      data: {
        userId: user.id,
        storeName,
        amount: parseFloat(amount),
        image,
        status: "PENDING",
        appOfferId: appOfferId || null
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    })

    return NextResponse.json(receipt)
  } catch (error) {
    console.error("Error creating receipt:", error)
    return NextResponse.json(
      { error: "Failed to create receipt" },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}
