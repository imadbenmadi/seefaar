import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

// GET /api/admin/offers/[id] - Get a specific offer
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params
    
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

    const offer = await prisma.offer.findUnique({
      where: { id },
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

    if (!offer) {
      return NextResponse.json(
        { error: "Offer not found" },
        { status: 404 }
      )
    }

    // Check store access for regular admins
    if (user.role === 'ADMIN' && user.storeId !== offer.storeId) {
      return NextResponse.json(
        { message: "Access denied to this offer" },
        { status: 403 }
      )
    }

    return NextResponse.json(offer)
  } catch (error) {
    console.error("Error fetching offer:", error)
    return NextResponse.json(
      { error: "Failed to fetch offer" },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}

// PUT /api/admin/offers/[id] - Update an offer
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params
    const { title, description, image, discount, validFrom, validUntil, isActive } = await request.json()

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

    // Get existing offer to check permissions
    const existingOffer = await prisma.offer.findUnique({
      where: { id }
    })

    if (!existingOffer) {
      return NextResponse.json(
        { error: "Offer not found" },
        { status: 404 }
      )
    }

    // Check store access for regular admins
    if (user.role === 'ADMIN' && user.storeId !== existingOffer.storeId) {
      return NextResponse.json(
        { message: "Access denied to this offer" },
        { status: 403 }
      )
    }

    // Validate dates if provided
    if (validFrom && validUntil) {
      const validFromDate = new Date(validFrom)
      const validUntilDate = new Date(validUntil)
      
      if (validFromDate >= validUntilDate) {
        return NextResponse.json(
          { error: "Valid from date must be before valid until date" },
          { status: 400 }
        )
      }
    }

    // Update offer
    const updatedOffer = await prisma.offer.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(description && { description }),
        ...(image !== undefined && { image }),
        ...(discount && { discount: parseInt(discount) }),
        ...(validFrom && { validFrom: new Date(validFrom) }),
        ...(validUntil && { validUntil: new Date(validUntil) }),
        ...(typeof isActive === 'boolean' && { isActive }),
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

    return NextResponse.json(updatedOffer)
  } catch (error) {
    console.error("Error updating offer:", error)
    return NextResponse.json(
      { error: "Failed to update offer" },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}

// DELETE /api/admin/offers/[id] - Delete an offer
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params
    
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

    // Get existing offer to check permissions
    const existingOffer = await prisma.offer.findUnique({
      where: { id }
    })

    if (!existingOffer) {
      return NextResponse.json(
        { error: "Offer not found" },
        { status: 404 }
      )
    }

    // Check store access for regular admins
    if (user.role === 'ADMIN' && user.storeId !== existingOffer.storeId) {
      return NextResponse.json(
        { message: "Access denied to this offer" },
        { status: 403 }
      )
    }

    // Delete offer
    await prisma.offer.delete({
      where: { id }
    })

    return NextResponse.json({ message: "Offer deleted successfully" })
  } catch (error) {
    console.error("Error deleting offer:", error)
    return NextResponse.json(
      { error: "Failed to delete offer" },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}
