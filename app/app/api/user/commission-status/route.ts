import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET() {
  try {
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
      
      // Get user data from database
      const user = await prisma.user.findUnique({
        where: { email: userData.email },
        select: {
          id: true,
          name: true,
          email: true,
          isAffiliate: true,
          pendingCommission: true,
          confirmedCommission: true,
          paidCommission: true,
          affiliateLinks: {
            select: {
              id: true,
              code: true,
              clicks: true,
              conversions: true,
              createdAt: true
            }
          }
        }
      })
      
      if (!user) {
        return NextResponse.json(
          { message: "User not found" },
          { status: 404 }
        )
      }

      return NextResponse.json({
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          isAffiliate: user.isAffiliate
        },
        commissions: {
          pending: user.pendingCommission || 0,
          confirmed: user.confirmedCommission || 0,
          paid: user.paidCommission || 0,
          total: (user.pendingCommission || 0) + (user.confirmedCommission || 0) + (user.paidCommission || 0)
        },
        affiliateLinks: user.affiliateLinks,
        linkCount: user.affiliateLinks.length
      })
    } catch (e) {
      console.error("Error parsing user session:", e)
      return NextResponse.json(
        { message: "Invalid session" },
        { status: 401 }
      )
    }
  } catch (error) {
    console.error("Error checking commission status:", error)
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
} 