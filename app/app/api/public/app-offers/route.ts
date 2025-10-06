import { NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

export async function GET() {
  try {
    const offers = await prisma.appOffer.findMany({
      where: {
        isActive: true,
        validFrom: { lte: new Date() },
        validUntil: { gte: new Date() }
      },
      orderBy: { createdAt: 'desc' }
    })
    return NextResponse.json(offers)
  } catch (e) {
    return NextResponse.json({ error: 'Failed to fetch offers' }, { status: 500 })
  } finally {
    await prisma.$disconnect()
  }
}
