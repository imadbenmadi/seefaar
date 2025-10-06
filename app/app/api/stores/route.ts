import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      storeName,
      subdomain,
      description,
      adminEmail,
      adminPassword,
      primaryColor,
      secondaryColor,
      accentColor,
      isAffiliateEnabled,
      defaultCommissionRate
    } = body

    // Validate required fields
    if (!storeName || !subdomain || !adminEmail || !adminPassword) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Validate subdomain format
    const subdomainRegex = /^[a-z0-9-]+$/
    if (!subdomainRegex.test(subdomain)) {
      return NextResponse.json(
        { error: 'Invalid subdomain format. Use only lowercase letters, numbers, and hyphens.' },
        { status: 400 }
      )
    }

    // Check if subdomain is already taken
    const existingStore = await prisma.store.findUnique({
      where: { subdomain }
    })

    if (existingStore) {
      return NextResponse.json(
        { error: 'Subdomain is already taken' },
        { status: 409 }
      )
    }

    // Check if admin email is already used
    const existingUser = await prisma.user.findFirst({
      where: { email: adminEmail }
    })

    if (existingUser) {
      return NextResponse.json(
        { error: 'Email is already registered' },
        { status: 409 }
      )
    }

    // Hash the admin password
    const hashedPassword = await bcrypt.hash(adminPassword, 12)

    // Create store and admin user in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create the store
      const store = await tx.store.create({
        data: {
          name: storeName,
          subdomain,
          description: description || '',
          adminEmail,
          adminPassword: hashedPassword,
          primaryColor: primaryColor || '#7c3aed',
          secondaryColor: secondaryColor || '#a855f7',
          accentColor: accentColor || '#ec4899',
          isAffiliateEnabled: isAffiliateEnabled ?? true,
          defaultCommissionRate: defaultCommissionRate || 10
        }
      })

      // Create the admin user for this store
      const adminUser = await tx.user.create({
        data: {
          name: 'Store Admin',
          email: adminEmail,
          password: hashedPassword,
          role: 'ADMIN',
          storeId: store.id
        }
      })

      // Create default categories for the store
      const defaultCategories = [
        { name: 'Electronics', description: 'Electronic devices and accessories' },
        { name: 'Fashion', description: 'Clothing and fashion accessories' },
        { name: 'Home & Garden', description: 'Home improvement and garden items' },
        { name: 'Books', description: 'Books and educational materials' },
        { name: 'Sports', description: 'Sports and fitness equipment' }
      ]

      const categories = await Promise.all(
        defaultCategories.map(category =>
          tx.category.create({
            data: {
              ...category,
              storeId: store.id
            }
          })
        )
      )

      // Create default shipping zones
      const defaultShippingZones = [
        { name: 'Algiers', bureauPrice: 400, domicilePrice: 500 },
        { name: 'Oran', bureauPrice: 450, domicilePrice: 550 },
        { name: 'Constantine', bureauPrice: 450, domicilePrice: 550 },
        { name: 'Other Wilayas', bureauPrice: 500, domicilePrice: 600 }
      ]

      const shippingZones = await Promise.all(
        defaultShippingZones.map(zone =>
          tx.shippingZone.create({
            data: {
              ...zone,
              storeId: store.id
            }
          })
        )
      )

      return {
        store,
        adminUser,
        categories,
        shippingZones
      }
    })

    return NextResponse.json({
      success: true,
      message: 'Store created successfully',
      store: {
        id: result.store.id,
        name: result.store.name,
        subdomain: result.store.subdomain,
        url: `https://${result.store.subdomain}.seefaar.com`
      }
    }, { status: 201 })

  } catch (error) {
    console.error('Error creating store:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const search = searchParams.get('search') || ''

    const skip = (page - 1) * limit

    const where = search ? {
      OR: [
        { name: { contains: search, mode: 'insensitive' as const } },
        { subdomain: { contains: search, mode: 'insensitive' as const } }
      ]
    } : {}

    const [stores, total] = await Promise.all([
      prisma.store.findMany({
        where,
        select: {
          id: true,
          name: true,
          subdomain: true,
          description: true,
          createdAt: true,
          isAffiliateEnabled: true,
          _count: {
            select: {
              products: true,
              orders: true,
              users: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      prisma.store.count({ where })
    ])

    return NextResponse.json({
      stores,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })

  } catch (error) {
    console.error('Error fetching stores:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
} 