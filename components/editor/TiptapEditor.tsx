'use client'

import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Youtube from '@tiptap/extension-youtube'
import Link from '@tiptap/extension-link'
import Image from '@tiptap/extension-image'
import Placeholder from '@tiptap/extension-placeholder'
import { useEffect } from 'react'

interface TiptapEditorProps {
  content: object | null
  onChange: (json: object) => void
}

export default function TiptapEditor({ content, onChange }: TiptapEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Youtube.configure({ width: 640, height: 360, nocookie: true }),
      Link.configure({ openOnClick: false }),
      Image,
      Placeholder.configure({ placeholder: 'Почніть писати...' }),
    ],
    content: content ?? '',
    onUpdate({ editor }) {
      onChange(editor.getJSON())
    },
    editorProps: {
      attributes: {
        class: 'prose prose-invert max-w-none min-h-[400px] focus:outline-none p-4',
      },
    },
  })

  useEffect(() => {
    if (editor && content && !editor.isFocused) {
      editor.commands.setContent(content)
    }
  }, [])

  if (!editor) return null

  function addYoutube() {
    const url = prompt('YouTube URL:')
    if (url) editor?.commands.setYoutubeVideo({ src: url })
  }

  function addLink() {
    const url = prompt('URL посилання:')
    if (url) editor?.chain().focus().setLink({ href: url }).run()
  }

  function addImage() {
    const url = prompt('URL зображення:')
    if (url) editor?.chain().focus().setImage({ src: url }).run()
  }

  return (
    <div className="border border-neutral-700 rounded-xl overflow-hidden bg-neutral-900">
      {/* Toolbar */}
      <div className="flex flex-wrap gap-1 p-2 border-b border-neutral-700 bg-neutral-800">
        <ToolBtn onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive('bold')} title="Жирний">B</ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive('italic')} title="Курсив"><em>I</em></ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive('heading', { level: 2 })} title="Заголовок H2">H2</ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} active={editor.isActive('heading', { level: 3 })} title="Заголовок H3">H3</ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive('bulletList')} title="Список">•—</ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive('orderedList')} title="Нумерований список">1.</ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive('blockquote')} title="Цитата">"</ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().toggleCodeBlock().run()} active={editor.isActive('codeBlock')} title="Код">{`</>`}</ToolBtn>
        <div className="w-px bg-neutral-700 mx-1" />
        <ToolBtn onClick={addLink} active={editor.isActive('link')} title="Посилання">🔗</ToolBtn>
        <ToolBtn onClick={addImage} title="Зображення">🖼</ToolBtn>
        <ToolBtn onClick={addYoutube} title="YouTube">▶</ToolBtn>
        <div className="w-px bg-neutral-700 mx-1" />
        <ToolBtn onClick={() => editor.chain().focus().undo().run()} title="Назад">↩</ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().redo().run()} title="Вперед">↪</ToolBtn>
      </div>

      <EditorContent editor={editor} />
    </div>
  )
}

function ToolBtn({
  onClick,
  children,
  active,
  title,
}: {
  onClick: () => void
  children: React.ReactNode
  active?: boolean
  title?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`px-2.5 py-1 rounded text-sm font-medium transition ${
        active
          ? 'bg-indigo-600 text-white'
          : 'text-neutral-400 hover:text-white hover:bg-neutral-700'
      }`}
    >
      {children}
    </button>
  )
}
