import { NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

// GET /api/public/baridi-mob?storeId=...&subdomain=...
// Returns public Baridi Mob settings for a store if active
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const storeId = searchParams.get('storeId')
    const subdomain = searchParams.get('subdomain')

    // Build query
    let where: any = { isActive: true }
    if (storeId) {
      where.storeId = storeId
    } else if (subdomain) {
      where.store = { subdomain }
    }

    const settings = await prisma.baridiMobSettings.findFirst({
      where,
      select: {
        id: true,
        storeId: true,
        accountNumber: true,
        accountName: true,
        isActive: true,
        instructions: true,
        store: {
          select: {
            id: true,
            name: true,
            subdomain: true,
          }
        }
      }
    })

    if (!settings) {
      return NextResponse.json(null)
    }

    return NextResponse.json(settings)
  } catch (error) {
    console.error("Error fetching public Baridi Mob settings:", error)
    return NextResponse.json(
      { error: "Failed to fetch settings" },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}
