// Dates and durations for the resume, computed from the project periods so they never go stale.
// A period reads "2020.07 ~ 2021.12" or "2026.03 ~ Present"; months are counted inclusively.
const MONTHS_IN_YEAR = 12

export const monthIndex = (date) => date.getFullYear() * MONTHS_IN_YEAR + date.getMonth()

// "2020.07" as a month index. Anything else ("Present") means now.
function parsePoint(text, now) {
  const match = /^(\d{4})\.(\d{1,2})$/.exec(String(text ?? '').trim())
  return match ? Number(match[1]) * MONTHS_IN_YEAR + Number(match[2]) - 1 : monthIndex(now)
}

export function parsePeriod(period, now = new Date()) {
  const [from, to = from] = String(period ?? '').split('~')
  const start = parsePoint(from, now)
  return { start, end: Math.max(start, parsePoint(to, now)) }
}

export const spanMonths = (period, now = new Date()) => {
  const { start, end } = parsePeriod(period, now)
  return end - start + 1
}

const SPAN_TEXT = {
  ko: { year: (count) => `${count}년`, month: (count) => `${count}개월`, yearsPlus: (count) => `${count}년 이상` },
  en: { year: (count) => `${count}y`, month: (count) => `${count}m`, yearsPlus: (count) => `${count}+ years` },
}
const spanText = (lang) => SPAN_TEXT[lang] ?? SPAN_TEXT.en

// "5y 7m" / "5년 7개월".
export function formatSpan(months, lang) {
  const text = spanText(lang)
  const years = Math.floor(months / MONTHS_IN_YEAR)
  const rest = months % MONTHS_IN_YEAR
  return [years > 0 && text.year(years), (rest > 0 || years === 0) && text.month(rest)].filter(Boolean).join(' ')
}

export const formatYears = (years, lang) => spanText(lang).yearsPlus(years)

// Months from the first job to now.
export function careerMonths(experience, now = new Date()) {
  const starts = experience.map((job) => parsePeriod(job.period, now).start)
  return starts.length ? monthIndex(now) - Math.min(...starts) + 1 : 0
}

export const careerYears = (experience, now = new Date()) => Math.floor(careerMonths(experience, now) / MONTHS_IN_YEAR)

export const newestFirst = (projects, now = new Date()) => [...projects].sort((a, b) => parsePeriod(b.period, now).start - parsePeriod(a.period, now).start)
