import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const componentName = searchParams.get('componentName') || ''
    const storeId = searchParams.get('storeId')

    if (!componentName) {
      return NextResponse.json({ error: 'Missing componentName' }, { status: 400 })
    }

    const component = await prisma.componentVersion.findFirst({
      where: {
        componentName,
        // Only allow global (null) when no storeId provided; otherwise require match
        ...(storeId ? { storeId } : { storeId: null }),
        status: 'approved',
      },
      orderBy: { approvedAt: 'desc' },
    })

    return NextResponse.json({ component })
  } catch (error) {
    console.error('AI Designer APPLY error:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}


