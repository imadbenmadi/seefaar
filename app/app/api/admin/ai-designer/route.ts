import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { generateTailwindClasses } from '@/lib/ai-designer'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { componentName, originalCode, prompt, storeId, createdById } = body || {}

    if (!componentName || !originalCode || !prompt) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const aiCode = await generateTailwindClasses(prompt, originalCode)

    let version: any = null
    try {
      version = await prisma.componentVersion.create({
        data: {
          componentName,
          originalCode,
          aiCode,
          prompt,
          status: 'pending',
          // Force scoping to provided store; do not default to null to avoid cross-store leakage
          storeId: storeId || undefined,
          createdById: createdById || null,
        },
      })
    } catch (dbErr) {
      // Allow preview even if DB is not migrated yet
      console.error('AI Designer save failed (preview only):', dbErr)
    }

    return NextResponse.json({ aiCode, version })
  } catch (error) {
    console.error('AI Designer POST error:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}


