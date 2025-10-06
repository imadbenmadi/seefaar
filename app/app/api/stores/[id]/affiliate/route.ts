import { NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params
    const body = await request.json()
    const { affiliateEnabled, defaultCommissionRate } = body

    // Validate input
    if (typeof affiliateEnabled !== 'boolean') {
      return NextResponse.json(
        { error: "affiliateEnabled must be a boolean" },
        { status: 400 }
      )
    }

    if (affiliateEnabled && (!defaultCommissionRate || defaultCommissionRate < 0 || defaultCommissionRate > 100)) {
      return NextResponse.json(
        { error: "defaultCommissionRate must be between 0 and 100" },
        { status: 400 }
      )
    }

    // Update store affiliate settings
    const updatedStore = await prisma.store.update({
      where: { id },
      data: {
        affiliateEnabled,
        defaultCommissionRate: affiliateEnabled ? defaultCommissionRate : 0
      }
    })

    return NextResponse.json({
      message: "Store affiliate settings updated successfully",
      store: updatedStore
    })
  } catch (error) {
    console.error("Error updating store affiliate settings:", error)
    return NextResponse.json(
      { error: "Failed to update store affiliate settings" },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params

    // Get store affiliate settings
    const store = await prisma.store.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        subdomain: true,
        affiliateEnabled: true,
        defaultCommissionRate: true
      }
    })

    if (!store) {
      return NextResponse.json(
        { error: "Store not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      store
    })
  } catch (error) {
    console.error("Error fetching store affiliate settings:", error)
    return NextResponse.json(
      { error: "Failed to fetch store affiliate settings" },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
} 