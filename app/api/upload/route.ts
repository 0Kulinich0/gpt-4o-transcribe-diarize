import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const formData = await req.formData()
  const file = formData.get('file') as File

  if (!file) return NextResponse.json({ error: 'No file provided' }, { status: 400 })

  // When BLOB_READ_WRITE_TOKEN is configured, use Vercel Blob
  // For local dev, return a mock URL
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { put } = await import('@vercel/blob')
    const blob = await put(file.name, file, { access: 'public' })
    return NextResponse.json({ url: blob.url })
  }

  // Local dev fallback: store in /public/uploads (not for production)
  const bytes = await file.arrayBuffer()
  const buffer = Buffer.from(bytes)
  const fs = await import('fs/promises')
  const path = await import('path')

  const uploadsDir = path.join(process.cwd(), 'public', 'uploads')
  await fs.mkdir(uploadsDir, { recursive: true })

  const filename = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`
  await fs.writeFile(path.join(uploadsDir, filename), buffer)

  return NextResponse.json({ url: `/uploads/${filename}` })
}
