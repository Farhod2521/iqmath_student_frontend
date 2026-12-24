import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, BookOpen, ChevronDown, ChevronRight, Search } from 'lucide-react'
import { Card, CardTitle, EmptyText, STATUS_STYLES, StatusBadge, percentBadgeClass, scoreColor } from './ui'
import TopicDrawer from './TopicDrawer'

const barColor = (percent) => {
  if (percent >= 50) return 'bg-[#2F6BFF]'
  if (percent > 0) return 'bg-[#F59E0B]'
  return 'bg-[#E3E7EE]'
}

const ChapterRow = ({ chapter, isOpen, onToggle, onTopic, filterTopics }) => {
  const { t } = useTranslation()
  const topics = filterTopics(chapter.topics)

  return (
    <div
      id={`chapter-${chapter.id}`}
      className={`scroll-mt-24 overflow-hidden rounded-xl border ${isOpen ? 'border-[#DCE6FF]' : 'border-[#EEF1F6]'}`}
    >
      <button
        type="button"
        onClick={onToggle}
        className={`flex w-full items-center gap-3 px-3.5 py-2.5 text-left transition ${isOpen ? 'bg-[#F4F7FF]' : 'bg-white hover:bg-[#F8FAFD]'}`}
      >
        <ChevronDown size={18} className={`shrink-0 text-[#5A6A85] transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        <span className="min-w-0 flex-1 truncate text-sm font-bold text-[#191C1D]">
          {t('studentProfile.chapter', { n: chapter.order })}. {chapter.name} — {Math.round(chapter.percent)}%
        </span>
        <span className="hidden h-2 w-40 overflow-hidden rounded-full bg-[#E9EDF5] md:block lg:w-56">
          <motion.span
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(100, chapter.percent)}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className={`block h-full rounded-full ${barColor(chapter.percent)}`}
          />
        </span>
        <span className={`shrink-0 rounded-lg px-2 py-0.5 text-xs font-bold ${percentBadgeClass(chapter.percent)}`}>
          {Math.round(chapter.percent)}%
        </span>
      </button>

      <AnimatePresence initial={false}>
        {isOpen ? (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            exit={{ height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            {topics.length === 0 ? (
              <EmptyText>{t('studentProfile.noTopics')}</EmptyText>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#F1F3F7] text-[11px] font-semibold text-[#7B8794]">
                      <th className="w-10 px-3.5 py-2">#</th>
                      <th className="py-2">{t('studentProfile.colTopic')}</th>
                      <th className="py-2">{t('studentProfile.colStatus')}</th>
                      <th className="py-2">{t('studentProfile.colScore')}</th>
                      <th className="py-2">{t('studentProfile.colAttempts')}</th>
                      <th className="py-2">{t('studentProfile.colCorrect')}</th>
                      <th className="py-2">{t('studentProfile.colDate')}</th>
                      <th className="w-8" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F5F6F9]">
                    {topics.map((topic) => (
                      <tr
                        key={topic.id}
                        onClick={() => onTopic(topic, chapter)}
                        className="cursor-pointer transition hover:bg-[#F8FAFF]"
                      >
                        <td className="px-3.5 py-2 text-[#5A6A85]">{topic.order}</td>
                        <td className="max-w-[220px] truncate py-2 font-medium text-[#191C1D]">{topic.name}</td>
                        <td className="py-2">
                          <StatusBadge status={topic.status} />
                        </td>
                        <td className="py-2 font-bold" style={{ color: scoreColor(topic.score) }}>
                          {topic.score !== null ? `${Math.round(topic.score)}%` : '–'}
                        </td>
                        <td className="py-2 text-[#5A6A85]">
                          {topic.attempts ? t('studentProfile.attempts', { count: topic.attempts }) : '–'}
                        </td>
                        <td className="py-2 text-[#5A6A85]">
                          {topic.total_answers ? `${topic.correct_answers ?? 0}/${topic.total_answers}` : '–'}
                        </td>
                        <td className="py-2 text-[#5A6A85]">{topic.completed_at || '–'}</td>
                        <td className="pr-3 text-[#2F6BFF]">
                          <ChevronRight size={16} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

const findChapterSubject = (subjects, chapterId) =>
  subjects.find((item) => item.chapters.some((chapter) => chapter.id === chapterId))

// To'liq ko'rinish ("Darsliklar" tabi): boblar → mavzular jadvali
const LessonsCard = ({ subjects, focusChapterId = null }) => {
  const { t } = useTranslation()
  const [subjectId, setSubjectId] = useState(
    (focusChapterId && findChapterSubject(subjects, focusChapterId)?.id) || subjects[0]?.id
  )
  const [statusFilter, setStatusFilter] = useState('all')
  const [search, setSearch] = useState('')
  const subject = subjects.find((item) => item.id === subjectId) || subjects[0]

  // Tanlangan (yoki birinchi ishlangan) bob ochiq turadi
  const firstActive = useMemo(
    () => subject?.chapters.find((chapter) => chapter.attempted_topics > 0)?.id ?? subject?.chapters[0]?.id,
    [subject]
  )
  const [openIds, setOpenIds] = useState(focusChapterId ? [focusChapterId] : null)
  const opened = openIds ?? (firstActive ? [firstActive] : [])

  useEffect(() => {
    if (!focusChapterId) return
    const node = document.getElementById(`chapter-${focusChapterId}`)
    if (node) node.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [focusChapterId])
  const [activeTopic, setActiveTopic] = useState(null)

  const toggle = (id) =>
    setOpenIds(opened.includes(id) ? opened.filter((item) => item !== id) : [...opened, id])

  const filterTopics = (topics) => {
    const query = search.trim().toLowerCase()
    return topics.filter(
      (topic) =>
        (statusFilter === 'all' || topic.status === statusFilter) &&
        (!query || String(topic.name).toLowerCase().includes(query))
    )
  }

  const chapters = subject
    ? subject.chapters.filter((chapter) => (search || statusFilter !== 'all' ? filterTopics(chapter.topics).length : true))
    : []

  return (
    <Card className="p-5">
      <CardTitle icon={<BookOpen size={22} />} title={t('studentProfile.lessonsTitle')} />

      {subjects.length === 0 ? (
        <EmptyText>{t('studentProfile.noLessons')}</EmptyText>
      ) : (
        <>
          <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
            {subjects.length > 1 ? (
              <div className="flex flex-wrap gap-1.5">
                {subjects.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSubjectId(item.id)
                      setOpenIds(null)
                    }}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      item.id === subject?.id ? 'bg-[#2F6BFF] text-white' : 'bg-[#F1F4FA] text-[#5A6A85] hover:bg-[#E6ECF8]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            ) : (
              <span className="text-sm font-semibold text-[#5A6A85]">{subject?.label}</span>
            )}
            <div className="flex flex-1 items-center gap-2 sm:justify-end">
              <div className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-lg border border-[#E3E7EE] px-2.5 sm:max-w-[220px]">
                <Search size={14} className="shrink-0 text-[#8A94A6]" />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder={t('studentProfile.searchTopic')}
                  className="min-w-0 flex-1 bg-transparent text-xs outline-none"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="h-9 rounded-lg border border-[#E3E7EE] bg-white px-2 text-xs font-medium text-[#374151] outline-none"
              >
                <option value="all">{t('studentProfile.filterAllStatus')}</option>
                {Object.entries(STATUS_STYLES).map(([key, style]) => (
                  <option key={key} value={key}>
                    {t(`studentProfile.${style.key}`)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-3 flex flex-col gap-2">
            {chapters.map((chapter) => (
              <ChapterRow
                key={chapter.id}
                chapter={chapter}
                isOpen={opened.includes(chapter.id) || Boolean(search)}
                onToggle={() => toggle(chapter.id)}
                onTopic={(topic, parent) => setActiveTopic({ topic, chapter: parent })}
                filterTopics={filterTopics}
              />
            ))}
            {chapters.length === 0 ? <EmptyText>{t('studentProfile.noTopics')}</EmptyText> : null}
          </div>
        </>
      )}

      <TopicDrawer data={activeTopic} onClose={() => setActiveTopic(null)} />
    </Card>
  )
}

export default LessonsCard

// Ixcham ko'rinish ("Umumiy" tabi): faqat boblar va foizlar. Bob bosilsa — batafsil tab ochiladi
export const LessonsSummaryCard = ({ subjects, onOpenChapter, onOpenAll, limit = 5 }) => {
  const { t } = useTranslation()
  const subject = subjects.find((item) => item.is_main) || subjects[0]
  const chapters = subject ? subject.chapters : []
  const visible = chapters.slice(0, limit)

  return (
    <Card className="flex h-full flex-col p-5">
      <CardTitle
        icon={<BookOpen size={22} />}
        title={t('studentProfile.lessonsTitle')}
        right={
          chapters.length ? (
            <button
              type="button"
              onClick={onOpenAll}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#EAF0FF] px-2.5 py-1.5 text-xs font-bold text-[#2F6BFF] transition hover:bg-[#DCE6FF]"
            >
              {t('studentProfile.viewAll', { count: chapters.length })}
              <ArrowRight size={14} />
            </button>
          ) : null
        }
      />

      {!subject ? (
        <EmptyText>{t('studentProfile.noLessons')}</EmptyText>
      ) : (
        <>
          <p className="mt-1 text-xs font-medium text-[#7B8794]">
            {subject.label} · {t('studentProfile.topicsMastered', { done: subject.mastered_topics, total: subject.total_topics })}
          </p>
          <div className="mt-3 flex flex-col gap-1.5">
            {visible.map((chapter) => (
              <button
                key={chapter.id}
                type="button"
                onClick={() => onOpenChapter(chapter.id)}
                className="group flex h-11 w-full shrink-0 items-center gap-3 rounded-xl border border-[#EEF1F6] px-3 text-left transition hover:border-[#C9D5F5] hover:bg-[#F8FAFF]"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F1F4FA] text-xs font-bold text-[#5A6A85] group-hover:bg-[#EAF0FF] group-hover:text-[#2F6BFF]">
                  {chapter.order}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-[#191C1D]">{chapter.name}</span>
                  <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-[#E9EDF5]">
                    <motion.span
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(100, chapter.percent)}%` }}
                      transition={{ duration: 0.8, ease: 'easeOut' }}
                      className={`block h-full rounded-full ${barColor(chapter.percent)}`}
                    />
                  </span>
                </span>
                <span className="hidden shrink-0 text-[11px] font-medium text-[#8A94A6] sm:block">
                  {chapter.mastered_topics}/{chapter.total_topics}
                </span>
                <span className={`w-12 shrink-0 rounded-lg py-0.5 text-center text-xs font-bold ${percentBadgeClass(chapter.percent)}`}>
                  {Math.round(chapter.percent)}%
                </span>
                <ChevronRight size={16} className="shrink-0 text-[#C2C9D6] group-hover:text-[#2F6BFF]" />
              </button>
            ))}
          </div>
        </>
      )}
    </Card>
  )
}
