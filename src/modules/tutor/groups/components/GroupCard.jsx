import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ArrowRight, MoreVertical, Pencil, Trash2, TrendingUp, Users, Users2 } from 'lucide-react'

const CARD_THEMES = [
  { icon: 'bg-[#EAF0FF] text-[#2F6BFF]', button: 'bg-[#EAF0FF] text-[#2F6BFF] hover:bg-[#DCE6FF]', glow: '#2F6BFF' },
  { icon: 'bg-[#F1E9FF] text-[#7C3AED]', button: 'bg-[#F1E9FF] text-[#6D28D9] hover:bg-[#E6DAFF]', glow: '#7C3AED' },
  { icon: 'bg-[#E7F8EF] text-[#0D875E]', button: 'bg-[#E7F8EF] text-[#0D875E] hover:bg-[#D5F2E3]', glow: '#0D875E' },
  { icon: 'bg-[#FFF3DD] text-[#E58A00]', button: 'bg-[#FFF3DD] text-[#C27400] hover:bg-[#FFEAC2]', glow: '#F59E0B' },
  { icon: 'bg-[#FCE7F3] text-[#DB2777]', button: 'bg-[#FCE7F3] text-[#BE185D] hover:bg-[#FAD5EA]', glow: '#DB2777' }
]

const scoreBadgeFor = (percent) => {
  if (percent >= 75) return 'bg-[#E7F8EF] text-[#16A34A]'
  if (percent >= 50) return 'bg-[#EAF0FF] text-[#2F6BFF]'
  return 'bg-[#FFF3DD] text-[#E58A00]'
}

const GroupCard = ({ group, index, onOpen, onEdit, onDelete, showDescription = true }) => {
  const { t } = useTranslation()
  const averagePercent = Math.round(group.average_score || 0)
  const theme = CARD_THEMES[index % CARD_THEMES.length]
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    if (!isMenuOpen) return undefined

    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isMenuOpen])

  return (
    <div className="group/card relative flex flex-col rounded-2xl border border-[#EEF1F6] bg-white shadow-[0_4px_20px_rgba(25,28,29,0.04)] transition hover:-translate-y-0.5 hover:border-[#D7E2FF] hover:shadow-[0_10px_30px_rgba(47,107,255,0.10)]">
      {/* dekorativ yorug'lik */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
        <span
          className="absolute -bottom-16 -right-10 h-40 w-40 rounded-full opacity-[0.07] blur-2xl"
          style={{ backgroundColor: theme.glow }}
        />
      </div>

      <div className="relative flex items-start gap-3.5 p-5">
        <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${theme.icon}`}>
          <Users2 size={26} />
        </span>

        <div className="min-w-0 flex-1 pt-0.5">
          <h3 className="truncate text-lg font-extrabold text-[#191C1D]">{group.name}</h3>
          {showDescription ? (
            <p className="mt-1 line-clamp-1 text-sm text-[#7B8794]">
              {group.description || t('tutorGroups.noDescription')}
            </p>
          ) : (
            <p className="mt-1 text-sm text-[#7B8794]">{group.created_at}</p>
          )}
        </div>

        <div className="relative -mr-1.5 -mt-1" ref={menuRef}>
          <button
            type="button"
            onClick={() => setIsMenuOpen((previous) => !previous)}
            className="rounded-lg p-1.5 text-[#5A6A85] transition hover:bg-[#F6F8FB] hover:text-[#191C1D]"
          >
            <MoreVertical size={18} />
          </button>

          {isMenuOpen ? (
            <div className="absolute right-0 top-full z-20 mt-1 w-44 overflow-hidden rounded-xl border border-[#F0F0F0] bg-white py-1 shadow-lg">
              <button
                type="button"
                onClick={() => {
                  setIsMenuOpen(false)
                  onEdit(group)
                }}
                className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-sm font-medium text-[#191C1D] transition hover:bg-[#F6F8FB]"
              >
                <Pencil size={15} className="text-[#2F6BFF]" />
                {t('tutorGroups.edit')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsMenuOpen(false)
                  onDelete(group)
                }}
                className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-sm font-medium text-[#DC2626] transition hover:bg-[#FEF2F2]"
              >
                <Trash2 size={15} />
                {t('tutorGroups.delete')}
              </button>
            </div>
          ) : null}
        </div>
      </div>

      <div className="relative mx-5 flex items-center justify-between gap-2 border-t border-[#F1F3F7] py-4">
        <span className="inline-flex min-w-0 items-center gap-3">
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-medium text-[#374151]">
            <Users size={17} className="text-[#7B8794]" />
            {t('tutorGroups.studentsShort', { count: group.student_count || 0 })}
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold ${scoreBadgeFor(averagePercent)}`}
            title={t('tutorGroups.averageScore')}
          >
            <TrendingUp size={13} />
            {averagePercent}%
          </span>
        </span>
        <button
          type="button"
          onClick={() => onOpen(group)}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-bold transition ${theme.button}`}
        >
          {t('tutorGroups.open')}
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  )
}

export default GroupCard
