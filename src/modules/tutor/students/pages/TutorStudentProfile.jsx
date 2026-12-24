import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/router'
import { useTranslation } from 'react-i18next'
import { get } from 'lodash'
import { ArrowLeft, BarChart3, BookOpen, CalendarDays, ChevronDown, Headphones, Trophy, UserX } from 'lucide-react'
import { useGetQuery } from '@/hooks'
import { KEYS } from '@/constants/key'
import { URLS } from '@/constants/url'
import ProfileHero from '../components/ProfileHero'
import KpiCards from '../components/KpiCards'
import LessonsCard, { LessonsSummaryCard } from '../components/LessonsCard'
import { RadarCard, WeakTopicsCard } from '../components/StrengthCards'
import { DynamicsCard, HeatmapCard, PERIODS, WeekdayCard } from '../components/ActivityCards'
import { AchievementsCard, BattleCard, LigaCard, RecentAchievementsCard, RequestsCard, TimelineCard, WalletCard } from '../components/BottomCards'

const TABS = [
  { key: 'overview', label: 'tabOverview', icon: BarChart3 },
  { key: 'lessons', label: 'tabLessons', icon: BookOpen },
  { key: 'activity', label: 'tabActivity', icon: CalendarDays },
  { key: 'competitions', label: 'tabCompetitions', icon: Trophy },
  { key: 'requests', label: 'tabRequests', icon: Headphones }
]

const Skeleton = () => (
  <div className="flex flex-col gap-5">
    <div className="h-36 animate-pulse rounded-2xl bg-gray-100" />
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 2xl:grid-cols-6">
      {[1, 2, 3, 4, 5, 6].map((index) => (
        <div key={index} className="h-24 animate-pulse rounded-2xl bg-gray-100" />
      ))}
    </div>
    <div className="h-12 animate-pulse rounded-2xl bg-gray-100" />
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.6fr_1fr_1fr]">
      {[1, 2, 3].map((index) => (
        <div key={index} className="h-72 animate-pulse rounded-2xl bg-gray-100" />
      ))}
    </div>
  </div>
)

const TutorStudentProfile = () => {
  const { t } = useTranslation()
  const router = useRouter()
  const studentId = router.query.id
  const [tab, setTab] = useState('overview')
  const [period, setPeriod] = useState(30)
  const [focusChapterId, setFocusChapterId] = useState(null)
  const periodChecked = useRef(false)

  const { data, isLoading, isError } = useGetQuery({
    key: [KEYS.tutorStudentOverview, studentId],
    url: URLS.tutorStudentOverview(studentId),
    enabled: Boolean(studentId)
  })

  const profile = get(data, 'data')
  const student = profile?.student

  // Oxirgi 30 kunda natija bo'lmasa, grafik bo'sh turmasin — "Hammasi" tanlanadi
  useEffect(() => {
    if (!profile || periodChecked.current) return
    periodChecked.current = true
    const from = new Date()
    from.setDate(from.getDate() - 30)
    const fromIso = from.toISOString().slice(0, 10)
    if (!profile.dynamics.some((item) => item.date >= fromIso)) setPeriod(0)
  }, [profile])

  const openTab = (key) => {
    setTab(key)
    if (key !== 'lessons') setFocusChapterId(null)
  }

  const goBack = () => {
    if (student?.group_id) router.push(`/dashboard/tutor/groups/${student.group_id}`)
    else router.push('/dashboard/tutor/groups')
  }

  if (isLoading || !router.isReady) {
    return (
      <div className="pb-6">
        <Skeleton />
      </div>
    )
  }

  if (isError || !student) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-[#EEF1F6] bg-white py-16 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FDECEC] text-[#DC2626]">
          <UserX size={30} />
        </span>
        <p className="mt-4 text-lg font-bold text-[#191C1D]">{t('studentProfile.notFound')}</p>
        <button
          type="button"
          onClick={() => router.push('/dashboard/tutor/groups')}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#2F6BFF] px-5 py-2.5 text-sm font-bold text-white"
        >
          <ArrowLeft size={16} />
          {t('studentProfile.groups')}
        </button>
      </div>
    )
  }

  const radar = <RadarCard radar={profile.radar} />
  const weakProps = { weak: profile.weak_topics, strong: profile.strong_topics, recommendation: profile.recommendation }
  const heatmap = <HeatmapCard heatmap={profile.heatmap} activeDays30={profile.kpi.active_days_30} />
  const dynamics = <DynamicsCard dynamics={profile.dynamics} period={period} onPeriod={setPeriod} />
  const battle = <BattleCard battle={profile.battle} />
  const achievements = <AchievementsCard achievements={profile.achievements} compact={false} />

  return (
    <div className="relative flex flex-col gap-5 pb-6">
      {/* Navigatsiya */}
      <div className="flex shrink-0 flex-wrap items-center gap-2 text-sm print:hidden">
        <button
          type="button"
          onClick={goBack}
          className="inline-flex items-center gap-1.5 font-semibold text-[#2F6BFF] hover:underline"
        >
          <ArrowLeft size={16} />
          {t('studentProfile.back')}
        </button>
        <span className="text-[#C2C9D6]">|</span>
        <button type="button" onClick={() => router.push('/dashboard/tutor/groups')} className="text-[#5A6A85] hover:text-[#2F6BFF]">
          {t('studentProfile.groups')}
        </button>
        {student.group_name ? (
          <>
            <span className="text-[#C2C9D6]">/</span>
            <button type="button" onClick={goBack} className="text-[#5A6A85] hover:text-[#2F6BFF]">
              {student.group_name}
            </button>
          </>
        ) : null}
        <span className="text-[#C2C9D6]">/</span>
        <span className="font-semibold text-[#191C1D]">{student.full_name}</span>
      </div>

      <ProfileHero student={student} />

      <KpiCards kpi={profile.kpi} heatmap={profile.heatmap} dynamics={profile.dynamics} />

      {/* Tablar */}
      <div className="sticky top-0 z-20 -mx-1 px-1 py-1 print:hidden">
        <div className="flex items-center gap-2 rounded-2xl border border-[#EEF1F6] bg-white/90 p-1.5 shadow-[0_4px_20px_rgba(25,28,29,0.04)] backdrop-blur">
          <div className="flex flex-1 gap-1 overflow-x-auto">
            {TABS.map((item) => {
              const Icon = item.icon
              const isActive = tab === item.key
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => openTab(item.key)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition sm:px-6 ${
                    isActive ? 'bg-[#2F6BFF] text-white shadow-[0_6px_16px_rgba(47,107,255,0.25)]' : 'text-[#374151] hover:bg-[#F1F4FA]'
                  }`}
                >
                  <Icon size={17} />
                  {t(`studentProfile.${item.label}`)}
                </button>
              )
            })}
          </div>
          <div className="relative hidden shrink-0 sm:block">
            <CalendarDays size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#5A6A85]" />
            <select
              value={period}
              onChange={(event) => setPeriod(Number(event.target.value))}
              className="h-10 cursor-pointer appearance-none rounded-xl border border-[#E3E7EE] bg-white pl-9 pr-9 text-sm font-semibold text-[#191C1D] outline-none focus:border-[#2F6BFF]"
            >
              {PERIODS.map((item) => (
                <option key={item.value} value={item.value}>
                  {t(`studentProfile.${item.key}`)}
                </option>
              ))}
            </select>
            <ChevronDown size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#5A6A85]" />
          </div>
        </div>
      </div>

      {tab === 'overview' ? (
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 2xl:grid-cols-[1.3fr_1.25fr_1fr_1.1fr]">
            {heatmap}
            <DynamicsCard dynamics={profile.dynamics} period={period} onPeriod={setPeriod} compact />
            {battle}
            <RecentAchievementsCard achievements={profile.achievements} limit={3} onOpenAll={() => openTab('competitions')} />
          </div>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 xl:grid-cols-[1.45fr_1fr_1fr]">
            <div className="min-w-0 lg:col-span-2 xl:col-span-1">
              <LessonsSummaryCard
                subjects={profile.subjects}
                onOpenAll={() => openTab('lessons')}
                onOpenChapter={(chapterId) => {
                  setFocusChapterId(chapterId)
                  setTab('lessons')
                }}
              />
            </div>
            {radar}
            <WeakTopicsCard {...weakProps} compact />
          </div>
        </div>
      ) : null}

      {tab === 'lessons' ? (
        <>
          <LessonsCard key={focusChapterId || 'all'} subjects={profile.subjects} focusChapterId={focusChapterId} />
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            {radar}
            <WeakTopicsCard {...weakProps} />
          </div>
        </>
      ) : null}

      {tab === 'activity' ? (
        <>
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            {heatmap}
            {dynamics}
          </div>
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_1.4fr]">
            <WeekdayCard weekdayActivity={profile.weekday_activity} />
            <TimelineCard timeline={profile.timeline} limit={0} />
          </div>
        </>
      ) : null}

      {tab === 'competitions' ? (
        <>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 2xl:grid-cols-3">
            {battle}
            <LigaCard liga={profile.liga} />
            <WalletCard wallet={profile.wallet} diagnostics={profile.diagnostics} />
          </div>
          {achievements}
        </>
      ) : null}

      {tab === 'requests' ? <RequestsCard reports={profile.reports} helpRequests={profile.help_requests} /> : null}
    </div>
  )
}

export default TutorStudentProfile
