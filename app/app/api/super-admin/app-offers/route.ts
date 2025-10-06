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
    return NextResponse.json({ error: 'Failed to fetch app offers' }, { status: 500 })
  } finally {
    await prisma.$disconnect()
  }
}

export async function POST(request: Request) {
  try {
    const { title, bulletPoints, price, image, discount, validFrom, validUntil, isActive } = await request.json()
    if (!title || !price || !discount || !validFrom || !validUntil) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }
    const offer = await prisma.appOffer.create({
      data: {
        title,
        description: bulletPoints || '',
        image,
        discount: parseInt(discount),
        price: parseFloat(price),
        bulletPoints: bulletPoints || null,
        validFrom: new Date(validFrom),
        validUntil: new Date(validUntil),
        isActive: typeof isActive === 'boolean' ? isActive : true
      }
    })
    return NextResponse.json(offer)
  } catch (e) {
    return NextResponse.json({ error: 'Failed to create app offer' }, { status: 500 })
  } finally {
    await prisma.$disconnect()
  }
}
