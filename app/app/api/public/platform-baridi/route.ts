import { NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

export async function GET() {
  try {
    const s = await prisma.platformBaridiMobSettings.findFirst({
      select: { id: true, accountNumber: true, accountName: true, isActive: true, instructions: true }
    })
    return NextResponse.json(s)
  } catch (e) {
    return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 })
  } finally {
    await prisma.$disconnect()
  }
}
