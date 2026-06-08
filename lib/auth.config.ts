import type { NextAuthConfig } from 'next-auth'

export const authConfig = {
  providers: [],
  session: { strategy: 'jwt' as const },
  pages: { signIn: '/auth/login' },
} satisfies NextAuthConfig
