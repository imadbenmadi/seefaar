import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET(request: NextRequest) {
  try {
    const hostname = request.headers.get('host') || ''
    const url = request.nextUrl
    
    // Extract subdomain
    const parts = hostname.split('.')
    let subdomain = null
    
    if (parts.length >= 3) {
      subdomain = parts[0]
      if (['www', 'app', 'api', 'admin', 'mail', 'ftp', 'cpanel'].includes(subdomain)) {
        subdomain = null
      }
    }
    
    // Check if store exists
    let storeExists = false
    let store = null
    
    if (subdomain) {
      try {
        store = await prisma.store.findUnique({
          where: { subdomain },
          select: {
            id: true,
            name: true,
            subdomain: true,
            createdAt: true
          }
        })
        storeExists = !!store
      } catch (error) {
        console.error('Error checking store:', error)
      }
    }
    
    return NextResponse.json({
      debug: {
        hostname,
        url: url.toString(),
        subdomain,
        storeExists,
        store,
        headers: Object.fromEntries(request.headers.entries())
      }
    })
    
  } catch (error) {
    console.error('Debug endpoint error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}
