import Image from 'next/image'
import Link from 'next/link'
import { requireAdmin } from '@/lib/admin/auth'
import { imageUrl } from '@/lib/supabase/server'
import { BedDouble, Banknote, House, Images, Pencil, Plus, Users } from 'lucide-react'
import PublishToggle from '@/components/admin/PublishToggle'

export const metadata = { title: 'Evlər' }

export default async function AdminHousesPage() {
  const { supabase } = await requireAdmin()
  const { data: houses, error } = await supabase
    .from('houses')
    .select('id, slug, name_az, type, capacity, price_weekday, price_weekend, is_published, images:house_images(path, sort_order)')
    .order('sort_order')
    .order('created_at')

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-pine-900">Evlər</h1>
          <p className="mt-1 text-sm text-muted">Evə klikləyib məlumatını, şəkillərini və qiymətini dəyişin. Sağdakı düymə ilə evi saytda göstərin və ya gizlədin.</p>
        </div>
        <Link href="/admin/evler/yeni" className="btn-primary"><Plus size={16} aria-hidden="true" /> Yeni ev</Link>
      </div>

      {error && <p className="mt-6 rounded-lg bg-red-50 p-4 text-sm text-red-700">Yükləmək alınmadı: {error.message}</p>}

      {houses?.length === 0 && (
        <div className="mt-6 rounded-card bg-surface px-6 py-14 text-center ring-1 ring-pine-100">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-pine-50 text-pine-700"><House size={26} aria-hidden="true" /></span>
          <p className="mt-3 font-semibold text-pine-900">Hələ ev əlavə edilməyib</p>
          <Link href="/admin/evler/yeni" className="btn-primary mt-5">İlk evi əlavə et</Link>
        </div>
      )}

      <ul className="mt-6 space-y-3">
        {houses?.map((h) => {
          const cover = [...h.images].sort((a, b) => a.sort_order - b.sort_order)[0]
          return (
            <li key={h.id} className="flex items-center gap-4 rounded-card bg-surface p-3 shadow-sm ring-1 ring-pine-100 sm:p-4">
              <Link href={`/admin/evler/${h.id}`} className="relative h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-pine-100 sm:h-20 sm:w-28">
                {cover ? (
                  <Image src={imageUrl(cover.path)} alt="" fill sizes="112px" className="object-cover" />
                ) : (
                  <span className="flex h-full items-center justify-center text-pine-500" aria-hidden="true"><House size={26} /></span>
                )}
              </Link>
              <div className="min-w-0 flex-1">
                <Link href={`/admin/evler/${h.id}`} className="block truncate font-bold text-pine-900 hover:text-wood-600">{h.name_az}</Link>
                <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
                  <span className="flex items-center gap-1"><BedDouble size={14} aria-hidden="true" /> {h.type === 'aframe' ? 'A-frame' : 'Ev'}</span>
                  <span className="flex items-center gap-1"><Users size={14} aria-hidden="true" /> {h.capacity} nəfər</span>
                  <span className="flex items-center gap-1" title="Həftəiçi / həftəsonu gecə"><Banknote size={14} aria-hidden="true" /> {Number(h.price_weekday)}{h.price_weekend != null && ` / ${Number(h.price_weekend)}`} ₼</span>
                  <span className={`flex items-center gap-1 ${h.images.length === 0 ? 'font-semibold text-wood-600' : ''}`}><Images size={14} aria-hidden="true" /> {h.images.length ? `${h.images.length} şəkil` : 'şəkil yoxdur'}</span>
                </p>
              </div>
              <Link href={`/admin/evler/${h.id}`} className="hidden items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold text-pine-700 ring-1 ring-pine-100 hover:bg-pine-50 sm:flex"><Pencil size={14} aria-hidden="true" /> Redaktə</Link>
              <PublishToggle id={h.id} published={h.is_published} />
            </li>
          )
        })}
      </ul>
    </div>
  )
}
