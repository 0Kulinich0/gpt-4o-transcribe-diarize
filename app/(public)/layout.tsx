import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import PageViewTracker from '@/components/analytics/PageViewTracker'

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  let categories: Awaited<ReturnType<typeof prisma.category.findMany>> = []
  try {
    categories = await prisma.category.findMany({ orderBy: { name: 'asc' } })
  } catch {
    // DB not available
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      <PageViewTracker />

      <header className="border-b border-neutral-800">
        <div className="max-w-3xl mx-auto px-4 py-5 flex items-center justify-between">
          <Link href="/" className="font-bold text-xl text-white">Мій блог</Link>

          <nav className="flex items-center gap-5">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/${cat.slug}`}
                className="text-sm text-neutral-400 hover:text-white transition"
              >
                {cat.name}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-12">
        {children}
      </main>

      <footer className="border-t border-neutral-800 mt-16">
        <div className="max-w-3xl mx-auto px-4 py-6 text-center text-neutral-600 text-sm">
          © {new Date().getFullYear()} Мій блог
        </div>
      </footer>
    </div>
  )
}
