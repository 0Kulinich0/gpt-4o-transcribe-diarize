import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import PostForm from '../../PostForm'

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const [post, categories] = await Promise.all([
    prisma.post.findUnique({ where: { id }, include: { category: true } }),
    prisma.category.findMany({ orderBy: { name: 'asc' } }),
  ])

  if (!post) notFound()

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-white mb-8">Редагування поста</h1>
      <PostForm post={post} categories={categories} />
    </div>
  )
}
