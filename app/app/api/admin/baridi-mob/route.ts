import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { prisma } from "@/lib/prisma"

// GET /api/admin/baridi-mob - Get Baridi Mob settings for a store
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const storeId = searchParams.get('storeId')
    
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
    const user = await prisma.user.findFirst({
      where: { email: userData.email },
      include: { store: true },
    })

    if (!user || (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN')) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 403 }
      )
    }

    // Determine target store ID
    let targetStoreId = storeId
    if (!targetStoreId) {
      if (user.role === 'ADMIN') {
        targetStoreId = user.storeId
      } else {
        return NextResponse.json(
          { error: "Store ID is required for super admin" },
          { status: 400 }
        )
      }
    }

    // Validate store access for regular admins
    if (user.role === 'ADMIN' && user.storeId !== targetStoreId) {
      return NextResponse.json(
        { message: "Access denied to this store" },
        { status: 403 }
      )
    }

    const baridiMobSettings = await prisma.baridiMobSettings.findUnique({
      where: { storeId: targetStoreId },
      include: {
        store: {
          select: {
            id: true,
            name: true,
            subdomain: true
          }
        }
      }
    })

    return NextResponse.json(baridiMobSettings)
  } catch (error) {
    console.error("Error fetching Baridi Mob settings:", error)
    return NextResponse.json(
      { error: "Failed to fetch Baridi Mob settings" },
      { status: 500 }
    )
  }
}

// POST /api/admin/baridi-mob - Create or update Baridi Mob settings
export async function POST(request: Request) {
  try {
    const { storeId, accountNumber, accountName, isActive, instructions } = await request.json()

    // Validate required fields
    if (!storeId || !accountNumber || !accountName) {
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
    
    // Check if user is admin or super admin
    const user = await prisma.user.findFirst({
      where: { email: userData.email },
    })

    if (!user || (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN')) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 403 }
      )
    }

    // Validate store access for regular admins
    if (user.role === 'ADMIN' && user.storeId !== storeId) {
      return NextResponse.json(
        { message: "Access denied to this store" },
        { status: 403 }
      )
    }

    // Check if settings already exist
    const existingSettings = await prisma.baridiMobSettings.findUnique({
      where: { storeId }
    })

    let baridiMobSettings
    if (existingSettings) {
      // Update existing settings
      baridiMobSettings = await prisma.baridiMobSettings.update({
        where: { storeId },
        data: {
          accountNumber,
          accountName,
          isActive: isActive !== undefined ? isActive : true,
          instructions: instructions || null
        },
        include: {
          store: {
            select: {
              id: true,
              name: true,
              subdomain: true
            }
          }
        }
      })
    } else {
      // Create new settings
      baridiMobSettings = await prisma.baridiMobSettings.create({
        data: {
          storeId,
          accountNumber,
          accountName,
          isActive: isActive !== undefined ? isActive : true,
          instructions: instructions || null
        },
        include: {
          store: {
            select: {
              id: true,
              name: true,
              subdomain: true
            }
          }
        }
      })
    }

    return NextResponse.json(baridiMobSettings)
  } catch (error) {
    console.error("Error creating/updating Baridi Mob settings:", error)
    return NextResponse.json(
      { error: "Failed to save Baridi Mob settings" },
      { status: 500 }
    )
  }
}
