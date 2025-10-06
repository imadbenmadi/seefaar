import { NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

export async function GET() {
  try {
    const settings = await prisma.platformBaridiMobSettings.findFirst()
    return NextResponse.json(settings)
  } catch (e) {
    return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 })
  } finally {
    await prisma.$disconnect()
  }
}

export async function POST(request: Request) {
  try {
    const { accountNumber, accountName, isActive, instructions } = await request.json()
    if (!accountNumber || !accountName) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
    }
    const existing = await prisma.platformBaridiMobSettings.findFirst()
    const saved = existing ? await prisma.platformBaridiMobSettings.update({
      where: { id: existing.id },
      data: { accountNumber, accountName, isActive: isActive ?? true, instructions: instructions || null }
    }) : await prisma.platformBaridiMobSettings.create({
      data: { accountNumber, accountName, isActive: isActive ?? true, instructions: instructions || null }
    })
    return NextResponse.json(saved)
  } catch (e) {
    return NextResponse.json({ error: 'Failed to save settings' }, { status: 500 })
  } finally {
    await prisma.$disconnect()
  }
}
