import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { ArrowDown, ArrowUp, BadgeCheck, BarChart3, Clock3, Flame, Layers, Trophy } from 'lucide-react'
import { formatDuration } from './ui'

// Har bir karta o'z rangida: yuqorisi oq, pastga qarab rangli, ostida to'lqin
const THEMES = {
  blue: { tint: '#E3ECFF', wave: '#B9CDFF', main: '#2F6BFF' },
  amber: { tint: '#FFF1D6', wave: '#FFD88F', main: '#F59E0B' },
  violet: { tint: '#EEE7FF', wave: '#CDB8FF', main: '#7C3AED' },
  green: { tint: '#DDF7E7', wave: '#A8E9C2', main: '#16A34A' },
  orange: { tint: '#FFE8D9', wave: '#FFC59C', main: '#F97316' }
}

const Wave = ({ color }) => (
  <svg
    className="pointer-events-none absolute inset-x-0 bottom-0 h-16 w-full"
    viewBox="0 0 300 64"
    preserveAspectRatio="none"
    aria-hidden
  >
    <path d="M0 64 L0 44 C 60 30, 110 52, 170 40 S 260 10, 300 4 L300 64 Z" fill={color} opacity="0.35" />
    <path d="M0 64 L0 54 C 70 44, 130 60, 200 46 S 270 24, 300 20 L300 64 Z" fill={color} opacity="0.45" />
  </svg>
)

const Shell = ({ theme, delay, children }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.35, delay }}
    whileHover={{ y: -3 }}
    className="relative min-h-[124px] overflow-hidden rounded-3xl border-4 border-white px-4 pb-5 pt-4 shadow-[0_8px_28px_-10px_rgba(31,41,55,0.18)] ring-1 ring-[#EEF1F6]"
    style={{ background: `linear-gradient(170deg, #FFFFFF 0%, #FFFFFF 30%, ${theme.tint} 100%)` }}
  >
    <Wave color={theme.wave} />
    <div className="relative">{children}</div>
  </motion.div>
)

// "3D" ko'rinishdagi ikonka: rangli to'ldirish + soya
const Icon3D = ({ icon: Icon, fill, stroke, shadow }) => (
  <span className="relative flex h-12 w-12 shrink-0 items-center justify-center">
    <span className="absolute inset-1 rounded-full opacity-40 blur-md" style={{ backgroundColor: fill }} />
    <Icon
      size={44}
      strokeWidth={1.8}
      className="relative"
      style={{ color: stroke, fill, filter: `drop-shadow(0 6px 8px ${shadow})` }}
    />
  </span>
)

const Bar = ({ percent, color, track }) => (
  <div className="mt-3 h-2.5 overflow-hidden rounded-full" style={{ backgroundColor: track }}>
    <motion.div
      initial={{ width: 0 }}
      animate={{ width: `${Math.min(100, Math.max(0, percent))}%` }}
      transition={{ duration: 0.9, ease: 'easeOut' }}
      className="h-full rounded-full"
      style={{ background: color }}
    />
  </div>
)

const Text = ({ value, label, extra }) => (
  <div className="min-w-0 flex-1">
    <div className="flex flex-wrap items-center gap-1.5">
      <p className="text-2xl font-extrabold leading-tight text-[#0B1B3F]">{value}</p>
      {extra}
    </div>
    <p className="mt-0.5 text-[13px] font-medium leading-snug text-[#374151]">{label}</p>
  </div>
)

const ProgressRing = ({ percent }) => {
  const radius = 23
  const circumference = 2 * Math.PI * radius
  return (
    <span className="relative flex h-[64px] w-[64px] shrink-0 items-center justify-center">
      <svg viewBox="0 0 60 60" className="h-full w-full -rotate-90">
        <circle cx="30" cy="30" r={radius} fill="none" stroke="#DCE6FF" strokeWidth="7" />
        <motion.circle
          cx="30"
          cy="30"
          r={radius}
          fill="none"
          stroke="#1F5BFF"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference * (1 - Math.min(100, percent) / 100) }}
          transition={{ duration: 1.1, ease: 'easeOut' }}
        />
      </svg>
      <span className="absolute text-sm font-extrabold text-[#0B1B3F]">{Math.round(percent)}%</span>
    </span>
  )
}

const KpiCards = ({ kpi }) => {
  const { t } = useTranslation()
  const trend = kpi.average_trend
  const total = kpi.total_topics || 0
  const streakDots = 7

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
      {/* Umumiy o'zlashtirish */}
      <Shell theme={THEMES.blue} delay={0}>
        <div className="flex items-center gap-3">
          <ProgressRing percent={kpi.mastery_percent} />
          <p className="min-w-0 flex-1 text-[15px] font-extrabold leading-snug text-[#0B1B3F]">
            {t('studentProfile.kpiMastery')}
          </p>
        </div>
        <BarChart3 size={34} strokeWidth={2.4} className="absolute -bottom-3 right-0 text-[#7EA2FF] opacity-80" />
      </Shell>

      {/* O'rtacha ball */}
      <Shell theme={THEMES.amber} delay={0.04}>
        <div className="flex items-center gap-3">
          <Icon3D icon={Trophy} fill="#FFC531" stroke="#D97706" shadow="rgba(217,119,6,0.35)" />
          <Text
            value={Math.round(kpi.average_score)}
            label={t('studentProfile.kpiAverage')}
            extra={
              trend !== null && trend !== undefined ? (
                <span
                  className={`inline-flex items-center gap-0.5 rounded-lg px-2 py-0.5 text-xs font-bold ${
                    trend >= 0 ? 'bg-[#DDF7E7] text-[#15803D]' : 'bg-[#FDECEC] text-[#DC2626]'
                  }`}
                >
                  {trend >= 0 ? <ArrowUp size={12} strokeWidth={3} /> : <ArrowDown size={12} strokeWidth={3} />}
                  {Math.abs(Math.round(trend))}%
                </span>
              ) : null
            }
          />
        </div>
      </Shell>

      {/* Ishlangan mavzular */}
      <Shell theme={THEMES.violet} delay={0.08}>
        <div className="flex items-center gap-3">
          <Icon3D icon={Layers} fill="#A78BFA" stroke="#6D28D9" shadow="rgba(109,40,217,0.35)" />
          <Text
            value={
              <>
                {kpi.attempted_topics}
                <span className="text-lg font-bold text-[#7B8794]"> / {total}</span>
              </>
            }
            label={t('studentProfile.kpiTopics')}
          />
        </div>
        <Bar
          percent={total ? (kpi.attempted_topics / total) * 100 : 0}
          color="linear-gradient(90deg, #7C3AED, #5B21B6)"
          track="#E4DAFF"
        />
      </Shell>

      {/* O'zlashtirilgan mavzular */}
      <Shell theme={THEMES.green} delay={0.12}>
        <div className="flex items-center gap-3">
          <Icon3D icon={BadgeCheck} fill="#22C55E" stroke="#FFFFFF" shadow="rgba(22,163,74,0.4)" />
          <Text value={kpi.mastered_topics} label={t('studentProfile.kpiMastered')} />
        </div>
        <Bar
          percent={kpi.attempted_topics ? (kpi.mastered_topics / kpi.attempted_topics) * 100 : 0}
          color="linear-gradient(90deg, #22C55E, #16A34A)"
          track="#CDEFD9"
        />
      </Shell>

      {/* Ketma-ket faollik */}
      <Shell theme={THEMES.orange} delay={0.16}>
        <div className="flex items-center gap-3">
          <Icon3D icon={Flame} fill="#FB923C" stroke="#EA580C" shadow="rgba(234,88,12,0.4)" />
          <Text value={t('studentProfile.days', { count: kpi.streak_days })} label={t('studentProfile.kpiStreak')} />
        </div>
        <div className="mt-3 flex gap-1.5">
          {Array.from({ length: streakDots }).map((_, index) => (
            <motion.span
              key={index}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.3 + index * 0.05 }}
              className={`h-4 w-4 rounded-[5px] ${index < Math.min(kpi.streak_days, streakDots) ? 'bg-gradient-to-br from-[#FB923C] to-[#EA580C]' : 'bg-[#FFDCC4]'}`}
            />
          ))}
        </div>
      </Shell>

      {/* Sarflangan vaqt */}
      <Shell theme={THEMES.violet} delay={0.2}>
        <div className="flex items-center gap-3">
          <Icon3D icon={Clock3} fill="#8B5CF6" stroke="#FFFFFF" shadow="rgba(124,58,237,0.4)" />
          <Text value={formatDuration(t, kpi.total_duration_seconds)} label={t('studentProfile.kpiTime')} />
        </div>
      </Shell>
    </div>
  )
}

export default KpiCards
