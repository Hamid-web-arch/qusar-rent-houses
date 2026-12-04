import { CircleHelp } from 'lucide-react'
// Admin paneldə təkrarlanan kiçik UI parçaları
export const inputCls =
  'w-full rounded-lg border border-pine-100 bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-wood-500 focus:ring-2 focus:ring-wood-500/20'

export function Field({ label, hint, help, required, children, className = '' }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 flex items-center gap-1 text-xs font-semibold text-pine-700">
        {label}
        {required && <span className="text-wood-600" title="Mütləq doldurulmalıdır">*</span>}
        {help && <Help text={help} />}
      </span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  )
}

// Kiçik "?" işarəsi: üstünə gələndə / toxunanda izah göstərir
export function Help({ text }) {
  return (
    <span className="group relative inline-flex" tabIndex={0} aria-label={text}>
      <CircleHelp size={14} className="text-muted group-hover:text-wood-600 group-focus:text-wood-600" aria-hidden="true" />
      <span role="tooltip" className="pointer-events-none absolute bottom-full left-1/2 z-40 mb-2 hidden w-60 -translate-x-1/2 rounded-lg bg-forest px-3 py-2 text-xs font-normal leading-relaxed text-white shadow-lg group-hover:block group-focus:block">
        {text}
      </span>
    </span>
  )
}

// Bölmə kartı: ikon + başlıq + qısa izah
export function Card({ title, icon: Icon, description, actions, children, className = '', id }) {
  return (
    <section id={id} className={`scroll-mt-24 rounded-card bg-surface p-5 shadow-sm ring-1 ring-pine-100 sm:p-6 ${className}`}>
      {(title || actions) && (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            {Icon && (
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-pine-50 text-pine-700">
                <Icon size={18} aria-hidden="true" />
              </span>
            )}
            <div>
              {title && <h2 className="text-lg font-bold leading-tight text-pine-900">{title}</h2>}
              {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
            </div>
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  )
}

// Səhifə başlığı
export function PageHeader({ title, description, actions, back }) {
  return (
    <div>
      {back}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-pine-900">{title}</h1>
          {description && <p className="mt-1 max-w-2xl text-sm text-muted">{description}</p>}
        </div>
        {actions}
      </div>
    </div>
  )
}

export function Notice({ state }) {
  if (!state) return null
  if (state.error) return <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>
  if (state.ok && typeof state.ok === 'string') return <p role="status" className="rounded-lg bg-pine-50 px-3 py-2 text-sm text-pine-700">{state.ok}</p>
  return null
}

// "2026-12-05" → "05.12.2026"
export function fmtDate(iso) {
  if (!iso) return ''
  const [y, m, d] = iso.slice(0, 10).split('-')
  return `${d}.${m}.${y}`
}
