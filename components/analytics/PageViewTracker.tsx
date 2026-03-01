'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

function getSessionId() {
  let id = sessionStorage.getItem('_sid')
  if (!id) {
    id = Math.random().toString(36).slice(2)
    sessionStorage.setItem('_sid', id)
  }
  return id
}

export default function PageViewTracker() {
  const pathname = usePathname()

  useEffect(() => {
    const sessionId = getSessionId()
    fetch('/api/analytics/pageview', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        path: pathname,
        referrer: document.referrer || null,
        sessionId,
      }),
    }).catch(() => {})
  }, [pathname])

  return null
}
