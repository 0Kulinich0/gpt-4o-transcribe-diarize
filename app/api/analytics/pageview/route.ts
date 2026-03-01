import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { path, referrer, sessionId } = body

    const userAgent = req.headers.get('user-agent') ?? undefined
    const country = req.headers.get('x-vercel-ip-country') ?? undefined

    await prisma.pageView.create({
      data: { path, referrer, sessionId, userAgent, country },
    })

    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 })
  }
}
