import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

// POST /api/admin/withdrawals/[id]/approve - Approve a withdrawal request and update commission status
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

    // Access params correctly
    const { id } = params
    
    // Parse request body safely
    let body = {}
    try {
      body = await request.json()
    } catch (error) {
      return NextResponse.json(
        { message: "Invalid request body" },
        { status: 400 }
      )
    }
    
    const { adminNotes, paymentProof } = body as { 
      adminNotes?: string, 
      paymentProof?: string 
    }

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

    // Start a transaction to ensure data consistency
    try {
      // Update withdrawal status without the paymentProof field (which might not be recognized yet)
      const [updatedWithdrawal, updatedUser] = await prisma.$transaction([
        // Update the withdrawal status to PAID
        prisma.withdrawalRequest.update({
          where: { id },
          data: {
            status: "PAID",
            adminNotes: adminNotes || null
          },
          include: {
            user: true,
            paymentMethod: true
          }
        }),
        
        // Update the user's commission balances
        prisma.user.update({
          where: { id: withdrawal.userId },
          data: {
            confirmedCommission: { decrement: withdrawal.amount },
            paidCommission: { increment: withdrawal.amount }
          }
        })
      ])

      // If there's a payment proof, update it directly in the database
      if (paymentProof) {
        // Use raw SQL to update the paymentProof field (works even if client isn't regenerated)
        await prisma.$executeRaw`UPDATE WithdrawalRequest SET paymentProof = ${paymentProof} WHERE id = ${id}`
      }

      // Fetch the updated withdrawal with all fields
      const finalWithdrawal = await prisma.withdrawalRequest.findUnique({
        where: { id },
        include: {
          user: true,
          paymentMethod: true
        }
      })

      return NextResponse.json(finalWithdrawal)
    } catch (error) {
      console.error("Transaction error:", error instanceof Error ? error.message : String(error))
      throw error; // Rethrow to be caught by the outer catch block
    }
  } catch (error) {
    // Fix console.error call
    console.error("Error approving withdrawal request:", error instanceof Error ? error.message : String(error))
    
    return NextResponse.json(
      { message: "Failed to approve withdrawal request" },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
} 