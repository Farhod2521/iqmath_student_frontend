import { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { get } from 'lodash'
import { motion } from 'framer-motion'
import {
  Award,
  BarChart3,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  ArrowDown,
  ArrowUp,
  Layers,
  LayoutGrid,
  List,
  Medal,
  Search,
  Sparkles,
  Users
} from 'lucide-react'
import { useGetQuery } from '@/hooks'
import { KEYS } from '@/constants/key'
import { URLS } from '@/constants/url'
import AchievementStudentsDrawer from './AchievementStudentsDrawer'

const MEDAL_IMAGE = '/images/achievement-medal.webp'
const TROPHY_IMAGE = '/images/achievement-trophy.webp'

const CATEGORY_BY_CONDITION = {
  topics_completed: 'learning',
  correct_answers: 'learning',
  subject_mastery: 'learning',
  streak_days: 'activity',
  active_days_30: 'activity',
  diagnostics_taken: 'results',
  diagnostic_score: 'results',
  total_score: 'results',
  total_coins: 'results'
}
const categoryOf = (item) => CATEGORY_BY_CONDITION[item.condition_type] || 'special'

const TYPE_OPTIONS = [
  { value: 'all', label: 'filterAllTypes' },
  { value: 'learning', label: 'typeLearning' },
  { value: 'activity', label: 'typeActivity' },
  { value: 'results', label: 'typeResults' },
  { value: 'special', label: 'typeSpecial' }
]
const TIER_OPTIONS = [
  { value: 'all', label: 'filterAllTiers' },
  { value: 'gold', label: 'tierGold', dot: '#F5A70B' },
  { value: 'silver', label: 'tierSilver', dot: '#94A3B8' },
  { value: 'bronze', label: 'tierBronze', dot: '#C2703D' }
]
const STATUS_OPTIONS = [
  { value: 'all', label: 'filterAllStatus' },
  { value: 'earned', label: 'statusEarned' },
  { value: 'none', label: 'statusNone' },
  { value: 'inactive', label: 'statusInactive' }
]

const PERCENT_CONDITIONS = ['subject_mastery', 'diagnostic_score']

// "24.12.2026 11:37" → vaqt belgisi (saralash uchun)
const parseDate = (value) => {
  if (!value) return 0
  const [date, time = '00:00'] = value.split(' ')
  const [day, month, year] = date.split('.').map(Number)
  const [hour, minute] = time.split(':').map(Number)
  return new Date(year, month - 1, day, hour, minute).getTime()
}

const formatNumber = (value) => (value || 0).toLocaleString('ru-RU')

// ---------- Sarlavha ----------

const Hero = ({ t }) => (
  <div className="relative overflow-hidden rounded-[28px] border border-[#E3EAFB] bg-gradient-to-r from-white via-[#F4F7FF] to-[#E8EEFF] px-5 py-6 sm:px-7">
    {/* fon to'lqinlari */}
    <svg
      className="pointer-events-none absolute bottom-0 right-0 h-full w-[60%] text-[#DCE5FF]"
      viewBox="0 0 600 200"
      preserveAspectRatio="none"
      aria-hidden
    >
      <path d="M0 200 C 120 110, 220 120, 320 150 S 520 90, 600 120 L600 200 Z" fill="currentColor" opacity="0.55" />
      <path d="M120 200 C 220 140, 330 150, 420 170 S 560 140, 600 160 L600 200 Z" fill="currentColor" opacity="0.8" />
    </svg>
    <span className="pointer-events-none absolute -left-10 -top-16 h-48 w-48 rounded-full bg-[#2F6BFF]/10 blur-2xl" />

    <div className="relative flex items-center gap-4 sm:gap-5">
      <motion.img
        src={MEDAL_IMAGE}
        alt=""
        initial={{ scale: 0.6, rotate: -12, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={{ type: 'spring', damping: 12, stiffness: 140 }}
        className="h-20 w-auto shrink-0 drop-shadow-[0_10px_18px_rgba(47,107,255,0.35)] sm:h-24"
      />
      <div className="min-w-0">
        <span className="inline-flex rounded-md bg-[#FFF1C7] px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-[#B7791F]">
          {t('mentorAchievements.sectionLabel')}
        </span>
        <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#0B1B3F] sm:text-[34px]">
          {t('mentorAchievements.title')}
        </h1>
        <p className="mt-1 text-sm text-[#5A6A85] sm:text-base">{t('mentorAchievements.subtitle')}</p>
      </div>
    </div>

    <div className="pointer-events-none absolute bottom-0 right-4 hidden h-full items-end md:flex lg:right-10">
      <Sparkles className="absolute left-[-40px] top-8 text-[#F5B70B]" size={22} fill="#FFD25A" />
      <motion.img
        src={TROPHY_IMAGE}
        alt=""
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
        className="relative mb-[-4px] h-[120px] w-auto drop-shadow-[0_14px_20px_rgba(217,142,4,0.3)] lg:h-[136px]"
      />
    </div>
  </div>
)

// ---------- Statistika kartalari ----------

const StatTile = ({ icon, gradient, bg, border, value, label, hint, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.35, delay }}
    className="flex items-center gap-4 rounded-3xl border px-5 py-4 shadow-[0_6px_24px_rgba(25,28,29,0.04)]"
    style={{ background: bg, borderColor: border }}
  >
    <span className={`relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl ${gradient}`}>
      <span className="absolute -right-3 -top-3 h-8 w-8 rounded-full bg-white/40" />
      <span className="absolute -bottom-4 -left-2 h-8 w-8 rounded-full bg-white/25" />
      <span className="relative">{icon}</span>
    </span>
    <div className="min-w-0">
      <p className="text-[28px] font-extrabold leading-none text-[#0B1B3F]">{formatNumber(value)}</p>
      <p className="mt-1 truncate text-sm font-medium text-[#374151]">{label}</p>
      {hint ? <p className="mt-0.5 text-xs text-[#8A94A6]">{hint}</p> : null}
    </div>
  </motion.div>
)

const RateTile = ({ value, total, label }) => {
  const percent = total ? Math.min(100, (value / total) * 100) : 0
  const radius = 40
  const circumference = 2 * Math.PI * radius
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.18 }}
      className="flex items-center gap-4 rounded-3xl border border-[#DCE6FF] bg-gradient-to-br from-[#F1F5FF] to-[#E4ECFF] px-5 py-3 shadow-[0_6px_24px_rgba(25,28,29,0.04)]"
    >
      <span className="relative flex h-[84px] w-[84px] shrink-0 items-center justify-center">
        <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
          <defs>
            <linearGradient id="mentorRateGradient" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#5D8BFF" />
              <stop offset="100%" stopColor="#1F4FE0" />
            </linearGradient>
          </defs>
          <circle cx="50" cy="50" r={radius} fill="none" stroke="#FFFFFF" strokeWidth="10" />
          <motion.circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="url(#mentorRateGradient)"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: circumference * (1 - percent / 100) }}
            transition={{ duration: 1.1, ease: 'easeOut' }}
          />
        </svg>
        <span className="absolute text-lg font-extrabold text-[#0B1B3F]">{Math.round(percent)}%</span>
      </span>
      <div className="min-w-0">
        <p className="text-base font-extrabold text-[#0B1B3F]">{label}</p>
        <p className="mt-1 text-sm font-semibold text-[#5A6A85]">
          {formatNumber(value)} / {formatNumber(total)}
        </p>
      </div>
    </motion.div>
  )
}

// ---------- Filtr tanlagich ----------

const FilterSelect = ({ icon, value, options, onChange, t }) => {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    if (!open) return undefined
    const close = (event) => ref.current && !ref.current.contains(event.target) && setOpen(false)
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])
  const current = options.find((item) => item.value === value) || options[0]
  const isActive = value !== 'all'

  return (
    <div className="relative min-w-0" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((state) => !state)}
        className={`flex h-11 w-full items-center gap-2.5 rounded-xl border px-3.5 text-sm font-semibold transition ${
          isActive || open
            ? 'border-[#2F6BFF] bg-[#F5F8FF] text-[#1F4FE0]'
            : 'border-[#E3E7EE] bg-white text-[#191C1D] hover:border-[#C9D5F5]'
        }`}
      >
        <span className={isActive ? 'text-[#2F6BFF]' : 'text-[#5A6A85]'}>{icon}</span>
        <span className="min-w-0 flex-1 truncate text-left">{t(`mentorAchievements.${current.label}`)}</span>
        <ChevronDown size={16} className={`shrink-0 text-[#5A6A85] transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open ? (
        <div className="absolute left-0 right-0 top-full z-30 mt-1.5 overflow-hidden rounded-xl border border-[#EEF1F6] bg-white py-1 shadow-[0_16px_40px_-12px_rgba(15,23,42,0.25)]">
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => {
                onChange(option.value)
                setOpen(false)
              }}
              className={`flex w-full items-center gap-2 px-3.5 py-2 text-left text-sm transition hover:bg-[#F6F8FB] ${
                option.value === value ? 'font-bold text-[#2F6BFF]' : 'text-[#374151]'
              }`}
            >
              {option.dot ? <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: option.dot }} /> : null}
              <span className="flex-1">{t(`mentorAchievements.${option.label}`)}</span>
              {option.value === value ? <Check size={15} /> : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}

const SortHeader = ({ label, field, sort, onSort }) => {
  const isActive = sort.field === field
  const Icon = !isActive ? ChevronsUpDown : sort.dir === 'asc' ? ArrowUp : ArrowDown
  return (
    <button
      type="button"
      onClick={() => onSort(field)}
      className={`inline-flex items-center gap-1 transition hover:text-[#2F6BFF] ${isActive ? 'text-[#2F6BFF]' : ''}`}
    >
      {label}
      <Icon size={14} />
    </button>
  )
}

// ---------- Qatorlar va kartalar ----------

const MedalImage = ({ item, alt, size = 'h-14 w-14' }) =>
  item.image ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={item.image}
      alt={alt}
      className={`${size} object-contain drop-shadow-[0_6px_10px_rgba(31,79,224,0.18)] transition duration-300 group-hover:scale-110`}
    />
  ) : (
    <span className={`flex ${size} items-center justify-center rounded-2xl bg-[#F1F4FA] text-[#9AA4B2]`}>
      <Medal size={24} />
    </span>
  )

const ConditionChip = ({ item, t }) => (
  <span className="inline-flex whitespace-nowrap rounded-lg bg-[#EAF0FF] px-2.5 py-1 text-xs font-extrabold text-[#2F6BFF]">
    {t('mentorAchievements.threshold', { value: item.threshold })}
    {PERCENT_CONDITIONS.includes(item.condition_type) ? '%' : ''}
  </span>
)

const EarnedBar = ({ item, maxEarned }) => (
  <div>
    <div className="flex items-baseline gap-2">
      <span className="text-lg font-extrabold text-[#0B1B3F]">{formatNumber(item.earned_count)}</span>
      <span className="text-xs font-medium text-[#5A6A85]">{item.earned_percent}%</span>
    </div>
    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#EEF1F6]">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${Math.max(item.earned_count ? 3 : 0, (item.earned_count / maxEarned) * 100)}%` }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="h-full rounded-full bg-gradient-to-r from-[#1F4FE0] to-[#5D8BFF]"
      />
    </div>
  </div>
)

const LastDate = ({ value, t }) => (
  <span className="inline-flex items-center gap-2 whitespace-nowrap text-sm text-[#374151]">
    <CalendarDays size={16} className="text-[#8A94A6]" />
    {value || <span className="text-[#9AA4B2]">{t('mentorAchievements.never')}</span>}
  </span>
)

const TableView = ({ items, pick, t, sort, onSort, maxEarned, onSelect }) => (
  <div className="overflow-x-auto">
    <table className="w-full min-w-[1040px] text-left">
      <thead>
        <tr className="bg-[#F6F8FC] text-[13px] font-bold text-[#191C1D]">
          <th className="w-12 rounded-l-xl py-3 pl-4">#</th>
          <th className="w-20 py-3">{t('mentorAchievements.colMedal')}</th>
          <th className="py-3 pr-4">{t('mentorAchievements.colName')}</th>
          <th className="py-3 pr-4">{t('mentorAchievements.colMentor')}</th>
          <th className="w-28 py-3">
            <SortHeader label={t('mentorAchievements.colCondition')} field="threshold" sort={sort} onSort={onSort} />
          </th>
          <th className="w-48 py-3 pr-6">
            <SortHeader label={t('mentorAchievements.colEarned')} field="earned" sort={sort} onSort={onSort} />
          </th>
          <th className="w-44 py-3">
            <SortHeader label={t('mentorAchievements.colLast')} field="last" sort={sort} onSort={onSort} />
          </th>
          <th className="w-10 rounded-r-xl py-3" />
        </tr>
      </thead>
      <tbody>
        {items.map((item, index) => (
          <motion.tr
            key={item.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: Math.min(index * 0.03, 0.3) }}
            onClick={() => onSelect(item)}
            className={`group cursor-pointer border-b border-[#F1F3F7] align-middle transition hover:bg-[#EEF3FF] ${
              item.is_active ? '' : 'opacity-50'
            }`}
          >
            <td className="py-3 pl-4 text-sm font-semibold text-[#374151]">{index + 1}</td>
            <td className="py-2">
              <MedalImage item={item} alt={pick(item, 'title')} />
            </td>
            <td className="max-w-[240px] py-3 pr-4">
              <p className="text-[15px] font-extrabold text-[#0B1B3F]">{pick(item, 'title')}</p>
              <p className="mt-0.5 text-xs text-[#5A6A85]">{pick(item, 'description')}</p>
            </td>
            <td className="max-w-[380px] py-3 pr-6 text-xs leading-relaxed text-[#374151]">
              {pick(item, 'mentor_description') || '—'}
            </td>
            <td className="py-3">
              <ConditionChip item={item} t={t} />
            </td>
            <td className="py-3 pr-6">
              <EarnedBar item={item} maxEarned={maxEarned} />
            </td>
            <td className="py-3">
              <LastDate value={item.last_awarded_at} t={t} />
            </td>
            <td className="py-3 pr-3 text-[#9AA4B2] transition group-hover:translate-x-0.5 group-hover:text-[#2F6BFF]">
              <ChevronRight size={20} />
            </td>
          </motion.tr>
        ))}
      </tbody>
    </table>
  </div>
)

const GridView = ({ items, pick, t, maxEarned, onSelect }) => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
    {items.map((item, index) => (
      <motion.button
        key={item.id}
        type="button"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.4) }}
        onClick={() => onSelect(item)}
        className={`group flex flex-col rounded-2xl border border-[#EEF1F6] bg-white p-4 text-left transition hover:-translate-y-1 hover:border-[#C9D5F5] hover:shadow-[0_16px_34px_-14px_rgba(47,107,255,0.35)] ${
          item.is_active ? '' : 'opacity-50'
        }`}
      >
        <div className="flex items-start gap-3">
          <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#F4F7FF] to-[#E6EDFF]">
            <MedalImage item={item} alt={pick(item, 'title')} size="h-16 w-16" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <p className="text-[15px] font-extrabold text-[#0B1B3F]">{pick(item, 'title')}</p>
              <ConditionChip item={item} t={t} />
            </div>
            <p className="mt-1 text-xs text-[#5A6A85]">{pick(item, 'description')}</p>
          </div>
        </div>
        <p className="mt-3 line-clamp-3 flex-1 text-xs leading-relaxed text-[#374151]">
          {pick(item, 'mentor_description') || '—'}
        </p>
        <div className="mt-4 flex items-end justify-between gap-4 border-t border-[#F1F3F7] pt-3">
          <div className="flex-1">
            <EarnedBar item={item} maxEarned={maxEarned} />
          </div>
          <span className="text-xs">
            <LastDate value={item.last_awarded_at} t={t} />
          </span>
        </div>
      </motion.button>
    ))}
  </div>
)

// ---------- Sahifa ----------

const MentorAchievements = () => {
  const { t, i18n } = useTranslation()
  const isRu = i18n.language === 'ru'
  const [search, setSearch] = useState('')
  const [type, setType] = useState('all')
  const [tier, setTier] = useState('all')
  const [status, setStatus] = useState('all')
  const [view, setView] = useState('list')
  const [sort, setSort] = useState({ field: null, dir: 'asc' })
  const [selected, setSelected] = useState(null)

  const { data, isLoading } = useGetQuery({
    key: KEYS.mentorAchievements,
    url: URLS.mentorAchievements
  })

  const payload = get(data, 'data', {})
  const items = useMemo(() => get(payload, 'items', []), [payload])
  const totalStudents = payload.total_students || 0
  const studentsWith = payload.students_with_achievements || 0

  const pick = (item, field) => (isRu ? item[`${field}_ru`] || item[`${field}_uz`] : item[`${field}_uz`])

  const handleSort = (field) =>
    setSort((current) =>
      current.field !== field
        ? { field, dir: field === 'threshold' ? 'asc' : 'desc' }
        : current.dir === (field === 'threshold' ? 'asc' : 'desc')
          ? { field, dir: field === 'threshold' ? 'desc' : 'asc' }
          : { field: null, dir: 'asc' }
    )

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    let list = items.filter((item) => {
      if (type !== 'all' && categoryOf(item) !== type) return false
      if (tier !== 'all' && item.tier !== tier) return false
      if (status === 'earned' && !item.earned_count) return false
      if (status === 'none' && item.earned_count) return false
      if (status === 'inactive' && item.is_active) return false
      if (!query) return true
      return [item.title_uz, item.title_ru, item.description_uz, item.description_ru, item.mentor_description_uz]
        .filter(Boolean)
        .some((text) => text.toLowerCase().includes(query))
    })
    if (sort.field) {
      const value = {
        threshold: (item) => item.threshold || 0,
        earned: (item) => item.earned_count || 0,
        last: (item) => parseDate(item.last_awarded_at)
      }[sort.field]
      const direction = sort.dir === 'asc' ? 1 : -1
      list = [...list].sort((a, b) => (value(a) - value(b)) * direction)
    }
    return list
  }, [items, search, type, tier, status, sort])

  const maxEarned = Math.max(1, ...items.map((item) => item.earned_count || 0))

  return (
    <div className="flex flex-col gap-5 pb-6">
      <Hero t={t} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile
          delay={0}
          icon={<Medal size={30} className="text-white" strokeWidth={2.2} />}
          gradient="bg-gradient-to-br from-[#7EA2FF] to-[#2F6BFF] shadow-[0_10px_20px_-8px_rgba(47,107,255,0.6)]"
          bg="linear-gradient(135deg, #EEF3FF 0%, #E0E9FF 100%)"
          border="#D6E2FF"
          value={items.length}
          label={t('mentorAchievements.statAchievements')}
        />
        <StatTile
          delay={0.06}
          icon={<Users size={30} className="text-white" strokeWidth={2.2} />}
          gradient="bg-gradient-to-br from-[#5EE0A8] to-[#13A86B] shadow-[0_10px_20px_-8px_rgba(19,168,107,0.6)]"
          bg="linear-gradient(135deg, #ECFBF3 0%, #DCF5E8 100%)"
          border="#CDEFDD"
          value={studentsWith}
          label={t('mentorAchievements.statStudents')}
          hint={t('mentorAchievements.ofStudents', { count: formatNumber(totalStudents) })}
        />
        <StatTile
          delay={0.12}
          icon={<Award size={30} className="text-white" strokeWidth={2.2} />}
          gradient="bg-gradient-to-br from-[#FFCB5C] to-[#F28C18] shadow-[0_10px_20px_-8px_rgba(242,140,24,0.6)]"
          bg="linear-gradient(135deg, #FFF7E8 0%, #FFEDD2 100%)"
          border="#FBE2B8"
          value={payload.total_awards || 0}
          label={t('mentorAchievements.statAwards')}
        />
        <RateTile value={studentsWith} total={totalStudents} label={t('mentorAchievements.activityRate')} />
      </div>

      <div className="rounded-3xl border border-[#EEF1F6] bg-white p-4 shadow-[0_6px_24px_rgba(25,28,29,0.04)] sm:p-5">
        <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(220px,1.3fr)_1fr_1fr_1fr_auto]">
          <div className="flex h-11 items-center gap-2.5 rounded-xl border border-[#E3E7EE] px-3.5 transition focus-within:border-[#2F6BFF]">
            <Search size={18} className="shrink-0 text-[#8A94A6]" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t('mentorAchievements.search')}
              className="min-w-0 flex-1 bg-transparent text-sm outline-none"
            />
          </div>
          <FilterSelect icon={<Layers size={18} />} value={type} options={TYPE_OPTIONS} onChange={setType} t={t} />
          <FilterSelect icon={<Medal size={18} />} value={tier} options={TIER_OPTIONS} onChange={setTier} t={t} />
          <FilterSelect icon={<BarChart3 size={18} />} value={status} options={STATUS_OPTIONS} onChange={setStatus} t={t} />
          <div className="flex h-11 items-center gap-1 justify-self-end rounded-xl border border-[#E3E7EE] p-1">
            {[
              { key: 'list', icon: List },
              { key: 'grid', icon: LayoutGrid }
            ].map(({ key, icon: Icon }) => (
              <button
                key={key}
                type="button"
                onClick={() => setView(key)}
                className={`flex h-full w-10 items-center justify-center rounded-lg transition ${
                  view === key ? 'bg-[#2F6BFF] text-white shadow-[0_6px_14px_-6px_rgba(47,107,255,0.8)]' : 'text-[#5A6A85] hover:bg-[#F6F8FB]'
                }`}
              >
                <Icon size={18} />
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="flex flex-col gap-2">
            {[1, 2, 3, 4, 5].map((index) => (
              <div key={index} className="h-20 animate-pulse rounded-xl bg-gray-100" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center py-12 text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={MEDAL_IMAGE} alt="" className="h-20 w-auto opacity-60 grayscale" />
            <p className="mt-3 text-sm text-[#8A94A6]">
              {items.length ? t('mentorAchievements.noResults') : t('mentorAchievements.empty')}
            </p>
          </div>
        ) : view === 'list' ? (
          <TableView
            items={filtered}
            pick={pick}
            t={t}
            sort={sort}
            onSort={handleSort}
            maxEarned={maxEarned}
            onSelect={setSelected}
          />
        ) : (
          <GridView items={filtered} pick={pick} t={t} maxEarned={maxEarned} onSelect={setSelected} />
        )}
      </div>

      <AchievementStudentsDrawer achievement={selected} onClose={() => setSelected(null)} />
    </div>
  )
}

export default MentorAchievements
