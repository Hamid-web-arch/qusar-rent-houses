// Tünd / açıq rejim.
// Seçim brauzerdə (localStorage "theme": "dark" | "light") saxlanılır.
// Seçim yoxdursa, telefonun/kompüterin öz ayarı (prefers-color-scheme) götürülür.

export const THEME_KEY = 'theme'

// <head>-də, səhifə çəkilməzdən əvvəl işləyir: ağ "parıltı" olmasın deyə
export const themeInitScript = `(function(){try{var t=localStorage.getItem('${THEME_KEY}');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.classList.toggle('dark',d)}catch(e){}})()`

// Açıq və tünd rejimdə brauzerin üst zolağının rəngi (telefonda görünür)
export const themeColors = [
  { media: '(prefers-color-scheme: light)', color: '#f8f4ee' },
  { media: '(prefers-color-scheme: dark)', color: '#0e1511' },
]
