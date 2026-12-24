import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion } from 'framer-motion'
import { Search, X } from 'lucide-react'
import { request } from '@/services/api'
import { URLS } from '@/constants/url'
import { avatarColor, initialsOf } from '@/modules/tutor/groups/utils'

// Yutuqni olgan o'quvchilar: o'ng tomondan chiqadigan panel, qidiruv va "Yana yuklash"
const AchievementStudentsDrawer = ({ achievement, onClose }) => {
  const { t, i18n } = useTranslation()
  const [search, setSearch] = useState('')
  const [query, setQuery] = useState('')
  const [rows, setRows] = useState([])
  const [page, setPage] = useState(1)
  const [count, setCount] = useState(0)
  const [isLoading, setIsLoading] = useState(false)

  // Qidiruv 350ms kechikish bilan yuboriladi
  useEffect(() => {
    const timer = setTimeout(() => setQuery(search.trim()), 350)
    return () => clearTimeout(timer)
  }, [search])

  useEffect(() => {
    if (!achievement) {
      setSearch('')
      setQuery('')
      setRows([])
      setPage(1)
      return
    }
    setRows([])
    setPage(1)
  }, [achievement, query])

  useEffect(() => {
    if (!achievement) return undefined
    let alive = true
    setIsLoading(true)
    request
      .get(URLS.mentorAchievementStudents(achievement.id), { params: { page, search: query || undefined } })
      .then((res) => {
        if (!alive) return
        const results = res?.data?.results || []
        setCount(res?.data?.count || 0)
        setRows((previous) => (page === 1 ? results : [...previous, ...results]))
      })
      .catch(() => {})
      .finally(() => alive && setIsLoading(false))
    return () => {
      alive = false
    }
  }, [achievement, page, query])

  useEffect(() => {
    if (!achievement) return undefined
    const onKey = (event) => event.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [achievement, onClose])

  if (typeof document === 'undefined') return null
  const title = achievement ? (i18n.language === 'ru' ? achievement.title_ru || achievement.title_uz : achievement.title_uz) : ''

  return createPortal(
    <AnimatePresence>
      {achievement ? (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.35 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[2000] bg-black"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 z-[2001] flex h-full w-full max-w-lg flex-col bg-white shadow-2xl"
          >
            <div className="flex items-start gap-4 border-b border-[#F1F3F7] p-5">
              {achievement.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={achievement.image} alt={title} className="h-16 w-16 shrink-0 object-contain" />
              ) : null}
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[#2F6BFF]">{t('mentorAchievements.drawerTitle')}</p>
                <h3 className="mt-0.5 text-lg font-extrabold text-[#191C1D]">{title}</h3>
                <p className="mt-0.5 text-sm text-[#5A6A85]">
                  {t('mentorAchievements.students', { count: achievement.earned_count })} · {achievement.earned_percent}%
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                title={t('mentorAchievements.close')}
                className="rounded-lg p-1.5 text-[#5A6A85] hover:bg-[#F6F8FB]"
              >
                <X size={20} />
              </button>
            </div>

            <div className="border-b border-[#F1F3F7] p-4">
              <div className="flex h-10 items-center gap-2 rounded-xl border border-[#E3E7EE] px-3 focus-within:border-[#2F6BFF]">
                <Search size={16} className="text-[#8A94A6]" />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder={t('mentorAchievements.drawerSearch')}
                  className="min-w-0 flex-1 bg-transparent text-sm outline-none"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {rows.length === 0 && !isLoading ? (
                <p className="py-12 text-center text-sm text-[#8A94A6]">{t('mentorAchievements.drawerEmpty')}</p>
              ) : (
                <ul className="flex flex-col divide-y divide-[#F5F6F9]">
                  {rows.map((row, index) => (
                    <li key={row.id} className="flex items-center gap-3 py-3">
                      <span
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                        style={{ backgroundColor: avatarColor(index) }}
                      >
                        {initialsOf(row.full_name)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-[#191C1D]">{row.full_name}</p>
                        <p className="truncate text-xs text-[#8A94A6]">
                          ID {row.identification}
                          {row.class_uz ? ` · ${row.class_uz}` : ''}
                          {row.region ? ` · ${row.region}` : ''}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-xs text-[#5A6A85]">{row.awarded_at}</p>
                        <span
                          className={`mt-1 inline-block rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                            row.claimed ? 'bg-[#E3F8EE] text-[#0D9F6E]' : 'bg-[#FFF3DD] text-[#E58A00]'
                          }`}
                        >
                          {row.claimed ? t('mentorAchievements.claimed') : t('mentorAchievements.notClaimed')}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              {isLoading ? (
                <div className="mt-2 flex flex-col gap-2">
                  {[1, 2, 3].map((index) => (
                    <div key={index} className="h-12 animate-pulse rounded-xl bg-gray-100" />
                  ))}
                </div>
              ) : rows.length < count ? (
                <button
                  type="button"
                  onClick={() => setPage((value) => value + 1)}
                  className="mt-3 w-full rounded-xl bg-[#EAF0FF] py-2.5 text-sm font-bold text-[#2F6BFF] hover:bg-[#DCE6FF]"
                >
                  {t('mentorAchievements.loadMore')} ({rows.length}/{count})
                </button>
              ) : null}
            </div>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>,
    document.body
  )
}

export default AchievementStudentsDrawer
