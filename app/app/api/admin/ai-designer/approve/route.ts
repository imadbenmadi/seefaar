import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { id, action, approvedById } = body || {}
    if (!id || !action || !['approve', 'reject'].includes(action)) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 })
    }

    const status = action === 'approve' ? 'approved' : 'rejected'
    const data: any = { status }
    if (status === 'approved') {
      data.approvedAt = new Date()
      if (approvedById) data.approvedById = approvedById
    }

    // Ensure only one approved version per component/store by demoting previous approvals
    const existing = await prisma.componentVersion.findUnique({ where: { id } })
    if (status === 'approved' && existing?.storeId) {
      await prisma.componentVersion.updateMany({
        where: { componentName: existing.componentName, storeId: existing.storeId, status: 'approved' },
        data: { status: 'replaced' },
      })
    }

    const version = await prisma.componentVersion.update({ where: { id }, data })
    return NextResponse.json({ version })
  } catch (error) {
    console.error('AI Designer APPROVE error:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}


