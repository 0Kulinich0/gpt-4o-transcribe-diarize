'use client'

import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Youtube from '@tiptap/extension-youtube'
import Link from '@tiptap/extension-link'
import Image from '@tiptap/extension-image'
import { useEffect } from 'react'

export default function PostContent({ content }: { content: object }) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Youtube.configure({ width: 640, height: 360, nocookie: true }),
      Link.configure({ openOnClick: true }),
      Image,
    ],
    content,
    editable: false,
    editorProps: {
      attributes: {
        class: 'prose prose-invert max-w-none',
      },
    },
  })

  useEffect(() => {
    if (editor) editor.commands.setContent(content)
  }, [content])

  return <EditorContent editor={editor} />
}
