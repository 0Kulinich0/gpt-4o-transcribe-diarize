import { prisma } from '@/lib/prisma'
import CategoriesClient from './CategoriesClient'

export default async function CategoriesPage() {
  const categories = await prisma.category.findMany({
    include: { _count: { select: { posts: true } } },
    orderBy: { name: 'asc' },
  })

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-white mb-8">Категорії</h1>
      <CategoriesClient categories={categories} />
    </div>
  )
}
