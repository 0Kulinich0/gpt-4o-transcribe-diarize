import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = req.nextUrl
  const days = parseInt(searchParams.get('days') ?? '30')

  const since = new Date()
  since.setDate(since.getDate() - days)

  const [totalViews, viewsByDay, topSources, topPosts, audioPlays, linkClicks] =
    await Promise.all([
      // Total views in period
      prisma.pageView.count({ where: { createdAt: { gte: since } } }),

      // Views grouped by day
      prisma.$queryRaw<{ day: string; count: bigint }[]>`
        SELECT DATE(created_at) as day, COUNT(*) as count
        FROM "PageView"
        WHERE created_at >= ${since}
        GROUP BY DATE(created_at)
        ORDER BY day ASC
      `,

      // Top referrers
      prisma.$queryRaw<{ referrer: string; count: bigint }[]>`
        SELECT referrer, COUNT(*) as count
        FROM "PageView"
        WHERE created_at >= ${since}
          AND referrer IS NOT NULL
          AND referrer != ''
        GROUP BY referrer
        ORDER BY count DESC
        LIMIT 10
      `,

      // Top posts by views
      prisma.post.findMany({
        where: { published: true },
        orderBy: { views: 'desc' },
        take: 10,
        select: { id: true, title: true, slug: true, views: true, category: true },
      }),

      // Audio play events
      prisma.event.count({
        where: { type: 'audio_play', createdAt: { gte: since } },
      }),

      // Link click events
      prisma.event.count({
        where: { type: 'link_click', createdAt: { gte: since } },
      }),
    ])

  return NextResponse.json({
    totalViews,
    audioPlays,
    linkClicks,
    viewsByDay: viewsByDay.map((r) => ({
      day: r.day,
      count: Number(r.count),
    })),
    topSources: topSources.map((r) => ({
      referrer: r.referrer,
      count: Number(r.count),
    })),
    topPosts,
  })
}
