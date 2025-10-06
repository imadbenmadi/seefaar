import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

// POST /api/admin/withdrawals/[id]/reject - Reject a withdrawal request and return funds to user
export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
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

    const userData = JSON.parse(userSession.value)
    
    // Get admin user from database
    const admin = await prisma.user.findUnique({
      where: { email: userData.email }
    })

    if (!admin || admin.role !== "ADMIN") {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 403 }
      )
    }

    const { id } = params
    const { adminNotes } = await request.json()

    // Find the withdrawal request
    const withdrawal = await prisma.withdrawalRequest.findUnique({
      where: { id },
      include: { user: true }
    })

    if (!withdrawal) {
      return NextResponse.json(
        { message: "Withdrawal request not found" },
        { status: 404 }
      )
    }

    if (withdrawal.status !== "PENDING") {
      return NextResponse.json(
        { message: "This withdrawal request has already been processed" },
        { status: 400 }
      )
    }

    if (!adminNotes) {
      return NextResponse.json(
        { message: "Admin notes are required for rejections" },
        { status: 400 }
      )
    }

    // Start a transaction to ensure data consistency
    const [updatedWithdrawal, updatedUser] = await prisma.$transaction([
      // Update the withdrawal status to REJECTED
      prisma.withdrawalRequest.update({
        where: { id },
        data: {
          status: "REJECTED",
          adminNotes
        },
        include: {
          user: true,
          paymentMethod: true
        }
      }),
      
      // No need to update commission balances as the funds were never moved
      // This is a placeholder to maintain the transaction array
      prisma.user.findUnique({
        where: { id: withdrawal.userId }
      })
    ])

    return NextResponse.json(updatedWithdrawal)
  } catch (error) {
    console.error("Error rejecting withdrawal request:", error)
    return NextResponse.json(
      { message: "Failed to reject withdrawal request" },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
} 