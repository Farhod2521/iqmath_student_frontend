import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, Clock3, PlayCircle, RotateCcw, Trophy, X } from 'lucide-react'
import { StatusBadge, formatDuration, scoreColor } from './ui'

const Stat = ({ icon, label, value, color = '#191C1D' }) => (
  <div className="rounded-xl border border-[#EEF1F6] bg-[#FAFBFD] p-3.5">
    <div className="flex items-center gap-1.5 text-xs font-medium text-[#7B8794]">
      {icon}
      {label}
    </div>
    <p className="mt-1 text-xl font-extrabold" style={{ color }}>
      {value}
    </p>
  </div>
)

const TopicDrawer = ({ data, onClose }) => {
  const { t } = useTranslation()

  useEffect(() => {
    if (!data) return undefined
    const onKey = (event) => event.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [data, onClose])

  if (typeof document === 'undefined') return null

  const topic = data?.topic
  const last = topic?.last_attempt
  const lastDate = last?.date ? new Date(last.date).toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' }) : null

  return createPortal(
    <AnimatePresence>
      {topic ? (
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
            className="fixed right-0 top-0 z-[2001] flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#F1F3F7] p-5">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#2F6BFF]">
                  {t('studentProfile.chapter', { n: data.chapter.order })}. {data.chapter.name}
                </p>
                <h3 className="mt-1 text-lg font-extrabold text-[#191C1D]">
                  {topic.order}. {topic.name}
                </h3>
                <div className="mt-2">
                  <StatusBadge status={topic.status} />
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                title={t('studentProfile.close')}
                className="rounded-lg p-1.5 text-[#5A6A85] hover:bg-[#F6F8FB]"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              <div className="grid grid-cols-2 gap-3">
                <Stat
                  icon={<Trophy size={14} />}
                  label={t('studentProfile.drawerBest')}
                  value={topic.score !== null ? `${Math.round(topic.score)}%` : '–'}
                  color={scoreColor(topic.score)}
                />
                <Stat icon={<RotateCcw size={14} />} label={t('studentProfile.drawerAttempts')} value={topic.attempts || 0} />
                <Stat
                  icon={<Clock3 size={14} />}
                  label={t('studentProfile.drawerTime')}
                  value={formatDuration(t, topic.duration_seconds)}
                />
                <Stat
                  icon={<CheckCircle2 size={14} />}
                  label={t('studentProfile.drawerCorrect')}
                  value={topic.total_answers ? `${topic.correct_answers ?? 0}/${topic.total_answers}` : '–'}
                />
              </div>

              {last ? (
                <div className="mt-5 rounded-xl border border-[#E3EAFB] bg-[#F5F8FF] p-4">
                  <p className="text-sm font-bold text-[#191C1D]">{t('studentProfile.drawerLast')}</p>
                  <div className="mt-3 flex items-center justify-between text-sm">
                    <span className="text-[#5A6A85]">{lastDate}</span>
                    <span className="font-extrabold" style={{ color: scoreColor(last.score) }}>
                      {last.score !== null && last.score !== undefined ? `${Math.round(last.score)}%` : '–'}
                    </span>
                  </div>
                  {last.total_answers ? (
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-white">
                      <div
                        className="h-full rounded-full bg-[#0D9F6E]"
                        style={{ width: `${((last.correct_answers || 0) / last.total_answers) * 100}%` }}
                      />
                    </div>
                  ) : null}
                  {last.duration_seconds ? (
                    <p className="mt-2 text-xs text-[#7B8794]">{formatDuration(t, last.duration_seconds)}</p>
                  ) : null}
                </div>
              ) : null}

              {topic.video_url ? (
                <a
                  href={topic.video_url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#EAF0FF] py-3 text-sm font-bold text-[#2F6BFF] transition hover:bg-[#DCE6FF]"
                >
                  <PlayCircle size={18} />
                  {t('studentProfile.drawerVideo')}
                </a>
              ) : null}
            </div>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>,
    document.body
  )
}

export default TopicDrawer
