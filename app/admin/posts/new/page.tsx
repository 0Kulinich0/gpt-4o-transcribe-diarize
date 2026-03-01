import { prisma } from '@/lib/prisma'
import PostForm from '../PostForm'

export default async function NewPostPage() {
  const categories = await prisma.category.findMany({ orderBy: { name: 'asc' } })
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-white mb-8">Новий пост</h1>
      <PostForm categories={categories} />
    </div>
  )
}
