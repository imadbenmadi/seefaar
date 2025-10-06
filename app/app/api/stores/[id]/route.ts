import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params

    if (!id) {
      return NextResponse.json(
        { error: 'Store ID is required' },
        { status: 400 }
      )
    }

    // Get store by ID
    const store = await prisma.store.findUnique({
      where: {
        id: id
      },
      select: {
        id: true,
        name: true,
        subdomain: true,
        description: true,
        logo: true,
        primaryColor: true,
        secondaryColor: true,
        accentColor: true,
        adminEmail: true,
        isAffiliateEnabled: true,
        defaultCommissionRate: true,
        createdAt: true,
        updatedAt: true
      }
    })

    if (!store) {
      return NextResponse.json(
        { error: 'Store not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      store
    })

  } catch (error) {
    console.error('Error fetching store:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params
    const body = await request.json()

    if (!id) {
      return NextResponse.json(
        { error: 'Store ID is required' },
        { status: 400 }
      )
    }

    // Update store
    const updatedStore = await prisma.store.update({
      where: {
        id: id
      },
      data: {
        ...body,
        updatedAt: new Date()
      },
      select: {
        id: true,
        name: true,
        subdomain: true,
        description: true,
        logo: true,
        primaryColor: true,
        secondaryColor: true,
        accentColor: true,
        adminEmail: true,
        isAffiliateEnabled: true,
        defaultCommissionRate: true,
        updatedAt: true
      }
    })

    return NextResponse.json({
      success: true,
      store: updatedStore
    })

  } catch (error) {
    console.error('Error updating store:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params

    if (!id) {
      return NextResponse.json(
        { error: 'Store ID is required' },
        { status: 400 }
      )
    }

    // Delete store
    await prisma.store.delete({
      where: {
        id: id
      }
    })

    return NextResponse.json({
      success: true,
      message: 'Store deleted successfully'
    })

  } catch (error) {
    console.error('Error deleting store:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
} 