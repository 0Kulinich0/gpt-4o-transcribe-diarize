import { auth } from './lib/auth'
import { NextResponse } from 'next/server'

export default auth((req) => {
  const isAdmin = req.nextUrl.pathname.startsWith('/admin')
  if (isAdmin && !req.auth) {
    return NextResponse.redirect(new URL('/auth/login', req.url))
  }
})

export const config = {
  matcher: ['/admin/:path*'],
}
