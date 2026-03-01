'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface Category {
  id: string
  name: string
  slug: string
  _count: { posts: number }
}

export default function CategoriesClient({ categories }: { categories: Category[] }) {
  const router = useRouter()
  const [name, setName] = useState('')
  const [creating, setCreating] = useState(false)

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    setCreating(true)
    await fetch('/api/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    })
    setName('')
    setCreating(false)
    router.refresh()
  }

  async function handleDelete(id: string) {
    if (!confirm('Видалити категорію?')) return
    await fetch('/api/categories', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    })
    router.refresh()
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleCreate} className="flex gap-3">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Назва категорії..."
          className="flex-1 max-w-sm px-4 py-2 bg-neutral-900 border border-neutral-700 rounded-xl text-white placeholder-neutral-500 focus:outline-none focus:border-indigo-500 transition"
        />
        <button
          type="submit"
          disabled={creating || !name.trim()}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-sm font-medium transition"
        >
          {creating ? 'Створення...' : 'Додати'}
        </button>
      </form>

      <div className="bg-neutral-900 rounded-2xl border border-neutral-800 overflow-hidden">
        {categories.length === 0 ? (
          <div className="text-center py-12 text-neutral-500">Категорій ще немає</div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-neutral-800">
                <th className="text-left text-xs text-neutral-400 font-medium px-5 py-3">Назва</th>
                <th className="text-left text-xs text-neutral-400 font-medium px-5 py-3">Slug</th>
                <th className="text-left text-xs text-neutral-400 font-medium px-5 py-3">Постів</th>
                <th className="text-right text-xs text-neutral-400 font-medium px-5 py-3">Дії</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr key={cat.id} className="border-b border-neutral-800 last:border-0">
                  <td className="px-5 py-4 text-white text-sm">{cat.name}</td>
                  <td className="px-5 py-4 text-neutral-400 text-sm">{cat.slug}</td>
                  <td className="px-5 py-4 text-neutral-400 text-sm">{cat._count.posts}</td>
                  <td className="px-5 py-4 text-right">
                    <button
                      onClick={() => handleDelete(cat.id)}
                      className="text-xs text-red-500 hover:text-red-400"
                    >
                      Видалити
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
