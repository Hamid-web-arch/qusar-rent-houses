import { BedDouble, CircleHelp, Download, FileSpreadsheet, FileText, Inbox, LogIn, Percent, Wallet } from 'lucide-react'
import { requireAdmin } from '@/lib/admin/auth'
import { STATUS_AZ, buildReport, fmtDate, money, pct, resolvePeriod } from '@/lib/admin/report'
import ReportFilters from '@/components/admin/ReportFilters'
import PrintButton from '@/components/admin/PrintButton'
import { PageHeader } from '@/components/admin/ui'

export const metadata = { title: 'Hesabat' }

function Stat({ Icon, label, value, hint, tone = 'pine' }) {
  const tones = { pine: 'bg-pine-50 text-pine-700', wood: 'bg-wood-100 text-wood-600' }
  return (
    <div className="rounded-card bg-surface p-4 shadow-sm ring-1 ring-pine-100 print:shadow-none">
      <div className="flex items-center gap-2">
        <span className={`grid h-8 w-8 place-items-center rounded-lg ${tones[tone]}`}><Icon size={17} aria-hidden="true" /></span>
        <span className="text-xs font-semibold text-muted">{label}</span>
      </div>
      <p className="mt-3 text-2xl font-bold text-pine-900">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-muted">{hint}</p>}
    </div>
  )
}

const Bar = ({ value }) => (
  <span className="block h-1.5 w-full overflow-hidden rounded-full bg-pine-50" aria-hidden="true">
    <span className="block h-full rounded-full bg-pine-500" style={{ width: `${Math.min(100, Math.round(value * 100))}%` }} />
  </span>
)

const th = 'px-3 py-2 text-left text-xs font-semibold text-muted'
const td = 'px-3 py-2'

export default async function ReportPage({ searchParams }) {
  const { supabase } = await requireAdmin()
  const sp = await searchParams
  const p = resolvePeriod(sp)
  let r = null
  let error = ''
  try {
    r = await buildReport(supabase, p)
  } catch (e) {
    error = e.message
  }

  const qs = new URLSearchParams(Object.fromEntries(Object.entries(sp).filter(([k]) => ['period', 'date', 'month', 'from', 'to'].includes(k))))
  const dl = (format) => `/admin/hesabat/yukle?${new URLSearchParams({ ...Object.fromEntries(qs), format })}`
  const t = r?.totals

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader
        title="Hesabat"
        description="Seçdiyiniz dövr üçün dolu gecələr, doluluq faizi, təxmini gəlir və sorğular."
        actions={
          <div className="flex flex-wrap gap-2 print:hidden">
            <a href={dl('xlsx')} className="btn bg-brand px-4 py-2 text-sm text-white hover:bg-brand-dark">
              <FileSpreadsheet size={16} aria-hidden="true" /> Excel
            </a>
            <a href={dl('csv')} className="btn border border-pine-200 bg-surface px-4 py-2 text-sm text-pine-900 hover:bg-pine-50">
              <FileText size={16} aria-hidden="true" /> CSV
            </a>
            <PrintButton className="btn border border-pine-200 bg-surface px-4 py-2 text-sm text-pine-900 hover:bg-pine-50" />
          </div>
        }
      />

      <ReportFilters key={`${p.period}${p.from}${p.to}`} period={p} />

      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-bold text-pine-900">{p.label}</h2>
        {r && <p className="text-sm text-muted">{r.days} gün · {r.houseCount} ev</p>}
      </div>

      {error && <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">Hesabatı yükləmək alınmadı: {error}</p>}

      {r && (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat Icon={Wallet} tone="wood" label="Təxmini gəlir" value={money(t.revenue)} hint={t.nights ? `orta ${money(t.avgNight)} / gecə` : 'dolu gecə yoxdur'} />
            <Stat Icon={BedDouble} label="Dolu gecə" value={t.nights} hint={`${r.houseCount * r.days} mümkün gecədən`} />
            <Stat Icon={Percent} label="Doluluq" value={pct(t.occupancy)} hint="bütün evlər üzrə" />
            <Stat Icon={LogIn} label="Gələn qonaq" value={t.arrivals} hint={`${t.departures} çıxış`} />
          </div>

          <p className="flex items-start gap-2 rounded-lg bg-cream px-4 py-3 text-xs text-muted">
            <CircleHelp size={15} className="mt-px shrink-0" aria-hidden="true" />
            Gəlir “Dolu günlər”dəki tarixlərə və saytdakı qiymətlərə (həftəiçi, həftəsonu, mövsüm) görə hesablanır. Endirim etmisinizsə, real məbləğ fərqli ola bilər.
          </p>

          <section className="rounded-card bg-surface p-4 shadow-sm ring-1 ring-pine-100 sm:p-5 print:break-inside-avoid print:shadow-none">
            <h3 className="mb-3 font-bold text-pine-900">Evlər üzrə</h3>
            {r.houses.length === 0 ? (
              <p className="text-sm text-muted">Hələ ev əlavə edilməyib.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] text-sm">
                  <thead className="border-b border-pine-100"><tr><th className={th}>Ev</th><th className={th}>Rezerv</th><th className={th}>Dolu gecə</th><th className={`${th} w-40`}>Doluluq</th><th className={`${th} text-right`}>Təxmini gəlir</th></tr></thead>
                  <tbody className="divide-y divide-pine-50">
                    {r.houses.map((h) => (
                      <tr key={h.id}>
                        <td className={`${td} font-semibold text-pine-900`}>{h.name}</td>
                        <td className={td}>{h.stays}</td>
                        <td className={td}>{h.nights} / {r.days}</td>
                        <td className={td}><span className="flex items-center gap-2"><Bar value={h.occupancy} /><span className="w-10 text-right text-xs">{pct(h.occupancy)}</span></span></td>
                        <td className={`${td} text-right font-semibold`}>{money(h.revenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {r.days > 1 && (
            <section className="rounded-card bg-surface p-4 shadow-sm ring-1 ring-pine-100 sm:p-5 print:shadow-none">
              <h3 className="mb-3 font-bold text-pine-900">{p.groupBy === 'month' ? 'Aylar üzrə' : 'Günlər üzrə'}</h3>
              <div className="max-h-[480px] overflow-auto print:max-h-none">
                <table className="w-full min-w-[520px] text-sm">
                  <thead className="sticky top-0 border-b border-pine-100 bg-surface"><tr><th className={th}>{p.groupBy === 'month' ? 'Ay' : 'Tarix'}</th><th className={th}>Dolu gecə</th><th className={`${th} w-40`}>Doluluq</th><th className={th} title="Həmin gün gələn / çıxıb gedən qonaq sayı">Gələn / gedən</th><th className={`${th} text-right`}>Təxmini gəlir</th></tr></thead>
                  <tbody className="divide-y divide-pine-50">
                    {r.buckets.map((b) => (
                      <tr key={b.key} className={b.nights === 0 ? 'text-muted' : ''}>
                        <td className={td}>{b.label}</td>
                        <td className={td}>{b.nights}</td>
                        <td className={td}><span className="flex items-center gap-2"><Bar value={b.occupancy} /><span className="w-10 text-right text-xs">{pct(b.occupancy)}</span></span></td>
                        <td className={td}>{b.arrivals} / {b.departures}</td>
                        <td className={`${td} text-right`}>{b.revenue ? money(b.revenue) : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          <section className="rounded-card bg-surface p-4 shadow-sm ring-1 ring-pine-100 sm:p-5 print:shadow-none">
            <h3 className="mb-3 font-bold text-pine-900">Rezervlər ({r.stays.length})</h3>
            {r.stays.length === 0 ? (
              <p className="text-sm text-muted">Bu dövrdə dolu gün yoxdur.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-sm">
                  <thead className="border-b border-pine-100"><tr><th className={th}>Ev</th><th className={th}>Qonaq</th><th className={th}>Tarix</th><th className={th}>Gecə</th><th className={th}>Mənbə</th><th className={`${th} text-right`}>Məbləğ</th></tr></thead>
                  <tbody className="divide-y divide-pine-50">
                    {r.stays.map((s, i) => (
                      <tr key={i}>
                        <td className={td}>{s.house}</td>
                        <td className={td}><span className="font-semibold text-pine-900">{s.guest}</span>{s.phone && <span className="block text-xs text-muted">{s.phone}</span>}</td>
                        <td className={`${td} whitespace-nowrap`}>{fmtDate(s.checkIn)} → {fmtDate(s.checkOut)}</td>
                        <td className={td}>{s.nightsIn !== s.nights ? `${s.nightsIn} / ${s.nights}` : s.nights}</td>
                        <td className={td}><span className={`rounded px-1.5 py-0.5 text-xs ${s.source === 'Sayt' ? 'bg-pine-50 text-pine-700' : 'bg-wood-100 text-wood-600'}`}>{s.source}</span></td>
                        <td className={`${td} text-right font-semibold`}>{money(s.amountIn)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {r.stays.some((s) => s.nightsIn !== s.nights) && <p className="mt-2 text-xs text-muted">“2 / 5” — rezervin 5 gecəsindən 2-si bu dövrə düşür; məbləğ yalnız bu dövrdəki gecələr üçündür.</p>}
              </div>
            )}
          </section>

          <section className="rounded-card bg-surface p-4 shadow-sm ring-1 ring-pine-100 sm:p-5 print:shadow-none">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Inbox size={18} className="text-pine-700" aria-hidden="true" />
              <h3 className="font-bold text-pine-900">Saytdan gələn sorğular ({t.inquiries})</h3>
              <span className="text-xs text-muted">təsdiq: {t.inqConfirmed} · yeni: {t.inqNew} · ləğv: {t.inqCancelled}</span>
            </div>
            {r.inquiries.length === 0 ? (
              <p className="text-sm text-muted">Bu dövrdə sorğu gəlməyib.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] text-sm">
                  <thead className="border-b border-pine-100"><tr><th className={th}>Göndərilib</th><th className={th}>Ad</th><th className={th}>Ev</th><th className={th}>Tarix</th><th className={th}>Status</th></tr></thead>
                  <tbody className="divide-y divide-pine-50">
                    {r.inquiries.map((i, k) => (
                      <tr key={k}>
                        <td className={td}>{fmtDate(i.created)}</td>
                        <td className={td}>{i.name}<span className="block text-xs text-muted">{i.phone}</span></td>
                        <td className={td}>{i.house}</td>
                        <td className={`${td} whitespace-nowrap`}>{fmtDate(i.checkIn)} → {fmtDate(i.checkOut)}</td>
                        <td className={td}>{STATUS_AZ[i.status]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <p className="flex items-center gap-2 text-xs text-muted print:hidden">
            <Download size={14} aria-hidden="true" />
            Excel faylında hər cədvəl ayrı vərəqdədir. PDF üçün “PDF / Çap” düyməsini basın və çap pəncərəsində “PDF kimi saxla” seçin.
          </p>
        </>
      )}
    </div>
  )
}
