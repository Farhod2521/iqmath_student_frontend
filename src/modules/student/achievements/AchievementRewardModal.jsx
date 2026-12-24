import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useRouter } from 'next/router'
import { useTranslation } from 'react-i18next'
import { useSession } from 'next-auth/react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, ChevronLeft, ChevronRight, Trophy, X } from 'lucide-react'
import { request } from '@/services/api'
import { URLS } from '@/constants/url'
import { fireConfetti } from '@/utils/confetti'
import { releaseModal, requestModal } from '@/utils/modalQueue'

const MODAL_ID = 'achievement-reward'
export const ACHIEVEMENTS_PAGE = '/dashboard/student/achievements'

const TEXTS = {
  uz: {
    badge: 'Yangi yutuq',
    title: 'Tabriklaymiz!',
    all: 'Barcha yutuqlarim',
    close: 'Yopish',
    prev: 'Oldingi',
    next: 'Keyingi',
    tiers: { bronze: 'Bronza', silver: 'Kumush', gold: 'Oltin' }
  },
  ru: {
    badge: 'Новое достижение',
    title: 'Поздравляем!',
    all: 'Все мои достижения',
    close: 'Закрыть',
    prev: 'Предыдущая',
    next: 'Следующая',
    tiers: { bronze: 'Бронза', silver: 'Серебро', gold: 'Золото' }
  }
}

// Daraja belgisi va medal orqasidagi nur rangi
export const TIER_STYLES = {
  gold: { chip: 'bg-gradient-to-r from-[#FFC93C] to-[#F5A70B] text-white', glow: 'rgba(255,196,61,0.55)' },
  silver: { chip: 'bg-[#E9EDF3] text-[#374151]', glow: 'rgba(160,174,200,0.55)' },
  bronze: { chip: 'bg-gradient-to-r from-[#F3B58A] to-[#D9824B] text-white', glow: 'rgba(232,150,95,0.5)' }
}

// Medal atrofida "uchib turgan" konfetti bo'laklari (statik bezak)
const SPARKS = [
  { top: '12%', left: '14%', color: '#2F6BFF', rotate: -30 },
  { top: '8%', left: '78%', color: '#F5A70B', rotate: 40 },
  { top: '38%', left: '6%', color: '#F5A70B', rotate: 20 },
  { top: '34%', left: '90%', color: '#EC4899', rotate: -20 },
  { top: '62%', left: '10%', color: '#22C55E', rotate: 60 },
  { top: '58%', left: '86%', color: '#14B8A6', rotate: -50 },
  { top: '80%', left: '18%', color: '#EC4899', rotate: 15 },
  { top: '78%', left: '82%', color: '#F5A70B', rotate: -15 }
]

// Bitta so'rov: StrictMode effektni ikki marta ishlatsa ham ro'yxat bir marta olinadi
const loadRequests = {}
const loadOnce = (key) => {
  if (!loadRequests[key]) {
    loadRequests[key] = request.get(URLS.achievementsNew).catch((err) => {
      delete loadRequests[key]
      throw err
    })
  }
  return loadRequests[key]
}

/**
 * O'quvchi kirganda yangi medallar ko'rsatiladi. Bir nechta bo'lsa — strelka, nuqtalar yoki
 * surish (swipe) bilan yonma-yon almashadi. Ko'rilgan medallar "olingan" deb belgilanadi
 * (oyna yopilganda), shuning uchun qayta chiqmaydi. "Barcha yutuqlarim" — yutuqlar sahifasi.
 */
export default function AchievementRewardModal() {
  const { i18n } = useTranslation()
  const router = useRouter()
  const lang = i18n.language === 'ru' ? 'ru' : 'uz'
  const text = TEXTS[lang]
  const { data: session } = useSession()
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState([])
  const [index, setIndex] = useState(0)
  const [direction, setDirection] = useState(1)
  const viewed = useRef(new Set())

  const userId = session?.id || session?.user?.id || 'user'
  const storageKey = `iq_new_achievements_${userId}`

  useEffect(() => {
    if (!session?.accessToken) return undefined
    // Yutuqlar sahifasining o'zida oyna kerak emas — u yerda hammasi ko'rinadi
    if (router.pathname === ACHIEVEMENTS_PAGE) return undefined
    try {
      if (sessionStorage.getItem(storageKey)) return undefined
    } catch {}

    let alive = true
    let cancel = () => {}
    loadOnce(storageKey)
      .then((res) => {
        const list = res?.data?.items || []
        if (!alive) return
        try {
          sessionStorage.setItem(storageKey, '1')
        } catch {}
        if (!list.length) return
        setItems(list)
        setIndex(0)
        cancel = requestModal(MODAL_ID, () => {
          if (alive) setOpen(true)
        })
      })
      .catch(() => {})

    return () => {
      alive = false
      cancel()
    }
  }, [session?.accessToken, storageKey, router.pathname])

  useEffect(() => {
    if (open) fireConfetti({ duration: 2000, count: 160 })
  }, [open])

  // Ko'rsatilgan har bir medal "ko'rildi" ro'yxatiga yoziladi
  const current = items[index]
  useEffect(() => {
    if (open && current) viewed.current.add(current.id)
  }, [open, current])

  const claimViewed = useCallback(() => {
    const ids = Array.from(viewed.current)
    viewed.current = new Set()
    if (ids.length) request.post(URLS.achievementsClaim, { ids }).catch(() => {})
  }, [])

  const close = useCallback(() => {
    claimViewed()
    setOpen(false)
    releaseModal(MODAL_ID)
  }, [claimViewed])

  const openAll = () => {
    close()
    router.push(ACHIEVEMENTS_PAGE)
  }

  const go = useCallback(
    (step) => {
      const nextIndex = index + step
      if (!step || nextIndex < 0 || nextIndex >= items.length) return
      setDirection(step > 0 ? 1 : -1)
      setIndex(nextIndex)
    },
    [index, items.length]
  )

  useEffect(() => {
    if (!open) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') close()
      if (event.key === 'ArrowRight') go(1)
      if (event.key === 'ArrowLeft') go(-1)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, close, go])

  if (typeof document === 'undefined') return null

  const pick = (item, field) => (lang === 'ru' ? item[`${field}_ru`] || item[`${field}_uz`] : item[`${field}_uz`])
  const tier = current?.tier ? TIER_STYLES[current.tier] : null
  const hasMany = items.length > 1

  return createPortal(
    <AnimatePresence>
      {open && current ? (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
            className="absolute inset-0 bg-[#0B1B3F]/45 backdrop-blur-sm"
          />

          <div className="relative flex w-full max-w-[440px] items-center justify-center">
            {/* Chap / o'ng strelkalar (karta tashqarisida) */}
            {hasMany ? (
              <button
                type="button"
                onClick={() => go(-1)}
                disabled={index === 0}
                aria-label={text.prev}
                className="absolute -left-2 z-10 hidden h-12 w-12 items-center justify-center rounded-full bg-white/90 text-[#2F6BFF] shadow-lg transition hover:scale-105 disabled:pointer-events-none disabled:opacity-0 sm:-left-16 sm:flex"
              >
                <ChevronLeft size={26} />
              </button>
            ) : null}

            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ type: 'spring', damping: 22, stiffness: 260 }}
              className="relative w-full overflow-hidden rounded-[32px] bg-white px-6 pb-6 pt-6 text-center shadow-[0_40px_90px_-24px_rgba(11,27,63,0.5)] sm:px-9"
            >
              <span className="relative inline-flex items-center gap-2 rounded-full bg-[#FFF1CC] px-4 py-1.5 text-sm font-bold text-[#8A5A00]">
                <Trophy size={16} className="text-[#F5A70B]" />
                {text.badge}
              </span>
              <button
                type="button"
                onClick={close}
                aria-label={text.close}
                className="absolute right-5 top-5 rounded-full p-1.5 text-[#374151] transition hover:bg-[#F1F4FA]"
              >
                <X size={22} />
              </button>

              <AnimatePresence mode="wait" initial={false} custom={direction}>
                <motion.div
                  key={current.id}
                  custom={direction}
                  initial={{ opacity: 0, x: direction * 60 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: direction * -60 }}
                  transition={{ duration: 0.25, ease: 'easeOut' }}
                  drag={hasMany ? 'x' : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.25}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -60) go(1)
                    else if (info.offset.x > 60) go(-1)
                  }}
                  className={hasMany ? 'cursor-grab active:cursor-grabbing' : ''}
                >
                  {/* Medal: nur, aylanuvchi nurlar va konfetti bo'laklari */}
                  <div className="relative mx-auto mt-3 flex h-60 w-60 items-center justify-center">
                    <span
                      className="absolute inset-0 rounded-full blur-xl"
                      style={{ background: `radial-gradient(circle, ${tier?.glow || 'rgba(255,196,61,0.5)'} 0%, transparent 68%)` }}
                    />
                    <motion.span
                      animate={{ rotate: 360 }}
                      transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                      className="absolute inset-2 rounded-full opacity-60"
                      style={{
                        background:
                          'repeating-conic-gradient(from 0deg, rgba(255,214,102,0.28) 0deg 8deg, transparent 8deg 22deg)',
                        maskImage: 'radial-gradient(circle, black 30%, transparent 72%)',
                        WebkitMaskImage: 'radial-gradient(circle, black 30%, transparent 72%)'
                      }}
                    />
                    {SPARKS.map((spark, sparkIndex) => (
                      <motion.span
                        key={sparkIndex}
                        initial={{ opacity: 0, scale: 0 }}
                        animate={{ opacity: 1, scale: 1, y: [0, -6, 0] }}
                        transition={{
                          opacity: { delay: 0.1 + sparkIndex * 0.04 },
                          scale: { delay: 0.1 + sparkIndex * 0.04 },
                          y: { duration: 2.4 + (sparkIndex % 3) * 0.4, repeat: Infinity, ease: 'easeInOut' }
                        }}
                        className="absolute h-2 w-4 rounded-full"
                        style={{ top: spark.top, left: spark.left, backgroundColor: spark.color, rotate: spark.rotate }}
                      />
                    ))}
                    {current.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <motion.img
                        src={current.image}
                        alt={pick(current, 'title')}
                        draggable={false}
                        initial={{ scale: 0.5, rotate: -10 }}
                        animate={{ scale: 1, rotate: 0, y: [0, -8, 0] }}
                        transition={{
                          scale: { type: 'spring', damping: 11, stiffness: 170 },
                          rotate: { type: 'spring', damping: 11, stiffness: 170 },
                          y: { duration: 3.2, repeat: Infinity, ease: 'easeInOut' }
                        }}
                        className="pointer-events-none relative h-48 w-48 select-none object-contain drop-shadow-[0_20px_30px_rgba(31,79,224,0.3)]"
                      />
                    ) : (
                      <Trophy size={100} className="relative text-[#F5A70B]" />
                    )}
                  </div>

                  <h2 className="mt-2 text-[34px] font-extrabold leading-tight tracking-tight text-[#0B1B3F]">
                    {text.title}
                  </h2>
                  <div className="mt-1 flex flex-wrap items-center justify-center gap-2.5">
                    <p className="text-2xl font-extrabold text-[#2F6BFF]">{pick(current, 'title')}</p>
                    {tier ? (
                      <span className={`rounded-full px-3 py-1 text-sm font-bold ${tier.chip}`}>
                        {text.tiers[current.tier]}
                      </span>
                    ) : null}
                  </div>
                  {pick(current, 'description') ? (
                    <p className="mx-auto mt-2.5 max-w-[340px] text-[17px] leading-relaxed text-[#374151]">
                      {pick(current, 'description')}
                    </p>
                  ) : null}
                </motion.div>
              </AnimatePresence>

              {hasMany ? (
                <div className="mt-5 flex items-center justify-center gap-2">
                  {items.map((item, dotIndex) => (
                    <button
                      key={item.id}
                      type="button"
                      aria-label={`${dotIndex + 1}`}
                      onClick={() => go(dotIndex - index)}
                      className={`h-2.5 rounded-full transition-all ${
                        dotIndex === index ? 'w-2.5 bg-[#2F6BFF] ring-4 ring-[#2F6BFF]/15' : 'w-2.5 bg-[#D7DCE5] hover:bg-[#B9C2D0]'
                      }`}
                    />
                  ))}
                  <span className="ml-2 text-base font-semibold text-[#374151]">
                    {index + 1} / {items.length}
                  </span>
                </div>
              ) : null}

              <button
                type="button"
                onClick={openAll}
                className="mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-[#2F6BFF] text-lg font-extrabold text-white shadow-[0_14px_30px_-10px_rgba(47,107,255,0.65)] transition hover:bg-[#1F5AF0] active:scale-[0.99]"
              >
                {text.all}
                <ArrowRight size={20} />
              </button>

              {/* Mobil: strelkalar o'rniga pastda */}
              {hasMany ? (
                <div className="mt-3 flex justify-between sm:hidden">
                  <button
                    type="button"
                    onClick={() => go(-1)}
                    disabled={index === 0}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-[#2F6BFF] disabled:opacity-30"
                  >
                    <ChevronLeft size={18} />
                    {text.prev}
                  </button>
                  <button
                    type="button"
                    onClick={() => go(1)}
                    disabled={index === items.length - 1}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-[#2F6BFF] disabled:opacity-30"
                  >
                    {text.next}
                    <ChevronRight size={18} />
                  </button>
                </div>
              ) : null}
            </motion.div>

            {hasMany ? (
              <button
                type="button"
                onClick={() => go(1)}
                disabled={index === items.length - 1}
                aria-label={text.next}
                className="absolute -right-2 z-10 hidden h-12 w-12 items-center justify-center rounded-full bg-white/90 text-[#2F6BFF] shadow-lg transition hover:scale-105 disabled:pointer-events-none disabled:opacity-0 sm:-right-16 sm:flex"
              >
                <ChevronRight size={26} />
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </AnimatePresence>,
    document.body
  )
}
