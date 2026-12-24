import { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { get } from 'lodash'
import { AnimatePresence, motion } from 'framer-motion'
import { BadgeCheck, BarChart3, BookOpen, CalendarDays, Check, ChevronDown, Flame, LayoutGrid, Lock, LockKeyhole, Sparkles, Star, Trophy } from 'lucide-react'
import { useGetQuery } from '@/hooks'
import { request } from '@/services/api'
import { KEYS } from '@/constants/key'
import { URLS } from '@/constants/url'
import { fireConfetti } from '@/utils/confetti'

// Shart turi → toifa (chap menyu)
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

const CATEGORIES = [
  { key: 'all', label: 'catAll', icon: LayoutGrid, color: '#2F6BFF', soft: '#E6EEFF' },
  { key: 'learning', label: 'catLearning', icon: BookOpen, color: '#14AE8E', soft: '#DDF7EE' },
  { key: 'activity', label: 'catActivity', icon: Flame, color: '#F36F1A', soft: '#FFE9DC' },
  { key: 'results', label: 'catResults', icon: BarChart3, color: '#8151F0', soft: '#EEE6FF' },
  { key: 'special', label: 'catSpecial', icon: Star, color: '#F5A70B', soft: '#FFF1D2' }
]

const SORTS = [
  { key: 'newest', label: 'sortNewest' },
  { key: 'tier', label: 'sortTier' },
  { key: 'order', label: 'sortOrder' }
]

const TIER_RANK = { gold: 0, silver: 1, bronze: 2 }

// Medal rangiga mos fon (har bir shart turi o'z rangida)
const THEMES = {
  topics_completed: { main: '#2F6BFF', soft: '#E3ECFF' },
  correct_answers: { main: '#14AE8E', soft: '#D9F6EC' },
  streak_days: { main: '#F36F1A', soft: '#FFE6D6' },
  active_days_30: { main: '#31ABF0', soft: '#DBF1FD' },
  subject_mastery: { main: '#8151F0', soft: '#ECE4FF' },
  diagnostics_taken: { main: '#1FB5BF', soft: '#D8F5F6' },
  diagnostic_score: { main: '#1FB5BF', soft: '#D8F5F6' },
  total_score: { main: '#F5A70B', soft: '#FFF1D2' },
  total_coins: { main: '#F5A70B', soft: '#FFF1D2' }
}
const themeOf = (item) => THEMES[item.condition_type] || { main: '#F5A70B', soft: '#FFF1D2' }

const MEDAL_IMAGE = '/images/achievement-medal.webp'
const TROPHY_IMAGE = '/images/achievement-trophy.webp'

const formatDate = (iso) => {
  if (!iso) return ''
  const date = new Date(iso)
  const pad = (value) => String(value).padStart(2, '0')
  return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()}`
}

const categoryOf = (item) => CATEGORY_BY_CONDITION[item.condition_type] || 'special'

// ---------- kichik bo'laklar ----------

const StatCard = ({ icon: Icon, from, to, tint, value, label, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.35, delay }}
    whileHover={{ y: -3 }}
    className="group relative flex items-center gap-4 overflow-hidden rounded-3xl border border-[#EEF1F6] bg-white px-5 py-4 shadow-[0_6px_24px_rgba(25,28,29,0.04)]"
  >
    {/* fondagi yumshoq doira va katta xira ikonka */}
    <span className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full" style={{ backgroundColor: tint }} />
    <Icon
      size={84}
      strokeWidth={1.6}
      className="pointer-events-none absolute -bottom-4 right-3 opacity-[0.12] transition duration-500 group-hover:rotate-[-8deg] group-hover:scale-110"
      style={{ color: to }}
    />
    <span
      className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl"
      style={{ background: `linear-gradient(140deg, ${from} 0%, ${to} 100%)`, boxShadow: `0 10px 20px -8px ${to}` }}
    >
      <span className="absolute inset-x-1.5 top-1 h-1/2 rounded-t-xl bg-gradient-to-b from-white/35 to-transparent" />
      <Icon size={26} strokeWidth={2.3} className="relative text-white" />
    </span>
    <div className="relative">
      <p className="text-[30px] font-extrabold leading-none text-[#0B1B3F]">{value}</p>
      <p className="mt-1.5 text-[15px] font-medium text-[#374151]">{label}</p>
    </div>
  </motion.div>
)

const CollectionRing = ({ earned, total, label }) => {
  const percent = total ? (earned / total) * 100 : 0
  const radius = 40
  const circumference = 2 * Math.PI * radius
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.18 }}
      className="flex items-center gap-4 rounded-3xl border border-[#EEF1F6] bg-white px-5 py-3 shadow-[0_6px_24px_rgba(25,28,29,0.04)]"
    >
      <span className="relative flex h-[88px] w-[88px] shrink-0 items-center justify-center">
        <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
          <defs>
            <linearGradient id="studentRingGradient" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#5D8BFF" />
              <stop offset="100%" stopColor="#1F4FE0" />
            </linearGradient>
          </defs>
          <circle cx="50" cy="50" r={radius} fill="none" stroke="#E6EDFF" strokeWidth="10" />
          <motion.circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="url(#studentRingGradient)"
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
      <div>
        <p className="text-base font-extrabold text-[#0B1B3F]">{label}</p>
        <p className="mt-1 text-sm font-semibold text-[#5A6A85]">
          {earned} / {total}
        </p>
      </div>
    </motion.div>
  )
}

const Hero = ({ t }) => (
  <div className="relative overflow-hidden rounded-[28px] border border-[#E3EAFB] bg-gradient-to-r from-white via-[#F6F8FF] to-[#E9EFFF] px-5 py-5 sm:px-6">
    <svg
      className="pointer-events-none absolute bottom-0 right-0 h-full w-[55%] text-[#DCE5FF]"
      viewBox="0 0 600 200"
      preserveAspectRatio="none"
      aria-hidden
    >
      <path d="M0 200 C 120 110, 220 120, 320 150 S 520 90, 600 120 L600 200 Z" fill="currentColor" opacity="0.5" />
      <path d="M120 200 C 220 140, 330 150, 420 170 S 560 140, 600 160 L600 200 Z" fill="currentColor" opacity="0.8" />
    </svg>
    <div className="relative flex items-center gap-4">
      <span className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#EEF3FF] to-[#DCE6FF] shadow-[inset_0_0_0_1px_rgba(47,107,255,0.08)]">
        <motion.img
          src={MEDAL_IMAGE}
          alt=""
          initial={{ scale: 0.5, rotate: -15, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          transition={{ type: 'spring', damping: 11, stiffness: 150 }}
          className="h-12 w-auto drop-shadow-[0_6px_10px_rgba(47,107,255,0.35)]"
        />
      </span>
      <div className="min-w-0">
        <h1 className="text-3xl font-extrabold tracking-tight text-[#0B1B3F] sm:text-[38px]">
          {t('studentAchievements.title')}
        </h1>
        <p className="mt-1 text-sm text-[#5A6A85] sm:text-base">{t('studentAchievements.subtitle')}</p>
      </div>
    </div>
    <div className="pointer-events-none absolute bottom-0 right-6 hidden h-full items-end md:flex lg:right-20">
      <Sparkles className="absolute -left-8 top-6 text-[#F5B70B]" size={20} fill="#FFD25A" />
      <motion.img
        src={TROPHY_IMAGE}
        alt=""
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
        className="mb-1.5 h-[78px] w-auto drop-shadow-[0_10px_16px_rgba(217,142,4,0.3)] lg:h-[88px]"
      />
    </div>
  </div>
)

// Medal ortidagi rangli fon: tepadan yumshoq rang, o'ng burchakda barg shakli
const MedalBackdrop = ({ theme, muted = false }) => (
  <>
    <span
      className="pointer-events-none absolute inset-x-0 top-0 h-28"
      style={{ background: `linear-gradient(180deg, ${muted ? '#F3F5F9' : theme.soft} 0%, rgba(255,255,255,0) 100%)` }}
    />
    <svg className="pointer-events-none absolute -right-4 -top-3 h-24 w-28" viewBox="0 0 120 100" aria-hidden>
      <path
        d="M120 0 L120 70 C 90 95, 45 85, 30 55 C 18 30, 40 5, 75 0 Z"
        fill={muted ? '#EEF1F6' : theme.soft}
        opacity="0.9"
      />
    </svg>
  </>
)

const DatePill = ({ children }) => (
  <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#F5F7FA] px-2.5 py-1 text-xs font-medium text-[#374151]">
    <CalendarDays size={14} className="text-[#5A6A85]" />
    {children}
  </span>
)

const EarnedCard = ({ item, pick, t, index, onCelebrate }) => {
  const theme = themeOf(item)
  return (
    <motion.button
      type="button"
      layout
      initial={item.is_new ? { opacity: 0, scale: 0.6, rotate: -6 } : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, scale: 1, rotate: 0, y: 0 }}
      transition={
        item.is_new
          ? { type: 'spring', damping: 11, stiffness: 160, delay: 0.25 + index * 0.08 }
          : { duration: 0.3, delay: Math.min(index * 0.04, 0.4) }
      }
      onClick={onCelebrate}
      className={`group relative flex flex-col items-center overflow-hidden rounded-2xl border bg-white px-3 pb-4 pt-4 text-center transition hover:-translate-y-1 ${
        item.is_new ? 'border-[#FBCFE8] ring-2 ring-[#FBCFE8]/60' : 'border-[#EEF1F6]'
      }`}
      style={{ boxShadow: `0 6px 20px -12px ${theme.main}55` }}
    >
      <MedalBackdrop theme={theme} />
      {item.is_new ? (
        <span className="absolute left-2.5 top-2.5 z-10 inline-flex items-center gap-1 rounded-full bg-[#FFE7F1] px-2 py-0.5 text-[10px] font-bold text-[#DB2777]">
          <Sparkles size={11} />
          {t('studentAchievements.isNew')}
        </span>
      ) : null}
      <span className="relative flex h-24 w-24 items-center justify-center">
        <span
          className="absolute inset-2 rounded-full opacity-60 blur-xl transition group-hover:scale-125"
          style={{ backgroundColor: theme.main }}
        />
        {item.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.image}
            alt={pick(item, 'title')}
            className="relative h-[92px] w-[92px] object-contain drop-shadow-[0_8px_12px_rgba(15,23,42,0.18)] transition duration-300 group-hover:rotate-[-4deg] group-hover:scale-110"
          />
        ) : (
          <Trophy size={56} className="relative" style={{ color: theme.main }} />
        )}
      </span>
      <p className="relative mt-2 text-[17px] font-extrabold text-[#0B1B3F]">{pick(item, 'title')}</p>
      <p className="relative mt-1 text-[13px] leading-snug text-[#5A6A85]">{pick(item, 'description')}</p>
      <span className="relative mt-auto pt-3">
        <DatePill>{t('studentAchievements.earnedAt', { date: formatDate(item.awarded_at) })}</DatePill>
      </span>
    </motion.button>
  )
}

const LockedCard = ({ item, pick, index }) => {
  const theme = themeOf(item)
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.4) }}
      className="relative flex flex-col items-center overflow-hidden rounded-2xl border border-[#EEF1F6] bg-white px-4 pb-4 pt-4 text-center"
    >
      <MedalBackdrop theme={theme} muted />
      <span className="relative flex h-24 w-24 items-center justify-center">
        {item.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.image} alt={pick(item, 'title')} className="h-[84px] w-[84px] object-contain opacity-45 grayscale" />
        ) : (
          <Trophy size={52} className="text-[#C2C9D6]" />
        )}
        <span className="absolute bottom-1 left-1/2 flex h-7 w-7 -translate-x-1/2 items-center justify-center rounded-full bg-white text-[#5A6A85] shadow-md">
          <Lock size={14} />
        </span>
      </span>
      <p className="relative mt-2 text-[15px] font-extrabold text-[#374151]">{pick(item, 'title')}</p>
      <div className="relative mt-2 flex w-full items-center gap-2">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#EEF1F6]">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${item.progress}%` }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            className="h-full rounded-full"
            style={{ background: `linear-gradient(90deg, ${theme.main}, ${theme.main}AA)` }}
          />
        </div>
        <span className="w-9 text-right text-xs font-bold text-[#374151]">{item.progress}%</span>
      </div>
      <p className="relative mt-1 text-[10px] font-semibold text-[#9AA4B2]">
        {item.value} / {item.threshold}
      </p>
      <p className="relative mt-1.5 text-xs leading-snug text-[#5A6A85]">{pick(item, 'description')}</p>
    </motion.div>
  )
}

const SortMenu = ({ value, onChange, t }) => {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    if (!open) return undefined
    const close = (event) => ref.current && !ref.current.contains(event.target) && setOpen(false)
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])
  const current = SORTS.find((item) => item.key === value)
  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((state) => !state)}
        className="inline-flex items-center gap-1 text-sm font-semibold text-[#2F6BFF]"
      >
        {t(`studentAchievements.${current.label}`)}
        <ChevronDown size={16} className={`transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open ? (
        <div className="absolute right-0 top-full z-20 mt-1.5 w-48 overflow-hidden rounded-xl border border-[#EEF1F6] bg-white py-1 shadow-lg">
          {SORTS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                onChange(item.key)
                setOpen(false)
              }}
              className={`block w-full px-3.5 py-2 text-left text-sm transition hover:bg-[#F6F8FB] ${
                item.key === value ? 'font-bold text-[#2F6BFF]' : 'text-[#374151]'
              }`}
            >
              {t(`studentAchievements.${item.label}`)}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}

// ---------- sahifa ----------

const StudentAchievements = () => {
  const { t, i18n } = useTranslation()
  const isRu = i18n.language === 'ru'
  const [category, setCategory] = useState('all')
  const [sort, setSort] = useState('newest')
  const celebrated = useRef(false)

  const { data, isLoading } = useGetQuery({
    key: KEYS.achievements,
    url: URLS.achievements,
    refetchOnMount: true,
    staleTime: 0
  })

  const items = useMemo(() => get(data, 'data.achievements', []), [data])
  const pick = (item, field) => (isRu ? item[`${field}_ru`] || item[`${field}_uz`] : item[`${field}_uz`])

  // Yangi medal bo'lsa — zarlar sochiladi va ular "ko'rildi" deb belgilanadi
  useEffect(() => {
    if (celebrated.current || !items.some((item) => item.is_new)) return
    celebrated.current = true
    const timer = setTimeout(() => fireConfetti({ duration: 2600, count: 200 }), 300)
    request.post(URLS.achievementsClaim, { all: true }).catch(() => {})
    return () => clearTimeout(timer)
  }, [items])

  const categoryCounts = useMemo(() => {
    const counts = { all: items.length }
    items.forEach((item) => {
      const key = categoryOf(item)
      counts[key] = (counts[key] || 0) + 1
    })
    return counts
  }, [items])

  const inCategory = items.filter((item) => category === 'all' || categoryOf(item) === category)

  const earned = useMemo(() => {
    const list = inCategory.filter((item) => item.earned)
    if (sort === 'tier') return list.sort((a, b) => (TIER_RANK[a.tier] ?? 3) - (TIER_RANK[b.tier] ?? 3) || a.order - b.order)
    if (sort === 'order') return list.sort((a, b) => (a.order || 0) - (b.order || 0))
    return list.sort((a, b) => new Date(b.awarded_at) - new Date(a.awarded_at) || (a.order || 0) - (b.order || 0))
  }, [inCategory, sort])

  // Olinmaganlar: olishga eng yaqinlari birinchi
  const locked = inCategory
    .filter((item) => !item.earned)
    .sort((a, b) => b.progress - a.progress || (a.order || 0) - (b.order || 0))

  const earnedTotal = items.filter((item) => item.earned).length
  const visibleCategories = CATEGORIES.filter((item) => item.key === 'all' || categoryCounts[item.key])

  return (
    <div className="flex flex-col gap-5 pb-8">
      <Hero t={t} />

      {/* Statistika */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          delay={0}
          icon={Trophy}
          from="#FFC94D"
          to="#F59E0B"
          tint="#FFF4DB"
          value={items.length}
          label={t('studentAchievements.statTotal')}
        />
        <StatCard
          delay={0.06}
          icon={BadgeCheck}
          from="#4ADE80"
          to="#16A34A"
          tint="#E2F8EA"
          value={earnedTotal}
          label={t('studentAchievements.statEarned')}
        />
        <StatCard
          delay={0.12}
          icon={LockKeyhole}
          from="#A78BFA"
          to="#7C3AED"
          tint="#EFE8FF"
          value={items.length - earnedTotal}
          label={t('studentAchievements.statLocked')}
        />
        <CollectionRing earned={earnedTotal} total={items.length} label={t('studentAchievements.collection')} />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="h-56 animate-pulse rounded-2xl bg-gray-100" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <p className="rounded-3xl border border-[#EEF1F6] bg-white py-16 text-center text-sm text-[#8A94A6]">
          {t('studentAchievements.noAchievements')}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[290px_1fr]">
          {/* Toifalar */}
          <aside className="flex gap-1.5 overflow-x-auto rounded-3xl border border-[#EEF1F6] bg-white p-3 shadow-[0_6px_24px_rgba(25,28,29,0.04)] lg:sticky lg:top-2 lg:flex-col lg:self-start lg:overflow-visible">
            {visibleCategories.map((item) => {
              const Icon = item.icon
              const isActive = category === item.key
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setCategory(item.key)}
                  className={`flex shrink-0 items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-base font-semibold transition ${
                    isActive ? 'bg-[#EAF0FF] text-[#1F4FE0]' : 'text-[#1F2937] hover:bg-[#F6F8FB]'
                  }`}
                >
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition"
                    style={
                      isActive
                        ? { background: `linear-gradient(135deg, ${item.color}CC, ${item.color})`, boxShadow: `0 6px 14px -6px ${item.color}` }
                        : { backgroundColor: item.soft }
                    }
                  >
                    <Icon size={20} strokeWidth={2.2} style={{ color: isActive ? '#FFFFFF' : item.color }} />
                  </span>
                  <span className="flex-1 whitespace-nowrap">{t(`studentAchievements.${item.label}`)}</span>
                  <span
                    className={`flex h-7 min-w-[28px] items-center justify-center rounded-full px-2 text-sm font-bold ${
                      isActive ? 'bg-[#D4E0FF] text-[#2F6BFF]' : 'bg-[#F1F4FA] text-[#5A6A85]'
                    }`}
                  >
                    {categoryCounts[item.key] || 0}
                  </span>
                </button>
              )
            })}
          </aside>

          <div className="flex min-w-0 flex-col gap-6">
            {/* Olinganlar */}
            <section className="rounded-3xl border border-[#EEF1F6] bg-white p-4 shadow-[0_6px_24px_rgba(25,28,29,0.04)] sm:p-5">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#0B1B3F]">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#22C55E]">
                    <Check size={15} strokeWidth={3.2} className="text-white" />
                  </span>
                  {t('studentAchievements.earnedSection', { count: earned.length })}
                </h2>
                {earned.length > 1 ? <SortMenu value={sort} onChange={setSort} t={t} /> : null}
              </div>
              {earned.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#8A94A6]">{t('studentAchievements.noEarned')}</p>
              ) : (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
                  <AnimatePresence>
                    {earned.map((item, index) => (
                      <EarnedCard
                        key={item.id}
                        item={item}
                        pick={pick}
                        t={t}
                        index={index}
                        onCelebrate={() => fireConfetti({ duration: 1400, count: 90 })}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </section>

            {/* Olinmaganlar */}
            <section className="rounded-3xl border border-[#EEF1F6] bg-white p-4 shadow-[0_6px_24px_rgba(25,28,29,0.04)] sm:p-5">
              <h2 className="mb-4 flex items-center gap-2 text-lg font-extrabold text-[#0B1B3F]">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#EDE7FF]">
                  <Lock size={13} strokeWidth={2.6} className="text-[#6D3FE0]" />
                </span>
                {t('studentAchievements.lockedSection', { count: locked.length })}
              </h2>
              {locked.length === 0 ? (
                <p className="rounded-2xl border border-[#EEF1F6] bg-white py-8 text-center text-sm font-semibold text-[#0D9F6E]">
                  {t('studentAchievements.noLocked')}
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
                  {locked.map((item, index) => (
                    <LockedCard key={item.id} item={item} pick={pick} index={index} />
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  )
}

export default StudentAchievements
