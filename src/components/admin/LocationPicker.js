'use client'
import { useState, useTransition } from 'react'
import { Check, ExternalLink, LoaderCircle, LocateFixed, MapPin, Trash2 } from 'lucide-react'
import { resolveMapsLink } from '@/app/admin/actions'
import { isShortMapsLink, parseCoords } from '@/lib/admin/geo'
import { inputCls } from './ui'

// Evin yeri: Google Maps linkini (və ya koordinatı) yapışdırmaq, ya da "Olduğum yer" düyməsi.
// Formaya gizli lat/lng sahələri ilə gedir.
export default function LocationPicker({ initialLat, initialLng }) {
  const start = initialLat != null && initialLng != null ? { lat: Number(initialLat), lng: Number(initialLng) } : null
  const [coords, setCoords] = useState(start)
  const [text, setText] = useState('')
  const [msg, setMsg] = useState(null) // { ok|error: string }
  const [pending, startTransition] = useTransition()
  const [locating, setLocating] = useState(false)

  function accept(c, how) {
    setCoords(c)
    setText('')
    setMsg({ ok: `Yer tapıldı (${how}). Aşağıdakı xəritədə yoxlayın, sonra “Yadda saxla” basın.` })
  }

  function handle(value) {
    const v = value.trim()
    if (!v) return
    const c = parseCoords(v)
    if (c) return accept(c, 'linkdən')
    if (!isShortMapsLink(v) && !/google\.|goo\.gl/i.test(v)) {
      setMsg({ error: 'Bu, Google Maps linki deyil. Google Maps-də “Paylaş → Linki kopyala” edin və bura yapışdırın.' })
      return
    }
    setMsg(null)
    startTransition(async () => {
      const res = await resolveMapsLink(v)
      if (res?.error) setMsg({ error: res.error })
      else accept(res, 'linkdən')
    })
  }

  function locate() {
    if (!navigator.geolocation) return setMsg({ error: 'Bu cihaz yerini göstərə bilmir.' })
    setLocating(true)
    setMsg(null)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false)
        accept({ lat: Math.round(pos.coords.latitude * 1e6) / 1e6, lng: Math.round(pos.coords.longitude * 1e6) / 1e6 }, 'telefonun GPS-i ilə')
      },
      () => {
        setLocating(false)
        setMsg({ error: 'Yerinizi almaq olmadı. Brauzerdə “yer” icazəsini verin və ya linki yapışdırın.' })
      },
      { enableHighAccuracy: true, timeout: 15000 },
    )
  }

  return (
    <div className="space-y-4">
      <input type="hidden" name="lat" value={coords?.lat ?? ''} />
      <input type="hidden" name="lng" value={coords?.lng ?? ''} />

      <ol className="grid gap-2 text-sm sm:grid-cols-3">
        {[
          'Telefonda və ya kompüterdə Google Maps-i açın və evin yerini tapın.',
          'Yerə toxunun → “Paylaş” → “Linki kopyala”.',
          'Linki aşağıdakı xanaya yapışdırın. Hazırdır!',
        ].map((s, i) => (
          <li key={i} className="flex gap-2 rounded-lg bg-cream p-3">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-wood-500 text-xs font-bold text-white">{i + 1}</span>
            <span className="text-ink/85">{s}</span>
          </li>
        ))}
      </ol>

      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <MapPin size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onPaste={(e) => {
              const v = e.clipboardData.getData('text')
              e.preventDefault()
              setText(v)
              handle(v)
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                handle(text)
              }
            }}
            placeholder="Google Maps linkini bura yapışdırın"
            aria-label="Google Maps linki"
            className={`${inputCls} pl-9`}
          />
        </div>
        <button type="button" onClick={() => handle(text)} disabled={!text.trim() || pending} className="btn bg-brand px-4 py-2 text-white hover:bg-brand-dark disabled:opacity-40">
          {pending ? <LoaderCircle size={16} className="animate-spin" aria-hidden="true" /> : <Check size={16} aria-hidden="true" />}
          Tap
        </button>
        <button type="button" onClick={locate} disabled={locating} className="btn border border-pine-200 bg-surface px-4 py-2 text-pine-900 hover:bg-pine-50 disabled:opacity-50" title="Evin yanındasınızsa, telefonun GPS-i ilə">
          {locating ? <LoaderCircle size={16} className="animate-spin" aria-hidden="true" /> : <LocateFixed size={16} aria-hidden="true" />}
          Olduğum yer
        </button>
      </div>
      <p className="text-xs text-muted">“Olduğum yer” — evin yanındasınızsa, telefonla bir toxunuşla yeri götürür.</p>

      {msg && (
        <p role={msg.error ? 'alert' : 'status'} className={`rounded-lg px-3 py-2 text-sm ${msg.error ? 'bg-red-50 text-red-700' : 'bg-pine-50 text-pine-700'}`}>
          {msg.error || msg.ok}
        </p>
      )}

      {coords ? (
        <div className="overflow-hidden rounded-xl ring-1 ring-pine-100">
          <iframe
            key={`${coords.lat},${coords.lng}`}
            title="Evin yeri xəritədə"
            src={`https://maps.google.com/maps?q=${coords.lat},${coords.lng}&z=15&hl=az&output=embed`}
            className="h-64 w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 bg-surface px-4 py-2 text-sm">
            <span className="text-muted">Qırmızı nişan evin üstündədirsə, hər şey düzgündür.</span>
            <span className="flex items-center gap-3">
              <a href={`https://www.google.com/maps?q=${coords.lat},${coords.lng}`} target="_blank" rel="noopener" className="flex items-center gap-1 font-semibold text-wood-600 hover:text-wood-500">
                Google Maps-də aç <ExternalLink size={13} aria-hidden="true" />
              </a>
              <button type="button" onClick={() => { setCoords(null); setMsg(null) }} className="flex items-center gap-1 font-semibold text-muted hover:text-red-700">
                <Trash2 size={14} aria-hidden="true" /> Sil
              </button>
            </span>
          </div>
        </div>
      ) : (
        <p className="rounded-lg border border-dashed border-pine-200 px-4 py-6 text-center text-sm text-muted">
          Yer hələ seçilməyib. Seçilməsə, ev səhifəsində xəritə görünməyəcək.
        </p>
      )}
    </div>
  )
}
