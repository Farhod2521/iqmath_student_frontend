import { useTranslation } from 'react-i18next'
import { AlertTriangle, CircleCheck, Hourglass, Lock } from 'lucide-react'

// O'quvchi profili sahifasi uchun umumiy UI bo'laklari va yordamchi funksiyalar

export const Card = ({ className = '', children }) => (
  <div
    className={`relative min-w-0 rounded-2xl border border-[#EEF1F6] bg-white shadow-[0_4px_20px_rgba(25,28,29,0.04)] ${className}`}
  >
    {children}
  </div>
)

export const CardTitle = ({ icon, iconClass = 'text-[#2F6BFF]', title, sub, right }) => (
  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
    <div className="flex min-w-0 items-center gap-2.5">
      <span className={`shrink-0 ${iconClass}`}>{icon}</span>
      <h3 className="truncate text-base font-extrabold text-[#191C1D] sm:text-lg">
        {title}
        {sub ? <span className="ml-1.5 text-xs font-medium text-[#7B8794]">{sub}</span> : null}
      </h3>
    </div>
    {right}
  </div>
)

export const EmptyText = ({ children }) => (
  <p className="py-6 text-center text-sm text-[#8A94A6]">{children}</p>
)

// Kichik chiziqli grafik (KPI kartalari uchun)
export const Sparkline = ({ values = [], color = '#2F6BFF', width = 64, height = 26 }) => {
  const points = values.length > 1 ? values : [0, 0]
  const max = Math.max(...points, 1)
  const min = Math.min(...points, 0)
  const range = max - min || 1
  const step = width / (points.length - 1)
  const path = points
    .map((value, index) => `${index === 0 ? 'M' : 'L'}${(index * step).toFixed(1)},${(height - 2 - ((value - min) / range) * (height - 4)).toFixed(1)}`)
    .join(' ')

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="shrink-0 overflow-visible">
      <path d={path} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export const STATUS_STYLES = {
  mastered: { className: 'bg-[#E7F8EF] text-[#0D9F6E]', key: 'statusMastered', color: '#0D9F6E' },
  working: { className: 'bg-[#FFF3DD] text-[#E58A00]', key: 'statusWorking', color: '#F08A1C' },
  struggling: { className: 'bg-[#FDECEC] text-[#DC2626]', key: 'statusStruggling', color: '#DC2626' },
  not_started: { className: 'bg-[#F1F3F7] text-[#7B8794]', key: 'statusNotStarted', color: '#9AA4B2' }
}

export const scoreColor = (score) => {
  if (score === null || score === undefined) return '#9AA4B2'
  if (score >= 80) return '#0D9F6E'
  if (score >= 50) return '#F08A1C'
  return '#DC2626'
}

export const percentBadgeClass = (score) => {
  if (score >= 80) return 'bg-[#E7F8EF] text-[#0D9F6E]'
  if (score >= 50) return 'bg-[#FFF3DD] text-[#E58A00]'
  return 'bg-[#FDECEC] text-[#DC2626]'
}

export const formatDuration = (t, seconds) => {
  const total = Math.max(0, Math.round((seconds || 0) / 60))
  const h = Math.floor(total / 60)
  const m = total % 60
  return h ? t('studentProfile.hoursMinutes', { h, m }) : t('studentProfile.minutesShort', { m })
}

export const timeAgo = (t, iso) => {
  if (!iso) return ''
  const diff = (Date.now() - new Date(iso).getTime()) / 1000
  if (diff < 60) return t('studentProfile.justNow')
  if (diff < 3600) return t('studentProfile.minutesAgo', { count: Math.floor(diff / 60) })
  if (diff < 86400) return t('studentProfile.hoursAgo', { count: Math.floor(diff / 3600) })
  if (diff < 172800) return t('studentProfile.yesterday')
  return t('studentProfile.daysAgo', { count: Math.floor(diff / 86400) })
}

// "2026-12-13" -> "13-dek"
export const shortDate = (t, iso) => {
  if (!iso) return ''
  const [, month, day] = iso.split('-').map(Number)
  return `${day}-${t(`studentProfile.ms${month - 1}`)}`
}

const STATUS_ICONS = {
  mastered: <CircleCheck size={13} />,
  working: <Hourglass size={13} />,
  struggling: <AlertTriangle size={13} />,
  not_started: <Lock size={12} />
}

export const StatusBadge = ({ status }) => {
  const { t } = useTranslation()
  const style = STATUS_STYLES[status] || STATUS_STYLES.not_started
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-semibold ${style.className}`}>
      {STATUS_ICONS[status]}
      {t(`studentProfile.${style.key}`)}
    </span>
  )
}

