import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

// GET /api/admin/withdrawals - Get all withdrawal requests with optional status filter
export async function GET(request: Request) {
  try {
    // Check admin authorization
    const cookieStore = await cookies()
    const userSession = cookieStore.get("user_session")

    if (!userSession) {
      return NextResponse.json(
        { message: "Not authenticated" },
        { status: 401 }
      )
    }

    try {
      const userData = JSON.parse(userSession.value)
      
      // Get user from database
      const user = await prisma.user.findUnique({
        where: { email: userData.email }
      })

      if (!user) {
        return NextResponse.json(
          { message: "User not found" },
          { status: 404 }
        )
      }

      if (user.role !== "ADMIN") {
        return NextResponse.json(
          { message: "Unauthorized" },
          { status: 403 }
        )
      }

      // Get status filter from query params
      const url = new URL(request.url)
      const status = url.searchParams.get("status")
      
      // Prepare the where clause
      let where: any = {}
      if (status && status !== "ALL") {
        where.status = status
      }

      // Get all withdrawal requests with user and payment method details
      const withdrawals = await prisma.withdrawalRequest.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              pendingCommission: true,
              confirmedCommission: true,
              paidCommission: true
            }
          },
          paymentMethod: true
        },
        orderBy: { createdAt: 'desc' }
      })

      return NextResponse.json(withdrawals)
    } catch (e) {
      console.error("Error processing request:", e)
      return NextResponse.json(
        { message: "Internal server error" },
        { status: 500 }
      )
    }
  } catch (error) {
    console.error("Error getting withdrawal requests:", error)
    return NextResponse.json(
      { message: "Failed to get withdrawal requests" },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
} 