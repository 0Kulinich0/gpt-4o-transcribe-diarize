import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { format } from 'date-fns'
import { uk } from 'date-fns/locale'

export default async function HomePage() {
  let posts: Awaited<ReturnType<typeof prisma.post.findMany>> = []
  try {
    posts = await prisma.post.findMany({
      where: { published: true },
      include: { category: true },
      orderBy: { publishedAt: 'desc' },
    })
  } catch {
    // DB not available in local dev without DATABASE_URL
  }

  return (
    <div>
      <h1 className="text-4xl font-bold text-white mb-2">Нотатки</h1>
      <p className="text-neutral-400 mb-12">Думки, дослідження та подкасти</p>

      <div className="space-y-10">
        {posts.map((post) => (
          <article key={post.id}>
            <div className="flex items-center gap-2 mb-3">
              <Link
                href={`/${post.category.slug}`}
                className="text-xs px-2 py-0.5 rounded-full bg-indigo-900/50 text-indigo-300 hover:bg-indigo-800/50 transition"
              >
                {post.category.name}
              </Link>
              {post.audioUrl && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-neutral-800 text-neutral-400">
                  🎧 Аудіо
                </span>
              )}
              <span className="text-neutral-600 text-xs">
                {post.publishedAt
                  ? format(new Date(post.publishedAt), 'd MMMM yyyy', { locale: uk })
                  : ''}
              </span>
            </div>

            <h2 className="text-xl font-semibold text-white mb-2">
              <Link
                href={`/${post.category.slug}/${post.slug}`}
                className="hover:text-indigo-300 transition"
              >
                {post.title}
              </Link>
            </h2>

            {post.excerpt && (
              <p className="text-neutral-400 leading-relaxed mb-3">{post.excerpt}</p>
            )}

            <Link
              href={`/${post.category.slug}/${post.slug}`}
              className="text-indigo-400 hover:text-indigo-300 text-sm transition"
            >
              Читати далі →
            </Link>
          </article>
        ))}

        {posts.length === 0 && (
          <p className="text-neutral-500">Постів ще немає.</p>
        )}
      </div>
    </div>
  )
}
