import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await auth()

  const post = await prisma.post.findFirst({
    where: {
      OR: [{ id }, { slug: id }],
      ...(session ? {} : { published: true }),
    },
    include: { category: true },
  })

  if (!post) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  // Increment view count for published posts
  if (post.published) {
    await prisma.post.update({ where: { id: post.id }, data: { views: { increment: 1 } } })
  }

  return NextResponse.json(post)
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const body = await req.json()
  const { title, content, excerpt, audioUrl, coverImage, categoryId, published } = body

  const existing = await prisma.post.findUnique({ where: { id } })
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const post = await prisma.post.update({
    where: { id },
    data: {
      ...(title !== undefined && { title }),
      ...(content !== undefined && { content }),
      ...(excerpt !== undefined && { excerpt }),
      ...(audioUrl !== undefined && { audioUrl }),
      ...(coverImage !== undefined && { coverImage }),
      ...(categoryId !== undefined && { categoryId }),
      ...(published !== undefined && {
        published,
        publishedAt: published && !existing.published ? new Date() : existing.publishedAt,
      }),
    },
    include: { category: true },
  })

  return NextResponse.json(post)
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  await prisma.post.delete({ where: { id } })
  return NextResponse.json({ success: true })
}
