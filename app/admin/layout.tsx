import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { signOut } from '@/lib/auth'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()
  if (!session) redirect('/auth/login')

  return (
    <div className="min-h-screen bg-neutral-950 flex">
      {/* Sidebar */}
      <aside className="w-56 bg-neutral-900 border-r border-neutral-800 flex flex-col">
        <div className="p-5 border-b border-neutral-800">
          <Link href="/" className="text-white font-bold text-lg">Блог</Link>
          <p className="text-neutral-500 text-xs mt-1">Панель автора</p>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          <NavLink href="/admin" label="Дашборд" />
          <NavLink href="/admin/posts" label="Пости" />
          <NavLink href="/admin/categories" label="Категорії" />
          <NavLink href="/admin/analytics" label="Аналітика" />
        </nav>

        <div className="p-3 border-t border-neutral-800">
          <p className="text-neutral-400 text-xs mb-2">{session.user?.email}</p>
          <form action={async () => {
            'use server'
            await signOut({ redirectTo: '/auth/login' })
          }}>
            <button className="w-full text-left text-xs text-neutral-500 hover:text-white transition">
              Вийти
            </button>
          </form>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  )
}

function NavLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="block px-3 py-2 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 text-sm transition"
    >
      {label}
    </Link>
  )
}
