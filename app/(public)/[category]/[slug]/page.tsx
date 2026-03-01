import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { format } from 'date-fns'
import { uk } from 'date-fns/locale'
import dynamic from 'next/dynamic'
import AudioPlayer from '@/components/blog/AudioPlayer'

const PostContent = dynamic(() => import('@/components/blog/PostContent'), { ssr: false })

export async function generateMetadata({ params }: { params: Promise<{ category: string; slug: string }> }) {
  const { slug } = await params
  const post = await prisma.post.findUnique({ where: { slug }, select: { title: true, excerpt: true } })
  return { title: post?.title ?? 'Пост', description: post?.excerpt }
}

export default async function PostPage({ params }: { params: Promise<{ category: string; slug: string }> }) {
  const { category: categorySlug, slug } = await params

  const post = await prisma.post.findFirst({
    where: { slug, published: true, category: { slug: categorySlug } },
    include: { category: true },
  })

  if (!post) notFound()

  const postPath = `/${categorySlug}/${slug}`

  return (
    <article>
      {/* Back */}
      <Link
        href={`/${categorySlug}`}
        className="text-sm text-neutral-500 hover:text-white transition"
      >
        ← {post.category.name}
      </Link>

      {/* Header */}
      <div className="mt-6 mb-8">
        <h1 className="text-3xl font-bold text-white leading-tight mb-4">{post.title}</h1>
        <div className="flex items-center gap-3 text-sm text-neutral-500">
          <span>
            {post.publishedAt
              ? format(new Date(post.publishedAt), 'd MMMM yyyy', { locale: uk })
              : ''}
          </span>
          <span>·</span>
          <span>{post.views} переглядів</span>
        </div>
      </div>

      {/* Audio player */}
      {post.audioUrl && (
        <div className="mb-8">
          <AudioPlayer src={post.audioUrl} postPath={postPath} />
        </div>
      )}

      {/* Excerpt */}
      {post.excerpt && (
        <p className="text-lg text-neutral-300 leading-relaxed mb-8 border-l-2 border-indigo-600 pl-4">
          {post.excerpt}
        </p>
      )}

      {/* Content */}
      <div className="prose-styles">
        <PostContent content={post.content as object} />
      </div>
    </article>
  )
}
