import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { PrismaClient } from '@prisma/client'
import { randomUUID } from 'crypto'

const prisma = new PrismaClient()

interface UserWithPermissions {
  id: string
  name: string
  email: string
  role: string
  isAffiliate: boolean
  confirmateurPermissions: any
}

interface SessionData {
  email: string
  isAdmin: boolean
  isAffiliate: boolean
  userId: string
  role: string
  storeId?: string | null
  confirmateurPermissions: any
  store?: {
    id: string
    name: string
    subdomain: string
    primaryColor: string
    secondaryColor: string
    accentColor: string
  } | null
}

export async function GET() {
  try {
    const cookieStore = await cookies()
    const userSession = cookieStore.get("user_session")
    if (!userSession?.value) {
      // No session cookie
      return NextResponse.json({ message: "Not authenticated" }, { status: 401 })
    }
    let sessionData: SessionData | null = null
    try {
      sessionData = JSON.parse(userSession.value)
    } catch (e) {
      console.error("Invalid session cookie JSON:", e)
      return NextResponse.json({ message: "Invalid session" }, { status: 401 })
    }
    if (!sessionData || !sessionData.email) {
      return NextResponse.json({ message: "Invalid session data" }, { status: 401 })
    }

    // Get user data from database using Prisma query builder
    const user = await prisma.user.findFirst({
      where: {
        email: sessionData.email
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isAffiliate: true,
        confirmateurPermissions: true
      }
    })

    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 401 })
    }

    // Ensure confirmateurPermissions is properly parsed as a JSON object
    let confirmateurPermissions = null
    if (user.confirmateurPermissions) {
      try {
        if (typeof user.confirmateurPermissions === 'string') {
          confirmateurPermissions = JSON.parse(user.confirmateurPermissions)
        } else {
          confirmateurPermissions = user.confirmateurPermissions
        }
      } catch (error) {
        console.error("Error parsing confirmateur permissions:", error)
        confirmateurPermissions = {
          canConfirmOrders: false,
          canManageWithdrawals: false,
          canViewReports: false
        }
      }
    } else {
      confirmateurPermissions = {
        canConfirmOrders: false,
        canManageWithdrawals: false,
        canViewReports: false
      }
    }

    const csrfToken = randomUUID()
    const response = NextResponse.json({ 
      message: "Authenticated",
      user: {
        email: user.email,
        firstName: user.name.split(' ')[0],
        lastName: user.name.split(' ').slice(1).join(' '),
        isAdmin: user.role === 'ADMIN',
        isAffiliate: user.isAffiliate,
        userId: user.id,
        role: user.role,
        storeId: sessionData.storeId,
        store: sessionData.store,
        confirmateurPermissions: confirmateurPermissions
      },
      csrfToken
    })
    response.headers.set('X-CSRF-Token', csrfToken)
    return response
  } catch (error) {
    console.error("Auth check error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  } finally {
    await prisma.$disconnect()
  }
} 