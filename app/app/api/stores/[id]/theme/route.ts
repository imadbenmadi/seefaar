import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { prisma } from '@/lib/prisma'

// Helper function to get user session from cookies
function getUserSession() {
  const cookieStore = cookies()
  const userSession = cookieStore.get('user_session')
  
  if (!userSession) {
    return null
  }
  
  try {
    return JSON.parse(userSession.value)
  } catch (error) {
    console.error('Error parsing user session:', error)
    return null
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = getUserSession()
    
    if (!session?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = params
    const { primaryColor, secondaryColor, accentColor } = await request.json()

    // Validate the store exists and user has access
    const store = await prisma.store.findFirst({
      where: {
        id: id,
        adminEmail: session.email
      }
    })

    if (!store) {
      return NextResponse.json({ error: 'Store not found or access denied' }, { status: 404 })
    }

    // Validate color format (simple hex validation)
    const colorRegex = /^#[0-9A-F]{6}$/i
    if (!colorRegex.test(primaryColor) || !colorRegex.test(secondaryColor) || !colorRegex.test(accentColor)) {
      return NextResponse.json({ error: 'Invalid color format' }, { status: 400 })
    }

    // Update store theme colors
    const updatedStore = await prisma.store.update({
      where: { id: id },
      data: {
        primaryColor,
        secondaryColor,
        accentColor,
        updatedAt: new Date()
      }
    })

    return NextResponse.json({
      success: true,
      store: {
        id: updatedStore.id,
        name: updatedStore.name,
        subdomain: updatedStore.subdomain,
        primaryColor: updatedStore.primaryColor,
        secondaryColor: updatedStore.secondaryColor,
        accentColor: updatedStore.accentColor
      }
    })

  } catch (error) {
    console.error('Error updating store theme:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = getUserSession()
    
    if (!session?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = params

    // Get store theme data
    const store = await prisma.store.findFirst({
      where: {
        id: id,
        adminEmail: session.email
      },
      select: {
        id: true,
        name: true,
        subdomain: true,
        primaryColor: true,
        secondaryColor: true,
        accentColor: true
      }
    })

    if (!store) {
      return NextResponse.json({ error: 'Store not found or access denied' }, { status: 404 })
    }

    return NextResponse.json({ store })

  } catch (error) {
    console.error('Error fetching store theme:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
} 