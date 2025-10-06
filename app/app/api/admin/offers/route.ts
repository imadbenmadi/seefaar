import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

// GET /api/admin/offers - Get all offers for a store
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
    const user = await prisma.user.findUnique({
      where: { email: userData.email },
      include: { store: true }
    })

    if (!user || (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN')) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 403 }
      )
    }

    // Build query conditions
    const whereConditions: any = {}
    
    if (storeId) {
      // If storeId is provided, validate access
      if (user.role === 'ADMIN' && user.storeId !== storeId) {
        return NextResponse.json(
          { message: "Access denied to this store" },
          { status: 403 }
        )
      }
      whereConditions.storeId = storeId
    } else if (user.role === 'ADMIN') {
      // Regular admin can only see their store's offers
      whereConditions.storeId = user.storeId
    }
    // Super admin can see all offers if no storeId specified

    const offers = await prisma.offer.findMany({
      where: whereConditions,
      include: {
        store: {
          select: {
            id: true,
            name: true,
            subdomain: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(offers)
  } catch (error) {
    console.error("Error fetching offers:", error)
    return NextResponse.json(
      { error: "Failed to fetch offers" },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}

// POST /api/admin/offers - Create a new offer
export async function POST(request: Request) {
  try {
    const { title, description, image, discount, validFrom, validUntil, storeId } = await request.json()

    // Validate required fields
    if (!title || !description || !discount || !validFrom || !validUntil || !storeId) {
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
    const user = await prisma.user.findUnique({
      where: { email: userData.email }
    })

    if (!user || (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN')) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 403 }
      )
    }

    // Validate store access
    if (user.role === 'ADMIN' && user.storeId !== storeId) {
      return NextResponse.json(
        { message: "Access denied to this store" },
        { status: 403 }
      )
    }

    // Validate dates
    const validFromDate = new Date(validFrom)
    const validUntilDate = new Date(validUntil)
    
    if (validFromDate >= validUntilDate) {
      return NextResponse.json(
        { error: "Valid from date must be before valid until date" },
        { status: 400 }
      )
    }

    // Create offer
    const offer = await prisma.offer.create({
      data: {
        title,
        description,
        image,
        discount: parseInt(discount),
        validFrom: validFromDate,
        validUntil: validUntilDate,
        storeId,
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

    return NextResponse.json(offer)
  } catch (error) {
    console.error("Error creating offer:", error)
    return NextResponse.json(
      { error: "Failed to create offer" },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}
