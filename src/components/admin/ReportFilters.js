'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { CalendarDays, CalendarRange, Sun } from 'lucide-react'
import { addDays, todayISO } from '@/lib/dates'
import { inputCls } from './ui'

const MODES = [
  { key: 'day', label: 'Gündəlik', Icon: Sun },
  { key: 'month', label: 'Aylıq', Icon: CalendarDays },
  { key: 'range', label: 'Seçilmiş aralıq', Icon: CalendarRange },
]

// Dövr seçimi: rejim + tarix(lər) + tez seçim düymələri. Nəticə URL-ə yazılır.
export default function ReportFilters({ period }) {
  const router = useRouter()
  const [mode, setMode] = useState(period.period)
  const [date, setDate] = useState(period.period === 'day' ? period.from : todayISO())
  const [month, setMonth] = useState(period.month || todayISO().slice(0, 7))
  const [from, setFrom] = useState(period.period === 'range' ? period.from : addDays(todayISO(), -29))
  const [to, setTo] = useState(period.period === 'range' ? period.to : todayISO())

  const go = (params) => router.push(`/admin/hesabat?${new URLSearchParams(params)}`)
  const apply = () =>
    go(mode === 'day' ? { period: 'day', date } : mode === 'month' ? { period: 'month', month } : { period: 'range', from, to })

  const today = todayISO()
  const prevMonth = addDays(`${today.slice(0, 7)}-01`, -1).slice(0, 7)
  const quick = [
    { label: 'Bu gün', params: { period: 'day', date: today } },
    { label: 'Dünən', params: { period: 'day', date: addDays(today, -1) } },
    { label: 'Son 7 gün', params: { period: 'range', from: addDays(today, -6), to: today } },
    { label: 'Bu ay', params: { period: 'month', month: today.slice(0, 7) } },
    { label: 'Keçən ay', params: { period: 'month', month: prevMonth } },
    { label: 'Bu il', params: { period: 'range', from: `${today.slice(0, 4)}-01-01`, to: `${today.slice(0, 4)}-12-31` } },
  ]

  return (
    <div className="space-y-4 rounded-card bg-surface p-4 shadow-sm ring-1 ring-pine-100 sm:p-5 print:hidden">
      <div className="flex flex-wrap gap-1 rounded-xl bg-cream p-1">
        {MODES.map(({ key, label, Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => setMode(key)}
            aria-pressed={mode === key}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold ${mode === key ? 'bg-brand text-white' : 'text-pine-700 hover:bg-surface'}`}
          >
            <Icon size={16} aria-hidden="true" /> {label}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => { e.preventDefault(); apply() }}
        className="flex flex-wrap items-end gap-3"
      >
        {mode === 'day' && (
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-pine-700">Gün</span>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required className={inputCls} />
          </label>
        )}
        {mode === 'month' && (
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-pine-700">Ay</span>
            <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} required className={inputCls} />
          </label>
        )}
        {mode === 'range' && (
          <>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-pine-700">Başlanğıc</span>
              <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} required className={inputCls} />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-pine-700">Son gün (daxil)</span>
              <input type="date" value={to} min={from} onChange={(e) => setTo(e.target.value)} required className={inputCls} />
            </label>
          </>
        )}
        <button type="submit" className="btn bg-brand px-5 py-2 text-white hover:bg-brand-dark">Göstər</button>
      </form>

      <div className="flex flex-wrap items-center gap-2 border-t border-pine-100 pt-3">
        <span className="text-xs font-semibold text-muted">Tez seçim:</span>
        {quick.map((q) => (
          <button key={q.label} type="button" onClick={() => go(q.params)} className="rounded-full px-3 py-1 text-xs font-semibold text-pine-700 ring-1 ring-pine-100 hover:bg-pine-50">
            {q.label}
          </button>
        ))}
      </div>
    </div>
  )
}
