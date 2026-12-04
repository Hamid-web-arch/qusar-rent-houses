'use client'
import { useState } from 'react'
import { AMENITIES, CUSTOM_MAX_COUNT, CUSTOM_MAX_LEN, isCustomAmenity, joinCustom, splitCustom } from '@/lib/amenities'
import az from '@/dictionaries/az.json'
import { inputCls } from './ui'

// Hazır imkanlar (hamısını seç düyməsi ilə) + əl ilə yazılan əlavə imkanlar.
// Hamısı formaya name="amenities" ilə gedir.
export default function AmenitiesPicker({ initial = [] }) {
  const [checked, setChecked] = useState(() => new Set(initial.filter((a) => !isCustomAmenity(a))))
  const [custom, setCustom] = useState(() => initial.filter(isCustomAmenity))
  const [newAz, setNewAz] = useState('')
  const [newRu, setNewRu] = useState('')

  const allChecked = checked.size === AMENITIES.length
  const toggle = (a) =>
    setChecked((prev) => {
      const next = new Set(prev)
      if (next.has(a)) next.delete(a)
      else next.add(a)
      return next
    })

  const value = joinCustom(newAz, newRu)
  const duplicate = custom.some((c) => splitCustom(c).az.toLowerCase() === splitCustom(value).az.toLowerCase())
  const canAdd = splitCustom(value).az !== '' && !duplicate && custom.length < CUSTOM_MAX_COUNT

  function add() {
    if (!canAdd) return
    setCustom((prev) => [...prev, value])
    setNewAz('')
    setNewRu('')
  }

  // Enter formanı göndərməsin, imkanı əlavə etsin
  const onEnter = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      add()
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <div className="mb-3 flex items-center justify-between gap-3">
          <p className="text-xs font-semibold text-pine-700">Hazır imkanlar ({checked.size}/{AMENITIES.length})</p>
          <button
            type="button"
            onClick={() => setChecked(allChecked ? new Set() : new Set(AMENITIES))}
            className="rounded-lg px-3 py-1.5 text-sm font-semibold text-pine-700 ring-1 ring-pine-100 hover:bg-pine-50"
          >
            {allChecked ? 'Hamısını sil' : 'Hamısını seç'}
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {AMENITIES.map((a) => (
            <label key={a} className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm ring-1 ring-pine-100 has-[:checked]:bg-pine-50 has-[:checked]:ring-pine-500">
              <input type="checkbox" name="amenities" value={a} checked={checked.has(a)} onChange={() => toggle(a)} className="accent-pine-700" />
              {az.amenities[a]}
            </label>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-1 text-xs font-semibold text-pine-700">Əlavə imkanlar (əl ilə)</p>
        <p className="mb-3 text-xs text-muted">Siyahıda olmayanı yazın, məs. “Sauna” və ya “Uşaq meydançası”. Rusca adı yazmasanız, rus səhifəsində də azərbaycanca görünəcək.</p>

        {custom.length > 0 && (
          <ul className="mb-3 flex flex-wrap gap-2">
            {custom.map((c) => {
              const { az: cAz, ru: cRu } = splitCustom(c)
              return (
                <li key={c} className="flex items-center gap-1 rounded-full bg-pine-50 py-1 pl-3 pr-1 text-sm text-pine-900 ring-1 ring-pine-500">
                  <input type="hidden" name="amenities" value={c} />
                  {cAz}
                  {cRu && <span className="text-muted">/ {cRu}</span>}
                  <button
                    type="button"
                    onClick={() => setCustom((prev) => prev.filter((x) => x !== c))}
                    aria-label={`${cAz} sil`}
                    className="ml-1 grid h-6 w-6 place-items-center rounded-full text-pine-700 hover:bg-red-50 hover:text-red-700"
                  >
                    ×
                  </button>
                </li>
              )
            })}
          </ul>
        )}

        <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
          <input value={newAz} onChange={(e) => setNewAz(e.target.value)} onKeyDown={onEnter} maxLength={CUSTOM_MAX_LEN} placeholder="Adı (AZ), məs. Sauna" aria-label="Yeni imkanın adı (AZ)" className={inputCls} />
          <input value={newRu} onChange={(e) => setNewRu(e.target.value)} onKeyDown={onEnter} maxLength={CUSTOM_MAX_LEN} placeholder="Adı (RU), məs. Сауна" aria-label="Yeni imkanın adı (RU)" className={inputCls} />
          <button type="button" onClick={add} disabled={!canAdd} className="rounded-lg bg-pine-700 px-4 py-2 text-sm font-semibold text-white hover:bg-pine-900 disabled:cursor-not-allowed disabled:opacity-40">
            + Əlavə et
          </button>
        </div>
        {duplicate && newAz.trim() && <p className="mt-1 text-xs text-red-700">Bu imkan artıq əlavə olunub.</p>}
      </div>
    </div>
  )
}
