import { prisma } from '@/lib/prisma'
import Link from 'next/link'

export default async function AdminDashboard() {
  const [totalPosts, publishedPosts, totalViews, recentPosts] = await Promise.all([
    prisma.post.count(),
    prisma.post.count({ where: { published: true } }),
    prisma.pageView.count(),
    prisma.post.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { category: true },
    }),
  ])

  const draftPosts = totalPosts - publishedPosts

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-white">Дашборд</h1>
        <Link
          href="/admin/posts/new"
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-medium transition"
        >
          + Новий пост
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <StatCard label="Всього переглядів" value={totalViews} />
        <StatCard label="Опубліковано" value={publishedPosts} />
        <StatCard label="Чернетки" value={draftPosts} />
      </div>

      {/* Recent posts */}
      <div className="bg-neutral-900 rounded-2xl border border-neutral-800 p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Останні пости</h2>
        <div className="space-y-3">
          {recentPosts.map((post) => (
            <div key={post.id} className="flex items-center justify-between py-3 border-b border-neutral-800 last:border-0">
              <div>
                <p className="text-white text-sm font-medium">{post.title}</p>
                <p className="text-neutral-500 text-xs mt-0.5">
                  {post.category.name} · {post.views} переглядів
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  post.published
                    ? 'bg-green-900/50 text-green-400'
                    : 'bg-yellow-900/50 text-yellow-400'
                }`}>
                  {post.published ? 'Опублікований' : 'Чернетка'}
                </span>
                <Link
                  href={`/admin/posts/${post.id}/edit`}
                  className="text-xs text-indigo-400 hover:text-indigo-300"
                >
                  Редагувати
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-neutral-900 rounded-2xl border border-neutral-800 p-5">
      <p className="text-neutral-400 text-sm">{label}</p>
      <p className="text-3xl font-bold text-white mt-1">{value.toLocaleString()}</p>
    </div>
  )
}
