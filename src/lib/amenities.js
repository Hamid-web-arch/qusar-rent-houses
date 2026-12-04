// Evlərin imkanları. Adları lüğətlərdə (dictionaries/*.json → "amenities") yazılıb.
// Yeni imkan əlavə etmək üçün: buraya açar + hər iki lüğətə tərcümə.
export const AMENITIES = [
  'fireplace',
  'jacuzzi',
  'bbq',
  'wifi',
  'parking',
  'kitchen',
  'terrace',
  'heating',
  'tv',
  'mountainView',
]

// Admin əl ilə yazdığı imkanlar eyni siyahıda "Sauna|Сауна" kimi saxlanılır (RU hissəsi istəyə bağlıdır)
export const CUSTOM_SEP = '|'
export const CUSTOM_MAX_LEN = 60
export const CUSTOM_MAX_COUNT = 30

export const isCustomAmenity = (a) => !AMENITIES.includes(a)

export function splitCustom(a) {
  const [az, ru = ''] = a.split(CUSTOM_SEP)
  return { az: az.trim(), ru: ru.trim() }
}

export function joinCustom(az, ru) {
  const clean = (s) => s.replaceAll(CUSTOM_SEP, ' ').replace(/\s+/g, ' ').trim()
  const a = clean(az)
  const r = clean(ru)
  return r ? `${a}${CUSTOM_SEP}${r}` : a
}

// Saytda göstəriləcək ad: hazır imkan → lüğətdən, əl ilə yazılan → dilə uyğun hissə (RU yoxdursa AZ)
export function amenityLabel(a, lang, dictAmenities) {
  if (!isCustomAmenity(a)) return dictAmenities[a] || a
  const { az, ru } = splitCustom(a)
  return lang === 'ru' && ru ? ru : az
}
