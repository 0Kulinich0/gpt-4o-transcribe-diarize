'use client'

import { useRouter } from 'next/navigation'

export default function DeletePostButton({ id }: { id: string }) {
  const router = useRouter()

  async function handleDelete() {
    if (!confirm('Видалити пост?')) return
    await fetch(`/api/posts/${id}`, { method: 'DELETE' })
    router.refresh()
  }

  return (
    <button onClick={handleDelete} className="text-xs text-red-500 hover:text-red-400">
      Видалити
    </button>
  )
}
