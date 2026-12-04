import 'server-only'
import { addDays, nightsBetween, parseISODate, todayISO } from '@/lib/dates'
import { nightPrice } from '@/lib/pricing'

// Hesabat: seçilmiş dövr üçün dolu gecələr, doluluq, təxmini gəlir, sorğular.
// Gəlir saytdakı qiymətlərlə hesablanır (həftəiçi / həftəsonu / mövsüm), real ödəniş deyil.

export const MONTHS_AZ = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'İyun', 'İyul', 'Avqust', 'Sentyabr', 'Oktyabr', 'Noyabr', 'Dekabr']
const MAX_DAYS = 366 * 3

export const fmtDate = (iso) => (iso ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : '')
const monthLabel = (ym) => `${MONTHS_AZ[Number(ym.slice(5, 7)) - 1]} ${ym.slice(0, 4)}`
const lastDayOfMonth = (ym) => addDays(`${addDays(`${ym}-28`, 4).slice(0, 7)}-01`, -1)

// URL parametrlərindən dövrü müəyyən edir. Səhv/boş dəyərlərdə ağlabatan defolt.
// period=day&date=YYYY-MM-DD | period=month&month=YYYY-MM | period=range&from=...&to=... (to daxil)
export function resolvePeriod(sp = {}) {
  const today = todayISO()
  const period = ['day', 'month', 'range'].includes(sp.period) ? sp.period : 'month'

  if (period === 'day') {
    const date = parseISODate(sp.date) ? sp.date : today
    return { period, from: date, to: date, label: `${fmtDate(date)} (gündəlik)`, groupBy: 'day' }
  }
  if (period === 'month') {
    const month = /^\d{4}-\d{2}$/.test(sp.month || '') && parseISODate(`${sp.month}-01`) ? sp.month : today.slice(0, 7)
    return { period, month, from: `${month}-01`, to: lastDayOfMonth(month), label: monthLabel(month), groupBy: 'day' }
  }
  let from = parseISODate(sp.from) ? sp.from : addDays(today, -29)
  let to = parseISODate(sp.to) ? sp.to : today
  if (to < from) [from, to] = [to, from]
  if (nightsBetween(from, to) > MAX_DAYS) to = addDays(from, MAX_DAYS)
  const days = nightsBetween(from, to) + 1
  return { period, from, to, label: `${fmtDate(from)} – ${fmtDate(to)}`, groupBy: days > 62 ? 'month' : 'day' }
}

export async function buildReport(supabase, p) {
  const end = addDays(p.to, 1) // dövrün bitməsindən sonrakı gün (son gecə daxil)
  const [housesRes, blockedRes, bookingsRes] = await Promise.all([
    supabase.from('houses').select('id, name_az, price_weekday, price_weekend, seasonal:seasonal_prices(name, start_date, end_date, price)').order('sort_order'),
    supabase
      .from('blocked_dates')
      .select('id, house_id, start_date, end_date, note, booking:bookings(name, phone, guests)')
      .lt('start_date', end)
      .gt('end_date', p.from)
      .order('start_date'),
    supabase
      .from('bookings')
      .select('id, name, phone, check_in, check_out, guests, status, created_at, house:houses(name_az)')
      .gte('created_at', `${p.from}T00:00:00`)
      .lt('created_at', `${end}T00:00:00`)
      .order('created_at'),
  ])
  const error = housesRes.error || blockedRes.error || bookingsRes.error
  if (error) throw new Error(error.message)

  const houses = housesRes.data.map((h) => ({
    id: h.id,
    name: h.name_az,
    pricing: {
      priceWeekday: Number(h.price_weekday),
      priceWeekend: h.price_weekend == null ? null : Number(h.price_weekend),
      seasonal: (h.seasonal || []).map((s) => ({ name: s.name, start: s.start_date, end: s.end_date, price: Number(s.price) })),
    },
  }))
  const byId = new Map(houses.map((h) => [h.id, h]))
  const days = nightsBetween(p.from, p.to) + 1

  // Qruplar: gün və ya ay
  const bucketKey = (iso) => (p.groupBy === 'month' ? iso.slice(0, 7) : iso)
  const buckets = new Map()
  for (let i = 0; i < days; i++) {
    const iso = addDays(p.from, i)
    const k = bucketKey(iso)
    if (!buckets.has(k)) buckets.set(k, { key: k, label: p.groupBy === 'month' ? monthLabel(k) : fmtDate(k), days: 0, nights: 0, revenue: 0, arrivals: 0, departures: 0 })
    buckets.get(k).days++
  }

  const perHouse = new Map(houses.map((h) => [h.id, { id: h.id, name: h.name, nights: 0, revenue: 0, stays: 0 }]))
  const stays = []

  for (const b of blockedRes.data) {
    const house = byId.get(b.house_id)
    if (!house) continue
    const h = perHouse.get(house.id)
    let nightsIn = 0
    let amountIn = 0
    const first = b.start_date > p.from ? b.start_date : p.from
    const last = b.end_date < end ? b.end_date : end // bu gün daxil deyil
    for (let iso = first; iso < last; iso = addDays(iso, 1)) {
      const price = Number(nightPrice(house.pricing, iso).price) || 0
      nightsIn++
      amountIn += price
      const bk = buckets.get(bucketKey(iso))
      bk.nights++
      bk.revenue += price
    }
    if (b.start_date >= p.from && b.start_date <= p.to) buckets.get(bucketKey(b.start_date)).arrivals++
    if (b.end_date >= p.from && b.end_date <= p.to) buckets.get(bucketKey(b.end_date)).departures++
    h.nights += nightsIn
    h.revenue += amountIn
    if (nightsIn > 0) h.stays++
    stays.push({
      house: house.name,
      guest: b.booking?.name || b.note || '—',
      phone: b.booking?.phone || '',
      guests: b.booking?.guests ?? null,
      source: b.booking ? 'Sayt' : 'Əl ilə',
      checkIn: b.start_date,
      checkOut: b.end_date,
      nights: nightsBetween(b.start_date, b.end_date),
      nightsIn,
      amountIn,
    })
  }

  const capacity = houses.length * days
  const housesOut = [...perHouse.values()].map((h) => ({ ...h, occupancy: days ? h.nights / days : 0 }))
  const bucketsOut = [...buckets.values()].map((b) => ({ ...b, occupancy: houses.length ? b.nights / (houses.length * b.days) : 0 }))

  const inquiries = bookingsRes.data.map((b) => ({
    created: b.created_at.slice(0, 10),
    name: b.name,
    phone: b.phone,
    house: b.house?.name_az || '—',
    checkIn: b.check_in,
    checkOut: b.check_out,
    guests: b.guests,
    status: b.status,
  }))
  const count = (s) => inquiries.filter((i) => i.status === s).length

  const nights = housesOut.reduce((s, h) => s + h.nights, 0)
  const revenue = housesOut.reduce((s, h) => s + h.revenue, 0)
  return {
    period: p,
    days,
    houseCount: houses.length,
    totals: {
      revenue,
      nights,
      occupancy: capacity ? nights / capacity : 0,
      avgNight: nights ? revenue / nights : 0,
      arrivals: bucketsOut.reduce((s, b) => s + b.arrivals, 0),
      departures: bucketsOut.reduce((s, b) => s + b.departures, 0),
      inquiries: inquiries.length,
      inqNew: count('new'),
      inqConfirmed: count('confirmed'),
      inqCancelled: count('cancelled'),
    },
    houses: housesOut,
    buckets: bucketsOut,
    stays,
    inquiries,
  }
}

export const STATUS_AZ = { new: 'Yeni', confirmed: 'Təsdiqlənib', cancelled: 'Ləğv edilib' }
export const pct = (x) => `${Math.round(x * 100)}%`
export const money = (x) => `${Math.round(x).toLocaleString('az-AZ').replace(/ /g, ' ')} ₼`

// Fayllar (Excel/CSV) üçün cədvəllər: [{ name, columns, rows }]
export function reportTables(r) {
  const t = r.totals
  return [
    {
      name: 'Xülasə',
      columns: ['Göstərici', 'Dəyər'],
      rows: [
        ['Dövr', r.period.label],
        ['Gün sayı', r.days],
        ['Ev sayı', r.houseCount],
        ['Təxmini gəlir, ₼', Math.round(t.revenue)],
        ['Dolu gecə', t.nights],
        ['Doluluq, %', Math.round(t.occupancy * 100)],
        ['Orta gecəlik qiymət, ₼', Math.round(t.avgNight)],
        ['Giriş (gələn qonaq)', t.arrivals],
        ['Çıxış', t.departures],
        ['Saytdan sorğu', t.inquiries],
        ['  o cümlədən təsdiqlənib', t.inqConfirmed],
        ['  o cümlədən yeni (cavabsız)', t.inqNew],
        ['  o cümlədən ləğv edilib', t.inqCancelled],
        ['Qeyd', 'Gəlir saytdakı qiymətlərlə (həftəiçi/həftəsonu/mövsüm) hesablanıb.'],
      ],
    },
    {
      name: 'Evlər',
      columns: ['Ev', 'Rezerv sayı', 'Dolu gecə', 'Doluluq, %', 'Təxmini gəlir, ₼'],
      rows: r.houses.map((h) => [h.name, h.stays, h.nights, Math.round(h.occupancy * 100), Math.round(h.revenue)]),
    },
    {
      name: r.period.groupBy === 'month' ? 'Aylar' : 'Günlər',
      columns: [r.period.groupBy === 'month' ? 'Ay' : 'Tarix', 'Dolu gecə', 'Doluluq, %', 'Giriş', 'Çıxış', 'Təxmini gəlir, ₼'],
      rows: r.buckets.map((b) => [b.label, b.nights, Math.round(b.occupancy * 100), b.arrivals, b.departures, Math.round(b.revenue)]),
    },
    {
      name: 'Rezervlər',
      columns: ['Ev', 'Qonaq', 'Telefon', 'Nəfər', 'Mənbə', 'Giriş', 'Çıxış', 'Gecə (cəmi)', 'Gecə (dövrdə)', 'Təxmini məbləğ (dövrdə), ₼'],
      rows: r.stays.map((s) => [s.house, s.guest, s.phone, s.guests ?? '', s.source, fmtDate(s.checkIn), fmtDate(s.checkOut), s.nights, s.nightsIn, Math.round(s.amountIn)]),
    },
    {
      name: 'Sorğular',
      columns: ['Göndərilib', 'Ad', 'Telefon', 'Ev', 'Giriş', 'Çıxış', 'Nəfər', 'Status'],
      rows: r.inquiries.map((i) => [fmtDate(i.created), i.name, i.phone, i.house, fmtDate(i.checkIn), fmtDate(i.checkOut), i.guests, STATUS_AZ[i.status] || i.status]),
    },
  ]
}
