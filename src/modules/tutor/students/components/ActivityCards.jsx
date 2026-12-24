import { useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { CalendarDays, LineChart as LineIcon } from 'lucide-react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Card, CardTitle, EmptyText, shortDate } from './ui'

const parseDay = (iso) => {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(year, month - 1, day)
}

const HEAT_COLORS = ['#EEF2FA', '#CFDCFF', '#9DB8FF', '#5D8BFF', '#2F6BFF']

const levelFor = (value, max) => {
  if (!value) return 0
  const ratio = value / max
  if (ratio > 0.75) return 4
  if (ratio > 0.5) return 3
  if (ratio > 0.25) return 2
  return 1
}

export const HeatmapCard = ({ heatmap, activeDays30 }) => {
  const { t } = useTranslation()
  const [hovered, setHovered] = useState(null)
  const boxRef = useRef(null)

  // Ustunlar = haftalar (Dushanbadan boshlanadi), qatorlar = hafta kunlari
  const { weeks, months, max } = useMemo(() => {
    const result = []
    const monthLabels = []
    let week = []
    const firstDay = heatmap.length ? (parseDay(heatmap[0].date).getDay() + 6) % 7 : 0
    for (let i = 0; i < firstDay; i += 1) week.push(null)
    heatmap.forEach((day) => {
      week.push(day)
      if (week.length === 7) {
        result.push(week)
        week = []
      }
    })
    if (week.length) result.push([...week, ...Array(7 - week.length).fill(null)])

    let lastMonth = null
    result.forEach((days, index) => {
      const first = days.find(Boolean)
      if (!first) return
      const month = Number(first.date.split('-')[1]) - 1
      if (month !== lastMonth) {
        monthLabels.push({ index, month })
        lastMonth = month
      }
    })
    // Bir-biriga juda yaqin oy nomlari ustma-ust tushmasin (qisqa boshlang'ich oy tashlanadi)
    const spaced = monthLabels.filter((label, i) => !monthLabels[i + 1] || monthLabels[i + 1].index - label.index >= 3)
    return { weeks: result, months: spaced, max: Math.max(1, ...heatmap.map((day) => day.value)) }
  }, [heatmap])

  const weekdays = [0, 1, 2, 3, 4, 5, 6].map((index) => t(`studentProfile.wd${index}`))

  return (
    <Card className="flex h-full flex-col p-4">
      <CardTitle
        icon={<CalendarDays size={22} />}
        title={t('studentProfile.heatmapTitle')}
        sub={t('studentProfile.heatmapSub')}
        right={
          <span className="hidden items-center gap-1 text-[11px] text-[#7B8794] sm:flex">
            {t('studentProfile.less')}
            {HEAT_COLORS.map((color) => (
              <span key={color} className="h-3 w-3 rounded-[3px]" style={{ backgroundColor: color }} />
            ))}
            {t('studentProfile.more')}
          </span>
        }
      />

      <div ref={boxRef} className="relative mt-3 flex min-h-0 flex-1 items-center">
        {/* Kataklar ustun kengligiga moslashadi — gorizontal scroll kerak emas */}
        <div
          className="grid w-full max-w-[560px] gap-[3px]"
          style={{ gridTemplateColumns: `26px repeat(${weeks.length}, minmax(0, 1fr))` }}
        >
          {months.map((label) => (
            <span
              key={`m-${label.index}`}
              className="truncate whitespace-nowrap text-[10px] text-[#5A6A85]"
              style={{ gridColumn: `${label.index + 2} / span 4`, gridRow: 1 }}
            >
              {t(`studentProfile.m${label.month}`)}
            </span>
          ))}
          {weekdays.map((day, index) => (
            <span
              key={day}
              className="flex items-center text-[10px] leading-none text-[#5A6A85]"
              style={{ gridColumn: 1, gridRow: index + 2 }}
            >
              {day}
            </span>
          ))}
          {weeks.map((days, weekIndex) =>
            days.map((day, dayIndex) =>
              day ? (
                <span
                  key={day.date}
                  onMouseEnter={(event) => {
                    const box = event.currentTarget.getBoundingClientRect()
                    const parent = boxRef.current.getBoundingClientRect()
                    setHovered({ day, x: box.left - parent.left + box.width / 2, y: box.top - parent.top })
                  }}
                  onMouseLeave={() => setHovered(null)}
                  className="aspect-square w-full cursor-pointer rounded-[3px] transition hover:ring-2 hover:ring-[#191C1D]/40"
                  style={{
                    gridColumn: weekIndex + 2,
                    gridRow: dayIndex + 2,
                    backgroundColor: HEAT_COLORS[levelFor(day.value, max)]
                  }}
                />
              ) : null
            )
          )}
        </div>

        {hovered ? (
          <div
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg bg-[#191C1D] px-2.5 py-1.5 text-[11px] font-medium text-white shadow-lg"
            style={{ left: hovered.x, top: hovered.y - 6 }}
          >
            {t('studentProfile.heatTooltip', {
              date: shortDate(t, hovered.day.date),
              topics: hovered.day.topics,
              questions: hovered.day.questions,
              minutes: hovered.day.minutes
            })}
          </div>
        ) : null}
      </div>

      <p className="mt-2 text-xs font-medium text-[#7B8794]">
        {t('studentProfile.activeDays30', { count: activeDays30 })}
      </p>
    </Card>
  )
}

export const PERIODS = [
  { value: 7, key: 'period7' },
  { value: 30, key: 'period30' },
  { value: 90, key: 'period90' },
  { value: 0, key: 'periodAll' }
]

export const DynamicsCard = ({ dynamics, period, onPeriod, compact = false }) => {
  const { t } = useTranslation()

  const data = useMemo(() => {
    if (!period) return dynamics
    const from = new Date()
    from.setDate(from.getDate() - period)
    const fromIso = from.toISOString().slice(0, 10)
    return dynamics.filter((item) => item.date >= fromIso)
  }, [dynamics, period])

  const last = data[data.length - 1]

  return (
    <Card className="flex h-full flex-col p-4">
      <CardTitle
        icon={<LineIcon size={22} />}
        title={t('studentProfile.dynamicsTitle')}
        right={
          <div className="flex rounded-lg border border-[#E3E7EE] p-0.5">
            {PERIODS.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => onPeriod(item.value)}
                className={`whitespace-nowrap rounded-md px-2 py-1 text-xs font-semibold transition ${
                  period === item.value ? 'bg-[#2F6BFF] text-white' : 'text-[#5A6A85] hover:bg-[#F1F4FA]'
                }`}
              >
                {t(`studentProfile.${item.key}`)}
              </button>
            ))}
          </div>
        }
      />

      {data.length === 0 ? (
        <EmptyText>{t('studentProfile.noDynamics')}</EmptyText>
      ) : (
        <div className={`relative mt-3 flex-1 ${compact ? 'h-[128px] min-h-[128px]' : 'h-[220px] min-h-[170px]'}`}>
          {last ? (
            <span className="absolute right-2 top-0 z-10 rounded-md bg-[#2F6BFF] px-2 py-0.5 text-xs font-bold text-white">
              {Math.round(last.score)}%
            </span>
          ) : null}
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 16, right: 12, left: -18, bottom: 0 }}>
              <defs>
                <linearGradient id="dynamicsFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2F6BFF" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="#2F6BFF" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#EEF1F6" vertical={false} />
              <XAxis
                dataKey="date"
                tickFormatter={(value) => shortDate(t, value)}
                tick={{ fontSize: 11, fill: '#5A6A85' }}
                axisLine={false}
                tickLine={false}
                minTickGap={20}
              />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#5A6A85' }} axisLine={false} tickLine={false} />
              <Tooltip
                labelFormatter={(value) => shortDate(t, value)}
                formatter={(value) => [`${Math.round(value)}%`, t('studentProfile.avgScore')]}
                contentStyle={{ borderRadius: 12, border: '1px solid #EEF1F6', fontSize: 12 }}
              />
              <Area
                type="monotone"
                dataKey="score"
                stroke="#2F6BFF"
                strokeWidth={2.5}
                fill="url(#dynamicsFill)"
                dot={{ r: 3.5, fill: '#fff', stroke: '#2F6BFF', strokeWidth: 2 }}
                activeDot={{ r: 5 }}
                animationDuration={900}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  )
}

export const WeekdayCard = ({ weekdayActivity }) => {
  const { t } = useTranslation()
  const max = Math.max(1, ...weekdayActivity)

  return (
    <Card className="p-5">
      <CardTitle icon={<CalendarDays size={22} />} title={t('studentProfile.weeklyTitle')} sub={t('studentProfile.weeklySub')} />
      <div className="mt-4 flex h-36 items-end justify-between gap-2">
        {weekdayActivity.map((value, index) => (
          <div key={index} className="flex flex-1 flex-col items-center gap-1.5">
            <span className="text-[11px] font-semibold text-[#5A6A85]">{value}</span>
            <div className="flex h-24 w-full max-w-[34px] items-end overflow-hidden rounded-lg bg-[#F1F4FA]">
              <div
                className="w-full rounded-lg bg-gradient-to-t from-[#2F6BFF] to-[#7EA2FF] transition-all duration-700"
                style={{ height: `${(value / max) * 100}%` }}
              />
            </div>
            <span className="text-[11px] text-[#7B8794]">{t(`studentProfile.wd${index}`)}</span>
          </div>
        ))}
      </div>
    </Card>
  )
}
