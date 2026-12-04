// Google Maps linkindən və ya "41.4275, 48.4302" kimi mətndən koordinatı çıxarır.
// Brauzerdə də, serverdə də işləyir.

const valid = (lat, lng) => Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 && !(lat === 0 && lng === 0)
const pair = (a, b) => {
  const lat = Number(a)
  const lng = Number(b)
  return valid(lat, lng) ? { lat: Math.round(lat * 1e6) / 1e6, lng: Math.round(lng * 1e6) / 1e6 } : null
}

export function parseCoords(text) {
  if (!text) return null
  let s = String(text).trim()
  try { s = decodeURIComponent(s) } catch {}
  const patterns = [
    /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/, // yerin özü (place) — ən dəqiqi
    /[?&](?:q|query|ll|center|destination|daddr)=(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/,
    /@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/, // xəritənin mərkəzi
    /^\s*\(?\s*(-?\d+(?:[.]\d+)?)\s*[,;\s]\s*(-?\d+(?:[.]\d+)?)\s*\)?\s*$/, // sadə "41.4, 48.4"
  ]
  for (const re of patterns) {
    const m = s.match(re)
    if (m) {
      const c = pair(m[1], m[2])
      if (c) return c
    }
  }
  return null
}

// Qısa link (maps.app.goo.gl/...) — koordinat yoxdur, serverdə açmaq lazımdır
export const isShortMapsLink = (text) => /^https?:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps|g\.co\/kgs)\//i.test(String(text).trim())
