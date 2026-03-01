'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import AudioUpload from '@/components/editor/AudioUpload'

const TiptapEditor = dynamic(() => import('@/components/editor/TiptapEditor'), { ssr: false })

interface Category { id: string; name: string }
interface Post {
  id: string
  title: string
  content: object
  excerpt: string | null
  audioUrl: string | null
  categoryId: string
  published: boolean
}

interface PostFormProps {
  post?: Post
  categories: Category[]
}

export default function PostForm({ post, categories }: PostFormProps) {
  const router = useRouter()
  const [title, setTitle] = useState(post?.title ?? '')
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? '')
  const [categoryId, setCategoryId] = useState(post?.categoryId ?? categories[0]?.id ?? '')
  const [audioUrl, setAudioUrl] = useState(post?.audioUrl ?? '')
  const [content, setContent] = useState<object>(post?.content ?? {})
  const [published, setPublished] = useState(post?.published ?? false)
  const [saving, setSaving] = useState(false)

  async function handleSave(shouldPublish?: boolean) {
    setSaving(true)
    const publishedValue = shouldPublish !== undefined ? shouldPublish : published

    const payload = { title, excerpt, categoryId, audioUrl, content, published: publishedValue }
    const url = post ? `/api/posts/${post.id}` : '/api/posts'
    const method = post ? 'PATCH' : 'POST'

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    if (res.ok) {
      router.push('/admin/posts')
      router.refresh()
    } else {
      alert('Помилка збереження')
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <label className="block text-sm text-neutral-300 mb-1">Заголовок</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Назва поста..."
          className="w-full px-4 py-3 bg-neutral-900 border border-neutral-700 rounded-xl text-white text-lg placeholder-neutral-500 focus:outline-none focus:border-indigo-500 transition"
        />
      </div>

      {/* Excerpt */}
      <div>
        <label className="block text-sm text-neutral-300 mb-1">Короткий опис</label>
        <textarea
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
          rows={2}
          placeholder="Короткий опис для превʼю..."
          className="w-full px-4 py-3 bg-neutral-900 border border-neutral-700 rounded-xl text-white placeholder-neutral-500 focus:outline-none focus:border-indigo-500 transition resize-none"
        />
      </div>

      {/* Category */}
      <div>
        <label className="block text-sm text-neutral-300 mb-1">Категорія</label>
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="px-3 py-2 bg-neutral-900 border border-neutral-700 rounded-xl text-white focus:outline-none focus:border-indigo-500 transition"
        >
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>{cat.name}</option>
          ))}
        </select>
      </div>

      {/* Audio */}
      <AudioUpload value={audioUrl} onChange={setAudioUrl} />

      {/* Content */}
      <div>
        <label className="block text-sm text-neutral-300 mb-2">Контент</label>
        <TiptapEditor content={content} onChange={setContent} />
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3 pt-4 border-t border-neutral-800">
        <button
          onClick={() => handleSave(false)}
          disabled={saving || !title || !categoryId}
          className="px-5 py-2 bg-neutral-700 hover:bg-neutral-600 disabled:opacity-50 text-white rounded-lg text-sm font-medium transition"
        >
          {saving ? 'Збереження...' : 'Зберегти як чернетку'}
        </button>
        <button
          onClick={() => handleSave(true)}
          disabled={saving || !title || !categoryId}
          className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg text-sm font-medium transition"
        >
          {saving ? 'Збереження...' : 'Опублікувати'}
        </button>
        <button
          onClick={() => router.back()}
          className="text-sm text-neutral-500 hover:text-white transition ml-auto"
        >
          Скасувати
        </button>
      </div>
    </div>
  )
}
