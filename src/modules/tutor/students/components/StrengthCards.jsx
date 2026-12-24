import { useTranslation } from 'react-i18next'
import { Crosshair, Lightbulb, Radar as RadarIcon, Star } from 'lucide-react'
import { PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer, Tooltip } from 'recharts'
import { Card, CardTitle, EmptyText, percentBadgeClass } from './ui'

const shorten = (text, max = 14) => (text && text.length > max ? `${text.slice(0, max - 1)}…` : text)

const RadarTick = ({ x, y, payload, textAnchor, data }) => {
  const item = data[payload.index] || {}
  return (
    <text x={x} y={y} textAnchor={textAnchor} className="fill-[#374151] text-[11px]">
      <tspan x={x} dy="-2">
        {shorten(item.name)}
      </tspan>
      <tspan x={x} dy="13" className="fill-[#7B8794]">
        ({Math.round(item.percent || 0)}%)
      </tspan>
    </text>
  )
}

export const RadarCard = ({ radar }) => {
  const { t } = useTranslation()
  const data = radar.map((item, index) => ({ ...item, index }))

  return (
    <Card className="flex h-full flex-col p-5">
      <CardTitle icon={<RadarIcon size={22} />} title={t('studentProfile.strengthsTitle')} />
      {data.length < 3 ? (
        <EmptyText>{t('studentProfile.noRadar')}</EmptyText>
      ) : (
        <div className="mt-1 h-[240px] min-h-[180px] flex-1">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={data} outerRadius="58%" margin={{ top: 8, right: 36, bottom: 8, left: 36 }}>
              <PolarGrid stroke="#E3E7EE" />
              <PolarAngleAxis dataKey="name" tick={<RadarTick data={data} />} />
              <Tooltip
                formatter={(value) => [`${Math.round(value)}%`]}
                labelFormatter={(_, payload) => payload?.[0]?.payload?.name}
                contentStyle={{ borderRadius: 12, border: '1px solid #EEF1F6', fontSize: 12 }}
              />
              <Radar
                dataKey="percent"
                stroke="#2F6BFF"
                strokeWidth={2}
                fill="#2F6BFF"
                fillOpacity={0.25}
                dot={{ r: 3, fill: '#2F6BFF' }}
                animationDuration={900}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  )
}

const TopicList = ({ items }) => (
  <ol className="mt-3 flex flex-col divide-y divide-[#F1F3F7]">
    {items.map((item, index) => (
      <li key={item.topic_id} className="flex items-center justify-between gap-3 py-2.5">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-[#191C1D]" title={item.name}>
            {index + 1}. {item.name}
          </p>
          {item.chapter ? <p className="truncate text-xs text-[#8A94A6]">{item.chapter}</p> : null}
        </div>
        <span className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-bold ${percentBadgeClass(item.score)}`}>
          {Math.round(item.score)}%
        </span>
      </li>
    ))}
  </ol>
)

export const WeakTopicsCard = ({ weak, strong, recommendation, compact = false }) => {
  const { t } = useTranslation()

  return (
    <Card className="flex h-full flex-col p-5">
      <CardTitle icon={<Crosshair size={22} />} iconClass="text-[#DC2626]" title={t('studentProfile.weakTitle')} />
      {weak.length ? (
        <TopicList items={compact ? weak.slice(0, 3) : weak} />
      ) : (
        <EmptyText>{t('studentProfile.noWeak')}</EmptyText>
      )}

      {recommendation ? (
        <div className="mt-auto pt-3">
        <div className="flex gap-2.5 rounded-xl bg-[#EEF3FF] p-3 text-[13px] font-medium leading-snug text-[#1E3A8A]">
          <Lightbulb size={18} className="mt-0.5 shrink-0 text-[#F5A70B]" />
          <span className="min-w-0 break-words">
            {t('studentProfile.recommendation', {
              topic: recommendation.topic,
              attempts: recommendation.attempts,
              score: Math.round(recommendation.score)
            })}
          </span>
        </div>
        </div>
      ) : null}

      {!compact && strong.length ? (
        <div className="mt-4 border-t border-[#F1F3F7] pt-3">
          <p className="flex items-center gap-1.5 text-sm font-bold text-[#0D9F6E]">
            <Star size={15} />
            {t('studentProfile.strongTitle')}
          </p>
          <TopicList items={strong.slice(0, 3)} />
        </div>
      ) : null}
    </Card>
  )
}
