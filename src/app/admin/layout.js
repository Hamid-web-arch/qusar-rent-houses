import { Inter } from 'next/font/google'
import { themeColors, themeInitScript } from '@/lib/theme'
import '../globals.css'

const inter = Inter({ subsets: ['latin', 'latin-ext', 'cyrillic'], variable: '--font-inter', display: 'swap' })

export const metadata = {
  title: { default: 'Admin panel', template: '%s · Admin · A-frame Qusar' },
  robots: { index: false, follow: false },
}

export const viewport = { themeColor: themeColors }

export default function AdminRootLayout({ children }) {
  return (
    // suppressHydrationWarning: "dark" sinifini brauzerdə skript əlavə edir, server bunu bilmir
    <html lang="az" className={inter.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-pine-50/60">{children}</body>
    </html>
  )
}
