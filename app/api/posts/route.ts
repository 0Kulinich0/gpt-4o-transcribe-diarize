import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import slugify from 'slugify'

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const category = searchParams.get('category')
  const published = searchParams.get('published')
  const session = await auth()

  const where: Record<string, unknown> = {}

  if (category) where.category = { slug: category }

  // Non-authors only see published posts
  if (!session) {
    where.published = true
  } else if (published === 'true') {
    where.published = true
  } else if (published === 'false') {
    where.published = false
  }

  const posts = await prisma.post.findMany({
    where,
    include: { category: true },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json(posts)
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const { title, content, excerpt, audioUrl, coverImage, categoryId, published } = body

  const baseSlug = slugify(title, { lower: true, strict: true })
  let slug = baseSlug
  let count = 0
  while (await prisma.post.findUnique({ where: { slug } })) {
    count++
    slug = `${baseSlug}-${count}`
  }

  const post = await prisma.post.create({
    data: {
      title,
      slug,
      content,
      excerpt,
      audioUrl,
      coverImage,
      categoryId,
      published: published ?? false,
      publishedAt: published ? new Date() : null,
    },
    include: { category: true },
  })

  return NextResponse.json(post, { status: 201 })
}
