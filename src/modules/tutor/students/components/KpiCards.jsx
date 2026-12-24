import { useTranslation } from 'react-i18next'
import { ArrowDown, ArrowUp, BookOpen, CircleCheck, Clock3, Flame, Trophy } from 'lucide-react'
import { formatDuration, Sparkline } from './ui'

const KpiCard = ({ icon, iconClass, value, label, extra, spark, sparkColor }) => (
  <div className="flex items-center gap-3 rounded-2xl border border-[#EEF1F6] bg-white px-4 py-3 shadow-[0_4px_20px_rgba(25,28,29,0.04)] transition hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(47,107,255,0.08)]">
    {icon ? (
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconClass}`}>{icon}</span>
    ) : null}
    <div className="min-w-0 flex-1">
      <div className="flex flex-wrap items-center gap-1.5">
        <p className="text-xl font-extrabold leading-tight text-[#191C1D] sm:text-2xl">{value}</p>
        {extra}
      </div>
      <p className="mt-0.5 text-xs font-medium leading-snug text-[#5A6A85]">{label}</p>
    </div>
    {spark ? <Sparkline values={spark} color={sparkColor} /> : null}
  </div>
)

const ProgressRing = ({ percent }) => {
  const radius = 22
  const circumference = 2 * Math.PI * radius
  const offset = circumference * (1 - Math.min(100, percent) / 100)
  return (
    <span className="relative flex h-14 w-14 shrink-0 items-center justify-center">
      <svg viewBox="0 0 56 56" className="h-14 w-14 -rotate-90">
        <circle cx="28" cy="28" r={radius} fill="none" stroke="#EAF0FF" strokeWidth="6" />
        <circle
          cx="28"
          cy="28"
          r={radius}
          fill="none"
          stroke="#2F6BFF"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-[stroke-dashoffset] duration-1000"
        />
      </svg>
      <span className="absolute text-[13px] font-extrabold text-[#191C1D]">{Math.round(percent)}%</span>
    </span>
  )
}

const KpiCards = ({ kpi, heatmap, dynamics }) => {
  const { t } = useTranslation()

  // Sparkline'lar: oxirgi 14 kunlik faollik va oxirgi natijalar
  const lastDays = heatmap.slice(-14)
  const activitySpark = lastDays.map((day) => day.value)
  const topicsSpark = lastDays.map((day) => day.topics)
  const minutesSpark = lastDays.map((day) => day.minutes)
  const scoreSpark = dynamics.slice(-10).map((item) => item.score)
  const masteredSpark = scoreSpark.map((score) => (score >= 80 ? 1 : 0)).reduce((acc, value) => {
    acc.push((acc[acc.length - 1] || 0) + value)
    return acc
  }, [])

  const trend = kpi.average_trend

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
      <div className="flex items-center gap-3 rounded-2xl border border-[#EEF1F6] bg-white px-4 py-3 shadow-[0_4px_20px_rgba(25,28,29,0.04)]">
        <ProgressRing percent={kpi.mastery_percent} />
        <p className="min-w-0 flex-1 text-sm font-bold leading-snug text-[#191C1D]">{t('studentProfile.kpiMastery')}</p>
        <Sparkline values={activitySpark} color="#2F6BFF" />
      </div>

      <KpiCard
        icon={<Trophy size={24} />}
        iconClass="bg-[#FFF3DD] text-[#F08A1C]"
        value={Math.round(kpi.average_score)}
        label={t('studentProfile.kpiAverage')}
        extra={
          trend !== null && trend !== undefined ? (
            <span
              className={`inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[11px] font-bold ${
                trend >= 0 ? 'bg-[#E3F8EE] text-[#0D9F6E]' : 'bg-[#FDECEC] text-[#DC2626]'
              }`}
            >
              {trend >= 0 ? <ArrowUp size={11} /> : <ArrowDown size={11} />}
              {Math.abs(Math.round(trend))}%
            </span>
          ) : null
        }
        spark={scoreSpark}
        sparkColor="#0D9F6E"
      />

      <KpiCard
        icon={<BookOpen size={24} />}
        iconClass="bg-[#F1E9FF] text-[#7C3AED]"
        value={
          <>
            {kpi.attempted_topics}
            <span className="text-base font-bold text-[#7B8794]"> / {kpi.total_topics}</span>
          </>
        }
        label={t('studentProfile.kpiTopics')}
        spark={topicsSpark}
        sparkColor="#7C3AED"
      />

      <KpiCard
        icon={<CircleCheck size={24} />}
        iconClass="bg-[#E3F8EE] text-[#0D9F6E]"
        value={kpi.mastered_topics}
        label={t('studentProfile.kpiMastered')}
        spark={masteredSpark}
        sparkColor="#0D9F6E"
      />

      <KpiCard
        icon={<Flame size={24} />}
        iconClass="bg-[#FFF3DD] text-[#F08A1C]"
        value={t('studentProfile.days', { count: kpi.streak_days })}
        label={t('studentProfile.kpiStreak')}
        spark={activitySpark}
        sparkColor="#F08A1C"
      />

      <KpiCard
        icon={<Clock3 size={24} />}
        iconClass="bg-[#F1E9FF] text-[#7C3AED]"
        value={formatDuration(t, kpi.total_duration_seconds)}
        label={t('studentProfile.kpiTime')}
        spark={minutesSpark}
        sparkColor="#7C3AED"
      />
    </div>
  )
}

export default KpiCards
