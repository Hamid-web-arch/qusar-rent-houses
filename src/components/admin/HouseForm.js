'use client'
import { startTransition, useActionState, useState } from 'react'
import { Banknote, Eye, EyeOff, FileText, House, LoaderCircle, MapPin, Save, Search, Sparkles, Users, Video } from 'lucide-react'
import { saveHouse } from '@/app/admin/actions'
import AmenitiesPicker from './AmenitiesPicker'
import LocationPicker from './LocationPicker'
import { slugify } from '@/lib/admin/slug'
import { Card, Field, Notice, inputCls } from './ui'

// Rəqəm sahəsi + sağda vahid (₼, km, nəfər)
function Unit({ unit, children }) {
  return (
    <div className="relative">
      {children}
      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted">{unit}</span>
    </div>
  )
}

// Evi yaratmaq və redaktə etmək üçün forma. house = null → yeni ev
export default function HouseForm({ house }) {
  const [state, action, pending] = useActionState(saveHouse, null)
  const [name, setName] = useState(house?.name_az || '')
  const [slug, setSlug] = useState(house?.slug || '')
  const [slugTouched, setSlugTouched] = useState(Boolean(house))
  const [published, setPublished] = useState(Boolean(house?.is_published))
  const shownSlug = slugTouched ? slug : slugify(name)
  const v = (k) => house?.[k] ?? ''

  return (
    <form
      // action={...} əvəzinə: React forma göndəriləndən sonra sahələri sıfırlamasın (xəta olsa yazılanlar itməsin)
      onSubmit={(e) => {
        e.preventDefault()
        const fd = new FormData(e.currentTarget)
        startTransition(() => action(fd))
      }}
      className="space-y-6"
    >
      {house && <input type="hidden" name="id" value={house.id} />}

      <Card id="melumat" icon={House} title="Əsas məlumat" description="Evin adı saytda başlıq kimi görünür.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Evin adı (azərbaycanca)" required>
            <input name="name_az" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Məs.: A-frame №1" className={inputCls} />
          </Field>
          <Field label="Evin adı (rusca)" hint="Boş qalsa, rus səhifəsində azərbaycanca ad görünəcək.">
            <input name="name_ru" defaultValue={v('name_ru')} placeholder="Напр.: A-frame №1" className={inputCls} />
          </Field>
          <Field label="Evin növü" hint="Saytda filtr üçün istifadə olunur.">
            <select name="type" defaultValue={v('type') || 'aframe'} className={inputCls}>
              <option value="aframe">A-frame ev (üçbucaq formalı)</option>
              <option value="house">Adi ev / kottec</option>
            </select>
          </Field>
          <Field label="Səhifənin linki" hint={`Tam ünvan: aframequsar.az/evler/${shownSlug || '...'} — evi yayımladıqdan sonra dəyişməyin.`}>
            <input
              name="slug"
              value={shownSlug}
              onChange={(e) => { setSlugTouched(true); setSlug(e.target.value) }}
              onBlur={(e) => setSlug(slugify(e.target.value))}
              placeholder="aframe-qusar-1"
              className={inputCls}
            />
          </Field>
        </div>
      </Card>

      <Card id="tesvir" icon={FileText} title="Təsvir" description="Qonaq evi niyə seçməlidir? Mənzərə, kamin, sakitlik — qısa və səmimi yazın.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Qısa təsvir (AZ)" hint="Evlər siyahısında kartın altında görünür. 1 cümlə.">
            <input name="short_az" defaultValue={v('short_az')} maxLength={200} placeholder="Kaminli, dağ mənzərəli A-frame ev" className={inputCls} />
          </Field>
          <Field label="Qısa təsvir (RU)">
            <input name="short_ru" defaultValue={v('short_ru')} maxLength={200} placeholder="A-frame дом с камином и видом на горы" className={inputCls} />
          </Field>
          <Field label="Ətraflı təsvir (AZ)" hint="Evin səhifəsində görünür. Yeni abzas üçün bir boş sətir buraxın.">
            <textarea name="description_az" defaultValue={v('description_az')} rows={7} className={inputCls} />
          </Field>
          <Field label="Ətraflı təsvir (RU)">
            <textarea name="description_ru" defaultValue={v('description_ru')} rows={7} className={inputCls} />
          </Field>
        </div>
      </Card>

      <Card id="tutum" icon={Users} title="Tutum" description="Neçə nəfər qala bilər? Saytdakı “qonaq sayı” axtarışı buna görə işləyir.">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Field label="Maksimum qonaq" required>
            <Unit unit="nəfər"><input name="capacity" type="number" min="1" required defaultValue={v('capacity') || 2} className={`${inputCls} pr-14`} /></Unit>
          </Field>
          <Field label="Yataq otağı">
            <Unit unit="otaq"><input name="bedrooms" type="number" min="0" defaultValue={v('bedrooms') || 1} className={`${inputCls} pr-12`} /></Unit>
          </Field>
          <Field label="Hamam / duş">
            <Unit unit="ədəd"><input name="bathrooms" type="number" min="0" defaultValue={v('bathrooms') || 1} className={`${inputCls} pr-12`} /></Unit>
          </Field>
          <Field label="Şahdağa məsafə">
            <Unit unit="km"><input name="distance_shahdag_km" type="number" min="0" step="0.1" defaultValue={v('distance_shahdag_km')} placeholder="12" className={`${inputCls} pr-10`} /></Unit>
          </Field>
        </div>
      </Card>

      <Card id="qiymet" icon={Banknote} title="Gecəlik qiymət" description="Sayt qonağın seçdiyi tarixlərə görə ümumi məbləği özü hesablayır.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Həftəiçi gecə" required hint="Bazar – Cümə axşamı gecələri (5 gecə).">
            <Unit unit="₼"><input name="price_weekday" type="number" min="0" step="1" required defaultValue={v('price_weekday')} placeholder="150" className={`${inputCls} pr-8`} /></Unit>
          </Field>
          <Field label="Həftəsonu gecə" hint="Cümə və Şənbə gecələri. Boş qalsa, həftəiçi qiymət götürülür.">
            <Unit unit="₼"><input name="price_weekend" type="number" min="0" step="1" defaultValue={v('price_weekend')} placeholder="180" className={`${inputCls} pr-8`} /></Unit>
          </Field>
        </div>
        <p className="mt-3 text-xs text-muted">Bayramlar və mövsüm üçün fərqli qiyməti aşağıda “Mövsüm qiymətləri” bölməsində əlavə edin.</p>
      </Card>

      <Card id="imkanlar" icon={Sparkles} title="İmkanlar" description="Evdə nə var? Seçdikləriniz ev səhifəsində ✓ işarəsi ilə görünür.">
        <AmenitiesPicker initial={house?.amenities || []} />
      </Card>

      <Card id="xerite" icon={MapPin} title="Evin yeri (xəritə)" description="Qonaq ev səhifəsində xəritəni və “Yol tarifi” düyməsini görəcək.">
        <LocationPicker initialLat={house?.lat} initialLng={house?.lng} />
      </Card>

      <Card id="video" icon={Video} title="Video tur" description="İstəyə bağlıdır. Video qonaqda daha çox güvən yaradır.">
        <Field label="YouTube linki" hint="Evi telefonla gəzərək çəkin → YouTube-a yükləyin (“Siyahıda olmayan” da olar) → linki bura yapışdırın.">
          <input name="video_url" type="url" defaultValue={v('video_url')} placeholder="https://youtu.be/..." className={inputCls} />
        </Field>
      </Card>

      <details id="seo" className="group rounded-card bg-surface shadow-sm ring-1 ring-pine-100">
        <summary className="flex cursor-pointer list-none items-start gap-3 p-5 sm:p-6">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-pine-50 text-pine-700"><Search size={18} aria-hidden="true" /></span>
          <span className="flex-1">
            <span className="block text-lg font-bold leading-tight text-pine-900">Google axtarışı üçün <span className="text-sm font-normal text-muted">(istəyə bağlı)</span></span>
            <span className="mt-0.5 block text-sm text-muted">Boş qalsa, avtomatik yaradılır. Açmaq üçün klikləyin.</span>
          </span>
          <span className="text-muted transition-transform group-open:rotate-180" aria-hidden="true">▾</span>
        </summary>
        <div className="grid gap-4 px-5 pb-6 sm:grid-cols-2 sm:px-6">
          <Field label="Başlıq (AZ)" hint="Google-da mavi başlıq. 50–60 simvol.">
            <input name="seo_title_az" defaultValue={v('seo_title_az')} maxLength={70} placeholder="Qusarda kaminli A-frame ev, günlük kirayə" className={inputCls} />
          </Field>
          <Field label="Başlıq (RU)">
            <input name="seo_title_ru" defaultValue={v('seo_title_ru')} maxLength={70} placeholder="A-frame дом в Гусаре посуточно" className={inputCls} />
          </Field>
          <Field label="Təsvir (AZ)" hint="Başlığın altındakı boz mətn. 120–160 simvol.">
            <textarea name="seo_description_az" defaultValue={v('seo_description_az')} maxLength={170} rows={3} className={inputCls} />
          </Field>
          <Field label="Təsvir (RU)">
            <textarea name="seo_description_ru" defaultValue={v('seo_description_ru')} maxLength={170} rows={3} className={inputCls} />
          </Field>
        </div>
      </details>

      <div className="sticky bottom-0 z-20 -mx-4 flex flex-wrap items-center gap-3 border-t border-pine-100 bg-surface/95 px-4 py-3 shadow-[0_-4px_16px_rgba(0,0,0,0.04)] backdrop-blur sm:mx-0 sm:rounded-card sm:border sm:px-5">
        <label className={`flex cursor-pointer items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold ring-1 ${published ? 'bg-pine-50 text-pine-700 ring-pine-500' : 'bg-gray-50 text-muted ring-gray-200'}`}>
          <input type="checkbox" name="is_published" checked={published} onChange={(e) => setPublished(e.target.checked)} className="sr-only" />
          {published ? <Eye size={16} aria-hidden="true" /> : <EyeOff size={16} aria-hidden="true" />}
          {published ? 'Saytda görünür' : 'Gizli (saytda görünmür)'}
        </label>
        <label className="flex items-center gap-2 text-xs font-semibold text-pine-700" title="Kiçik rəqəm siyahıda daha yuxarıda olur">
          Siyahıda sırası
          <input name="sort_order" type="number" defaultValue={v('sort_order') || 0} className={`${inputCls} w-16 py-1`} />
        </label>
        <div className="ml-auto flex items-center gap-3">
          <Notice state={state} />
          <button type="submit" disabled={pending} className="btn-primary disabled:opacity-60">
            {pending ? <LoaderCircle size={16} className="animate-spin" aria-hidden="true" /> : <Save size={16} aria-hidden="true" />}
            {pending ? 'Saxlanılır…' : house ? 'Yadda saxla' : 'Evi yarat'}
          </button>
        </div>
      </div>
    </form>
  )
}
