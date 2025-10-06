import { NextRequest, NextResponse } from 'next/server'
import { readFile, stat } from 'fs/promises'
import { join } from 'path'

// Simple MIME type detection
function getMimeType(filename: string): string {
  const ext = filename.toLowerCase().split('.').pop()
  const mimeTypes: Record<string, string> = {
    'jpg': 'image/jpeg',
    'jpeg': 'image/jpeg',
    'png': 'image/png',
    'gif': 'image/gif',
    'webp': 'image/webp',
    'svg': 'image/svg+xml',
    'pdf': 'application/pdf',
    'txt': 'text/plain',
    'html': 'text/html',
    'css': 'text/css',
    'js': 'application/javascript',
  }
  return mimeTypes[ext || ''] || 'application/octet-stream'
}

export async function GET(
  request: NextRequest,
  { params }: { params: { path: string[] } }
) {
  try {
    const { path } = await params
    const filePath = join(process.cwd(), 'public', 'uploads', ...path)
    
    // Check if file exists
    try {
      await stat(filePath)
    } catch {
      return new NextResponse('File not found', { status: 404 })
    }
    
    // Read the file
    const fileBuffer = await readFile(filePath)
    
    // Get MIME type
    const filename = path[path.length - 1]
    const mimeType = getMimeType(filename)
    
    // Set appropriate headers
    const headers = new Headers()
    headers.set('Content-Type', mimeType)
    headers.set('Cache-Control', 'public, max-age=31536000, immutable')
    
    return new NextResponse(fileBuffer, { headers })
  } catch (error) {
    console.error('Error serving file:', error)
    return new NextResponse('Internal Server Error', { status: 500 })
  }
} 