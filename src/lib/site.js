// Saytın ümumi ayarları. 3-cü mərhələdə bunlar admin paneldəki
// "Ayarlar" bölməsindən (settings cədvəli) idarə olunacaq.
export const site = {
  name: 'A-frame Qusar',
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'https://aframequsar.az').replace(/\/$/, ''),
  phone: '+994 77 625 96 63',
  whatsapp: '994776259663', // yalnız rəqəmlər, + olmadan
  // TODO: real Instagram linki
  instagram: 'https://instagram.com/',
  address: { az: 'Qusar rayonu, Azərbaycan', ru: 'Кусарский район, Азербайджан' },
  geo: { lat: 41.4275, lng: 48.4302 },
}

export function whatsappLink(text) {
  const base = `https://wa.me/${site.whatsapp}`
  return text ? `${base}?text=${encodeURIComponent(text)}` : base
}
