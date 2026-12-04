import { requireAdmin } from '@/lib/admin/auth'
import { buildReport, reportTables, resolvePeriod } from '@/lib/admin/report'
import { toCSV, toXLSX } from '@/lib/admin/export'

// Hesabatı fayl kimi yükləmək: /admin/hesabat/yukle?format=xlsx|csv&period=...
export async function GET(request) {
  const { supabase } = await requireAdmin()
  const sp = Object.fromEntries(request.nextUrl.searchParams)
  const p = resolvePeriod(sp)
  const report = await buildReport(supabase, p)
  const tables = reportTables(report)
  const base = `hesabat_${p.from}${p.to !== p.from ? `_${p.to}` : ''}`

  if (sp.format === 'csv') {
    return new Response(toCSV(tables), {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${base}.csv"`,
        'Cache-Control': 'no-store',
      },
    })
  }
  return new Response(toXLSX(tables), {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="${base}.xlsx"`,
      'Cache-Control': 'no-store',
    },
  })
}
