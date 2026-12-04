import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { requireAdmin } from '@/lib/admin/auth'
import HouseForm from '@/components/admin/HouseForm'

export const metadata = { title: 'Yeni ev' }

export default async function NewHousePage() {
  await requireAdmin()
  return (
    <div className="mx-auto max-w-4xl">
      <Link href="/admin/evler" className="inline-flex items-center gap-1 text-sm font-medium text-muted hover:text-wood-600"><ArrowLeft size={15} aria-hidden="true" /> Bütün evlər</Link>
      <h1 className="mt-2 text-2xl font-bold text-pine-900">Yeni ev</h1>
      <p className="mb-6 mt-1 text-sm text-muted">Əvvəlcə əsas məlumatı doldurub “Evi yarat” basın. Sonra açılan səhifədə şəkilləri, 360° turu, mövsüm qiymətlərini və dolu günləri əlavə edəcəksiniz. Ev siz “Saytda görünür” edənə qədər gizli qalır.</p>
      <HouseForm house={null} />
    </div>
  )
}
