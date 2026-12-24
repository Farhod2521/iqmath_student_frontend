import { useTranslation } from 'react-i18next'
import {
  Award,
  BookOpen,
  Coins,
  Gamepad2,
  Goal,
  HelpCircle,
  Lock,
  MessageCircleQuestion,
  Shield,
  Star,
  Stethoscope,
  Trophy,
  Wallet,
  Zap
} from 'lucide-react'
import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts'
import { Card, CardTitle, EmptyText, percentBadgeClass, timeAgo } from './ui'

// ================= Battle =================
export const BattleCard = ({ battle }) => {
  const { t } = useTranslation()
  const parts = [
    { key: 'wins', value: battle.wins, color: '#0D9F6E' },
    { key: 'losses', value: battle.losses, color: '#DC2626' },
    { key: 'draws', value: battle.draws, color: '#C2C9D6' }
  ]
  const hasGames = battle.matches > 0

  return (
    <Card className="flex h-full flex-col p-4">
      <CardTitle icon={<Gamepad2 size={22} />} title={t('studentProfile.battleTitle')} />
      {!hasGames ? (
        <EmptyText>{t('studentProfile.noBattle')}</EmptyText>
      ) : (
        <div className="mt-3 flex min-h-0 flex-1 flex-col justify-center gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-2xl font-extrabold leading-none tracking-tight text-[#191C1D]">
              {battle.is_placement ? t('studentProfile.placement') : `${battle.elo} ELO`}
            </p>
            <span className="inline-flex items-center gap-1 rounded-lg bg-[#FFF6DD] px-2 py-1 text-[11px] font-bold text-[#8A5A00]">
              <Trophy size={13} className="text-[#F5A70B]" />
              {t('studentProfile.best', { elo: battle.best_elo })}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative h-[78px] w-[78px] shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={parts.filter((part) => part.value)}
                    dataKey="value"
                    innerRadius={27}
                    outerRadius={38}
                    paddingAngle={2}
                    stroke="none"
                    animationDuration={900}
                  >
                    {parts
                      .filter((part) => part.value)
                      .map((part) => (
                        <Cell key={part.key} fill={part.color} />
                      ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-lg font-extrabold leading-tight text-[#191C1D]">{battle.matches}</span>
                <span className="text-[10px] text-[#7B8794]">{t('studentProfile.games')}</span>
              </div>
            </div>
            <ul className="flex min-w-0 flex-1 flex-col gap-1.5">
              {parts.map((part) => (
                <li key={part.key} className="flex items-center justify-between gap-2 text-[13px]">
                  <span className="flex min-w-0 items-center gap-2 truncate text-[#374151]">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: part.color }} />
                    {t(`studentProfile.${part.key}`)}
                  </span>
                  <span className="font-bold text-[#191C1D]">{part.value}</span>
                </li>
              ))}
            </ul>
          </div>
          {battle.win_streak ? (
            <p className="text-xs font-medium text-[#7B8794]">{t('studentProfile.winStreak', { count: battle.win_streak })}</p>
          ) : null}
        </div>
      )}
    </Card>
  )
}

// ================= Yutuqlar =================
const BADGE_GRADIENTS = [
  'from-[#4F86FF] to-[#1F4FE0]',
  'from-[#FF9F43] to-[#F0541C]',
  'from-[#FFD54A] to-[#F5A70B]',
  'from-[#FF6B6B] to-[#DC2626]',
  'from-[#A78BFA] to-[#6D28D9]',
  'from-[#34D399] to-[#059669]'
]
const BADGE_ICONS = [BookOpen, Zap, Star, Award, Shield, Trophy]

export const AchievementsCard = ({ achievements, compact = true }) => {
  const { t } = useTranslation()
  const earned = achievements.filter((item) => item.unlocked).length
  const list = compact ? achievements.slice(0, 10) : achievements

  return (
    <Card className="flex h-full flex-col p-5">
      <CardTitle
        icon={<Award size={22} />}
        iconClass="text-[#7C3AED]"
        title={t('studentProfile.achievementsTitle')}
        right={
          achievements.length ? (
            <span className="rounded-lg bg-[#F1E9FF] px-2.5 py-1 text-xs font-bold text-[#7C3AED]">
              {earned} / {achievements.length}
            </span>
          ) : null
        }
      />
      {list.length === 0 ? (
        <EmptyText>{t('studentProfile.noAchievements')}</EmptyText>
      ) : (
        <div className="mt-4 grid grid-cols-5 gap-3">
          {list.map((item, index) => {
            const Icon = BADGE_ICONS[index % BADGE_ICONS.length]
            return (
              <div key={item.id} className="group relative flex justify-center">
                <span
                  className={`flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl shadow-sm transition group-hover:-translate-y-0.5 group-hover:scale-105 ${
                    item.unlocked
                      ? `bg-gradient-to-br text-white ${BADGE_GRADIENTS[index % BADGE_GRADIENTS.length]}`
                      : 'bg-[#E9EDF3] text-[#A0A9B8]'
                  }`}
                >
                  {item.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.image}
                      alt={item.title}
                      className={`h-full w-full object-cover ${item.unlocked ? '' : 'opacity-40 grayscale'}`}
                    />
                  ) : item.unlocked ? (
                    <Icon size={22} />
                  ) : (
                    <Lock size={20} />
                  )}
                </span>
                <div className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 w-44 -translate-x-1/2 rounded-lg bg-[#191C1D] px-2.5 py-2 text-center text-[11px] text-white opacity-0 shadow-lg transition group-hover:opacity-100">
                  <p className="font-bold">{item.title}</p>
                  {item.description ? <p className="mt-0.5 text-white/70">{item.description}</p> : null}
                  <p className="mt-1 text-white/60">{item.unlocked ? item.awarded_at : t('studentProfile.locked')}</p>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </Card>
  )
}

// ================= So'nggi faoliyat =================
const TIMELINE_STYLES = {
  topic: { icon: BookOpen, className: 'bg-[#E3F8EE] text-[#0D9F6E]', dot: 'bg-[#0D9F6E]' },
  achievement: { icon: Award, className: 'bg-[#F1E9FF] text-[#7C3AED]', dot: 'bg-[#7C3AED]' },
  liga: { icon: Trophy, className: 'bg-[#FFF3DD] text-[#F08A1C]', dot: 'bg-[#F08A1C]' },
  battle: { icon: Gamepad2, className: 'bg-[#EAF0FF] text-[#2F6BFF]', dot: 'bg-[#2F6BFF]' }
}

const timelineText = (t, item) => {
  if (item.type === 'topic') return t('studentProfile.tlTopic', { name: item.name, score: item.score })
  if (item.type === 'achievement') return t('studentProfile.tlAchievement', { name: item.name })
  if (item.type === 'liga') return t('studentProfile.tlLiga', { week: item.week, score: item.score })
  if (item.result === 'win') return t('studentProfile.tlBattleWin', { diff: item.diff })
  if (item.result === 'loss') return t('studentProfile.tlBattleLoss', { diff: item.diff })
  return t('studentProfile.tlBattleDraw')
}

export const TimelineCard = ({ timeline, limit = 5 }) => {
  const { t } = useTranslation()
  const items = limit ? timeline.slice(0, limit) : timeline

  return (
    <Card className="flex h-full flex-col p-5">
      <CardTitle icon={<Zap size={22} />} title={t('studentProfile.timelineTitle')} />
      {items.length === 0 ? (
        <EmptyText>{t('studentProfile.noTimeline')}</EmptyText>
      ) : (
        <ol className="relative mt-3 flex flex-col gap-2.5 before:absolute before:bottom-3 before:left-[5px] before:top-3 before:w-px before:bg-[#E3E7EE]">
          {items.map((item, index) => {
            const style = TIMELINE_STYLES[item.type] || TIMELINE_STYLES.topic
            const Icon = style.icon
            return (
              <li key={`${item.type}-${item.at}-${index}`} className="relative flex items-center gap-2.5">
                <span className={`relative z-10 h-[11px] w-[11px] shrink-0 rounded-full ring-4 ring-white ${style.dot}`} />
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${style.className}`}>
                  <Icon size={16} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium text-[#191C1D]" title={timelineText(t, item)}>
                    {timelineText(t, item)}
                  </p>
                  <p className="text-[11px] text-[#8A94A6]">{timeAgo(t, item.at)}</p>
                </div>
              </li>
            )
          })}
        </ol>
      )}
    </Card>
  )
}

// ================= Liga =================
export const LigaCard = ({ liga }) => {
  const { t } = useTranslation()
  return (
    <Card className="flex h-full flex-col p-5">
      <CardTitle icon={<Trophy size={22} />} iconClass="text-[#F08A1C]" title={t('studentProfile.ligaTitle')} />
      {liga.length === 0 ? (
        <EmptyText>{t('studentProfile.noLiga')}</EmptyText>
      ) : (
        <ul className="mt-3 flex flex-col divide-y divide-[#F1F3F7]">
          {liga.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-3 py-2.5">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#191C1D]">
                  {item.week ? t('studentProfile.week', { n: item.week }) : '—'}
                  {item.season ? <span className="ml-1.5 text-xs font-normal text-[#8A94A6]">{item.season}</span> : null}
                </p>
                <p className="text-xs text-[#8A94A6]">
                  {item.date} · {item.correct}/{item.total}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-[#191C1D]">
                  {item.score}/{item.max_score}
                </span>
                <span className={`rounded-lg px-2 py-0.5 text-xs font-bold ${percentBadgeClass(item.percent)}`}>
                  {Math.round(item.percent)}%
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

// ================= Hamyon va diagnostika =================
export const WalletCard = ({ wallet, diagnostics }) => {
  const { t } = useTranslation()
  const items = [
    { key: 'score', icon: <Star size={16} />, className: 'bg-[#EAF0FF] text-[#2F6BFF]' },
    { key: 'coin', icon: <Coins size={16} />, className: 'bg-[#FFF3DD] text-[#F08A1C]' },
    { key: 'gol', icon: <Goal size={16} />, className: 'bg-[#E3F8EE] text-[#0D9F6E]' },
    { key: 'som', icon: <Wallet size={16} />, className: 'bg-[#F1E9FF] text-[#7C3AED]' }
  ]

  return (
    <Card className="flex h-full flex-col p-5">
      <CardTitle icon={<Wallet size={22} />} title={t('studentProfile.walletTitle')} />
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        {items.map((item) => (
          <div key={item.key} className="flex items-center gap-2.5 rounded-xl border border-[#EEF1F6] p-2.5">
            <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${item.className}`}>{item.icon}</span>
            <div>
              <p className="text-base font-extrabold leading-tight text-[#191C1D]">
                {Number(wallet[item.key] || 0).toLocaleString('ru-RU')}
              </p>
              <p className="text-[11px] text-[#7B8794]">{t(`studentProfile.${item.key}`)}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 border-t border-[#F1F3F7] pt-3">
        <p className="flex items-center gap-1.5 text-sm font-bold text-[#191C1D]">
          <Stethoscope size={16} className="text-[#2F6BFF]" />
          {t('studentProfile.diagnosticsTitle')}
        </p>
        {diagnostics.count ? (
          <>
            <p className="mt-1.5 text-sm text-[#374151]">
              {t('studentProfile.diagnosticsProgress', { from: diagnostics.first_level, to: diagnostics.last_level })}
            </p>
            <p className="text-xs text-[#8A94A6]">{t('studentProfile.diagnosticsCount', { count: diagnostics.count })}</p>
          </>
        ) : (
          <p className="mt-1.5 text-sm text-[#8A94A6]">{t('studentProfile.noDiagnostics')}</p>
        )}
      </div>
    </Card>
  )
}

// ================= Murojaatlar =================
export const RequestsCard = ({ reports, helpRequests }) => {
  const { t } = useTranslation()

  const Status = ({ done, label }) => (
    <span
      className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-bold ${
        done ? 'bg-[#E3F8EE] text-[#0D9F6E]' : 'bg-[#FFF3DD] text-[#E58A00]'
      }`}
    >
      {label}
    </span>
  )

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
      <Card className="p-5">
        <CardTitle
          icon={<MessageCircleQuestion size={22} />}
          iconClass="text-[#DC2626]"
          title={t('studentProfile.reportsTitle')}
        />
        {reports.length === 0 ? (
          <EmptyText>{t('studentProfile.noReports')}</EmptyText>
        ) : (
          <ul className="mt-3 flex flex-col divide-y divide-[#F1F3F7]">
            {reports.map((item) => (
              <li key={item.id} className="flex items-start justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#191C1D]">{item.topic || '—'}</p>
                  {item.message ? <p className="line-clamp-2 text-xs text-[#5A6A85]">{item.message}</p> : null}
                  <p className="text-[11px] text-[#8A94A6]">{item.date}</p>
                </div>
                <Status
                  done={item.status === 'answered'}
                  label={item.status === 'answered' ? t('studentProfile.answered') : t('studentProfile.pending')}
                />
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card className="p-5">
        <CardTitle icon={<HelpCircle size={22} />} title={t('studentProfile.helpTitle')} />
        {helpRequests.length === 0 ? (
          <EmptyText>{t('studentProfile.noReports')}</EmptyText>
        ) : (
          <ul className="mt-3 flex flex-col divide-y divide-[#F1F3F7]">
            {helpRequests.map((item) => (
              <li key={item.id} className="flex items-start justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#191C1D]">{item.subject || '—'}</p>
                  {item.comment ? <p className="line-clamp-2 text-xs text-[#5A6A85]">{item.comment}</p> : null}
                  <p className="text-[11px] text-[#8A94A6]">{item.date}</p>
                </div>
                <Status done={['answered', 'closed'].includes(item.status)} label={item.status_label} />
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}

// ================= So'nggi yutuqlar =================
// Medal rangiga mos fon (shart turi bo'yicha)
const RECENT_THEMES = {
  topics_completed: '#E3ECFF',
  correct_answers: '#D9F6EC',
  streak_days: '#FFE6D6',
  active_days_30: '#DBF1FD',
  subject_mastery: '#ECE4FF',
  diagnostics_taken: '#D8F5F6',
  diagnostic_score: '#D8F5F6'
}

export const RecentAchievementsCard = ({ achievements, limit = 4, onOpenAll }) => {
  const { t } = useTranslation()
  const earned = achievements.filter((item) => item.unlocked)
  const list = earned.slice(0, limit)

  return (
    <Card className="flex h-full flex-col p-4">
      <CardTitle
        icon={<Award size={22} />}
        iconClass="text-[#7C3AED]"
        title={t('studentProfile.recentAchievements')}
        right={
          achievements.length ? (
            <button
              type="button"
              onClick={onOpenAll}
              className="rounded-lg bg-[#F1E9FF] px-2.5 py-1 text-xs font-bold text-[#7C3AED] transition hover:bg-[#E6DAFF]"
            >
              {earned.length} / {achievements.length}
            </button>
          ) : null
        }
      />
      {list.length === 0 ? (
        <EmptyText>{t('studentProfile.noRecentAchievements')}</EmptyText>
      ) : (
        <div className="mt-2.5 flex flex-col gap-0.5">
          {list.map((item) => (
            <div key={item.id} className="flex items-center gap-3 rounded-xl px-1 py-1 transition hover:bg-[#F8FAFF]">
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                style={{ backgroundColor: RECENT_THEMES[item.condition_type] || '#FFF1D2' }}
              >
                {item.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.image} alt={item.title} className="h-9 w-9 object-contain drop-shadow-[0_3px_5px_rgba(15,23,42,0.18)]" />
                ) : (
                  <Trophy size={22} className="text-[#F59E0B]" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-[#191C1D]">{item.title}</p>
                <p className="truncate text-xs text-[#5A6A85]">{item.description}</p>
              </div>
              <span className="shrink-0 text-[11px] font-medium text-[#8A94A6]">
                {item.awarded_iso ? timeAgo(t, item.awarded_iso) : item.awarded_at}
              </span>
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}
