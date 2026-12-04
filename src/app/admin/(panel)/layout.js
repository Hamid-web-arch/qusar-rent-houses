import Link from 'next/link'
import { ExternalLink, LogOut } from 'lucide-react'
import { requireAdmin } from '@/lib/admin/auth'
import { signOut } from '@/app/admin/actions'
import AdminNav from '@/components/admin/AdminNav'
import ThemeToggle from '@/components/ThemeToggle'

export default async function PanelLayout({ children }) {
  const { supabase, user } = await requireAdmin()
  const { count: newCount } = await supabase
    .from('bookings')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'new')

  return (
    <div className="lg:grid lg:min-h-screen lg:grid-cols-[240px_1fr] print:block">
      <aside className="print:hidden sticky top-0 z-30 border-b border-pine-100 bg-surface lg:h-screen lg:border-b-0 lg:border-r">
        <div className="flex h-14 items-center justify-between gap-3 px-4 lg:h-16 lg:px-5">
          <Link href="/admin" className="flex items-center gap-2 font-bold text-pine-900">
            <svg viewBox="0 0 32 32" width="24" height="24" aria-hidden="true">
              <path d="M16 3 3 29h26z" fill="#b5733a" />
              <path d="M16 15 11 25h10z" fill="#f8f4ee" />
            </svg>
            Admin
          </Link>
          <div className="flex items-center gap-1">
            <ThemeToggle labels={{ dark: 'Tünd rejimə keç', light: 'Açıq rejimə keç' }} className="h-9 w-9" />
            <a href="/" target="_blank" className="flex items-center gap-1 text-xs font-semibold text-wood-600 hover:text-wood-500">Sayta bax <ExternalLink size={13} aria-hidden="true" /></a>
          </div>
        </div>
        <AdminNav newCount={newCount ?? 0} />
        <div className="hidden border-t border-pine-100 px-5 py-4 lg:absolute lg:inset-x-0 lg:bottom-0 lg:block">
          <p className="truncate text-xs text-muted" title={user.email}>{user.email}</p>
          <form action={signOut}>
            <button type="submit" className="mt-2 flex items-center gap-2 text-sm font-semibold text-pine-700 hover:text-red-700"><LogOut size={15} aria-hidden="true" /> Çıxış</button>
          </form>
        </div>
      </aside>
      <main className="min-w-0 px-4 py-6 sm:px-8 lg:py-10 print:p-0">{children}</main>
    </div>
  )
}
