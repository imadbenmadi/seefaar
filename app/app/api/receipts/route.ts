import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

// GET /api/receipts - Get current user's receipts
export async function GET(request: Request) {
  try {
    const cookieStore = await cookies()
    const userSession = cookieStore.get("user_session")

    if (!userSession) {
      return NextResponse.json(
        { message: "Not authenticated" },
        { status: 401 }
      )
    }

    const userData = JSON.parse(userSession.value)

    const receipts = await prisma.receipt.findMany({
      where: { user: { email: userData.email } },
      include: {
        user: {
          select: { id: true, name: true, email: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json(receipts)
  } catch (error) {
    console.error("Error fetching user receipts:", error)
    return NextResponse.json(
      { error: "Failed to fetch receipts" },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}

// POST /api/receipts - Upload a new receipt for current user
export async function POST(request: Request) {
  try {
    const { storeName, amount, image } = await request.json()

    if (!storeName || !amount || !image) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    const cookieStore = await cookies()
    const userSession = cookieStore.get("user_session")

    if (!userSession) {
      return NextResponse.json(
        { message: "Not authenticated" },
        { status: 401 }
      )
    }

    const userData = JSON.parse(userSession.value)

    const user = await prisma.user.findFirst({ where: { email: userData.email } })
    if (!user) {
      return NextResponse.json(
        { message: "User not found" },
        { status: 404 }
      )
    }

    const receipt = await prisma.receipt.create({
      data: {
        userId: user.id,
        storeName,
        amount: parseFloat(amount),
        image,
        status: "PENDING"
      },
      include: {
        user: { select: { id: true, name: true, email: true } }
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
