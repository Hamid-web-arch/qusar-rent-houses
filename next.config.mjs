const isDev = process.env.NODE_ENV !== 'production'

// Brauzerə hansı mənbələrdən nə yükləməyə icazə verildiyini deyir (XSS və başqa saytların
// kodunu yeritməyə qarşı). Saytın statik səhifələri qorunsun deyə nonce əvəzinə 'unsafe-inline'
// istifadə olunur: Next.js-in öz kiçik skriptləri üçün lazımdır, kənar skriptlər isə yenə bloklanır.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.supabase.co https://i.ytimg.com https://maps.gstatic.com https://*.googleapis.com",
  "font-src 'self' data:",
  `connect-src 'self' https://*.supabase.co wss://*.supabase.co${isDev ? ' ws:' : ''}`,
  'frame-src https://maps.google.com https://www.google.com https://www.youtube-nocookie.com',
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ['upgrade-insecure-requests']),
].join('; ')

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  // Saytı başqa saytın içində (iframe) açmaq olmasın — "clickjacking" qoruması
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  // Kamera/mikrofon heç vaxt; yer (GPS) yalnız öz saytımızda (admin "Olduğum yer" düyməsi)
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), payment=(), usb=(), geolocation=(self)' },
  // Yalnız HTTPS (2 il). Lokal (http://localhost) üçün göndərilmir.
  ...(isDev ? [] : [{ key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' }]),
]

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  images: {
    // Supabase Storage-dan gələn ev şəkilləri
    remotePatterns: [{ protocol: 'https', hostname: '*.supabase.co' }],
    formats: ['image/avif', 'image/webp'],
  },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      // Admin səhifələri brauzer və proxy yaddaşında saxlanmasın
      { source: '/admin/:path*', headers: [{ key: 'Cache-Control', value: 'no-store' }, { key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
      { source: '/admin', headers: [{ key: 'Cache-Control', value: 'no-store' }, { key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
    ]
  },
}

export default nextConfig
