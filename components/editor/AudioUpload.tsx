'use client'

import { useRef, useState } from 'react'

interface AudioUploadProps {
  value: string
  onChange: (url: string) => void
}

export default function AudioUpload({ value, onChange }: AudioUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    const form = new FormData()
    form.append('file', file)

    const res = await fetch('/api/upload', { method: 'POST', body: form })
    const data = await res.json()
    onChange(data.url)
    setUploading(false)
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm text-neutral-300">Аудіо-версія поста</label>

      {value ? (
        <div className="flex items-center gap-3 p-3 bg-neutral-800 rounded-lg border border-neutral-700">
          <audio controls src={value} className="flex-1 h-8" />
          <button
            type="button"
            onClick={() => onChange('')}
            className="text-red-400 hover:text-red-300 text-sm"
          >
            Видалити
          </button>
        </div>
      ) : (
        <div
          onClick={() => inputRef.current?.click()}
          className="flex items-center justify-center h-20 border-2 border-dashed border-neutral-700 rounded-lg cursor-pointer hover:border-indigo-500 transition"
        >
          <p className="text-neutral-500 text-sm">
            {uploading ? 'Завантаження...' : 'Натисни для завантаження MP3 / WAV'}
          </p>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="audio/*"
        onChange={handleFile}
        className="hidden"
      />
    </div>
  )
}
