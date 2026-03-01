import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { format } from 'date-fns'
import { uk } from 'date-fns/locale'

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category: slug } = await params

  const category = await prisma.category.findUnique({
    where: { slug },
    include: {
      posts: {
        where: { published: true },
        orderBy: { publishedAt: 'desc' },
        include: { category: true },
      },
    },
  })

  if (!category) notFound()

  return (
    <div>
      <div className="mb-10">
        <Link href="/" className="text-sm text-neutral-500 hover:text-white transition">← Всі пости</Link>
        <h1 className="text-3xl font-bold text-white mt-3">{category.name}</h1>
        <p className="text-neutral-400 text-sm mt-1">{category.posts.length} постів</p>
      </div>

      <div className="space-y-8">
        {category.posts.map((post) => (
          <article key={post.id}>
            <div className="flex items-center gap-2 mb-2">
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
                href={`/${category.slug}/${post.slug}`}
                className="hover:text-indigo-300 transition"
              >
                {post.title}
              </Link>
            </h2>

            {post.excerpt && (
              <p className="text-neutral-400 leading-relaxed">{post.excerpt}</p>
            )}
          </article>
        ))}

        {category.posts.length === 0 && (
          <p className="text-neutral-500">В цій категорії ще немає постів.</p>
        )}
      </div>
    </div>
  )
}
