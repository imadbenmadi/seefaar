import { NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

// GET /api/offers - Get active offers for a store (public endpoint)
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const storeId = searchParams.get('storeId')
    const subdomain = searchParams.get('subdomain')
    
    // If neither storeId nor subdomain provided, return active offers across all stores

    // Build query conditions
    const whereConditions: any = {
      isActive: true,
      validFrom: {
        lte: new Date()
      },
      validUntil: {
        gte: new Date()
      }
    }

    if (storeId) {
      whereConditions.storeId = storeId
    } else if (subdomain) {
      whereConditions.store = {
        subdomain: subdomain
      }
    }

    const offers = await prisma.offer.findMany({
      where: whereConditions,
      select: {
        id: true,
        title: true,
        description: true,
        image: true,
        discount: true,
        validFrom: true,
        validUntil: true,
        createdAt: true,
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
    console.error("Error fetching public offers:", error)
    return NextResponse.json(
      { error: "Failed to fetch offers" },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}
