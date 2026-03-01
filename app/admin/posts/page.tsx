import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import DeletePostButton from './DeletePostButton'

export default async function AdminPostsPage() {
  const posts = await prisma.post.findMany({
    include: { category: true },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-white">Пости</h1>
        <Link
          href="/admin/posts/new"
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-medium transition"
        >
          + Новий пост
        </Link>
      </div>

      <div className="bg-neutral-900 rounded-2xl border border-neutral-800 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-neutral-800">
              <th className="text-left text-xs text-neutral-400 font-medium px-5 py-3">Назва</th>
              <th className="text-left text-xs text-neutral-400 font-medium px-5 py-3">Категорія</th>
              <th className="text-left text-xs text-neutral-400 font-medium px-5 py-3">Статус</th>
              <th className="text-left text-xs text-neutral-400 font-medium px-5 py-3">Перегляди</th>
              <th className="text-right text-xs text-neutral-400 font-medium px-5 py-3">Дії</th>
            </tr>
          </thead>
          <tbody>
            {posts.map((post) => (
              <tr key={post.id} className="border-b border-neutral-800 last:border-0 hover:bg-neutral-800/50 transition">
                <td className="px-5 py-4">
                  <p className="text-white text-sm font-medium">{post.title}</p>
                  <p className="text-neutral-500 text-xs mt-0.5">/blog/{post.slug}</p>
                </td>
                <td className="px-5 py-4">
                  <span className="text-neutral-400 text-sm">{post.category.name}</span>
                </td>
                <td className="px-5 py-4">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    post.published
                      ? 'bg-green-900/50 text-green-400'
                      : 'bg-yellow-900/50 text-yellow-400'
                  }`}>
                    {post.published ? 'Опублікований' : 'Чернетка'}
                  </span>
                </td>
                <td className="px-5 py-4">
                  <span className="text-neutral-400 text-sm">{post.views}</span>
                </td>
                <td className="px-5 py-4 text-right">
                  <div className="flex items-center justify-end gap-3">
                    {post.published && (
                      <Link
                        href={`/${post.category.slug}/${post.slug}`}
                        className="text-xs text-neutral-400 hover:text-white"
                        target="_blank"
                      >
                        Переглянути
                      </Link>
                    )}
                    <Link
                      href={`/admin/posts/${post.id}/edit`}
                      className="text-xs text-indigo-400 hover:text-indigo-300"
                    >
                      Редагувати
                    </Link>
                    <DeletePostButton id={post.id} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {posts.length === 0 && (
          <div className="text-center py-16 text-neutral-500">
            Постів ще немає.{' '}
            <Link href="/admin/posts/new" className="text-indigo-400 hover:text-indigo-300">
              Створити перший
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
