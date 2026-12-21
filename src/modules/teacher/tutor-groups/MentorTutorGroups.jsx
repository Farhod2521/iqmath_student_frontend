import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-hot-toast'
import { get } from 'lodash'
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Filter,
  House,
  Info,
  LayoutGrid,
  Layers,
  List,
  MoreHorizontal,
  Search,
  Users,
  UsersRound
} from 'lucide-react'
import { useGetQuery } from '@/hooks'
import { KEYS } from '@/constants/key'
import { URLS } from '@/constants/url'
import { formatPhone, initialsOf } from '@/modules/tutor/groups/utils'

export const MENTOR_TUTOR_GROUPS_PATH = '/dashboard/teacher/tutor-groups'

const AVATAR_TONES = [
  { bg: '#EEF0FF', fg: '#4F46E5' },
  { bg: '#E3F8EE', fg: '#10B981' },
  { bg: '#FFF1E0', fg: '#F97316' },
  { bg: '#FFE6EF', fg: '#E11D48' },
  { bg: '#E0F4FC', fg: '#0EA5E9' },
  { bg: '#F1E8FF', fg: '#9333EA' }
]

const SORTS = ['groups', 'students', 'occupancy', 'name']

const matches = (value, query) => String(value || '').toLowerCase().includes(query)

// Kartalarning o'ng pastidagi bezak to'lqini
const Wave = ({ color, opacity = 0.18 }) => (
  <svg
    viewBox="0 0 160 70"
    preserveAspectRatio="none"
    className="pointer-events-none absolute bottom-0 right-0 h-[70%] w-[55%]"
    aria-hidden="true"
  >
    <path
      d="M0 70 C 30 66, 45 48, 70 52 S 105 30, 120 34 S 145 4, 160 0 L160 70 Z"
      fill={color}
      fillOpacity={opacity}
    />
    <path
      d="M0 70 C 30 66, 45 48, 70 52 S 105 30, 120 34 S 145 4, 160 0"
      fill="none"
      stroke={color}
      strokeOpacity={opacity * 2}
      strokeWidth="2"
    />
  </svg>
)

const StatCard = ({ icon, value, label, tone }) => {
  const isPrimary = tone === 'primary'
  const tones = {
    primary: { card: 'bg-gradient-to-br from-[#2F6BFF] to-[#1D4ED8] text-white', icon: 'bg-white/15 text-white', wave: '#FFFFFF' },
    purple: { card: 'bg-[#F5F2FF] border border-[#ECE6FF]', icon: 'bg-[#E8E0FF] text-[#6D4AFF]', wave: '#8B6CFF' },
    orange: { card: 'bg-[#FFF7EE] border border-[#FFEBD6]', icon: 'bg-[#FFE7CC] text-[#F97316]', wave: '#FDBA74' },
    green: { card: 'bg-[#EFFBF4] border border-[#D9F5E4]', icon: 'bg-[#D6F5E3] text-[#16A34A]', wave: '#4ADE80' }
  }
  const style = tones[tone]

  return (
    <div className={`relative overflow-hidden rounded-2xl p-4 shadow-sm sm:p-5 ${style.card}`}>
      <Wave color={style.wave} opacity={isPrimary ? 0.16 : 0.22} />
      <div className="relative flex items-center gap-3 sm:gap-4">
        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full sm:h-12 sm:w-12 ${style.icon}`}>
          {icon}
        </span>
        <div className="min-w-0">
          <p className={`text-2xl font-extrabold leading-tight sm:text-[28px] ${isPrimary ? 'text-white' : 'text-[#191C1D]'}`}>
            {value}
          </p>
          <p className={`truncate text-xs font-medium sm:text-sm ${isPrimary ? 'text-white/85' : 'text-[#5A6A85]'}`}>
            {label}
          </p>
        </div>
      </div>
    </div>
  )
}

const TutorAvatar = ({ name, index, size = 'h-11 w-11' }) => {
  const tone = AVATAR_TONES[index % AVATAR_TONES.length]
  return (
    <span
      className={`flex ${size} shrink-0 items-center justify-center rounded-xl text-sm font-extrabold`}
      style={{ backgroundColor: tone.bg, color: tone.fg }}
    >
      {initialsOf(name)}
    </span>
  )
}

const GroupsPill = ({ count }) => {
  const { t } = useTranslation()
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#EEF3FF] px-2.5 py-1.5 text-xs font-bold text-[#2B5BEA]">
      <Layers size={14} />
      {t('mentorTutorGroups.groupsCount', { count })}
    </span>
  )
}

const StudentsPill = ({ count }) => {
  const { t } = useTranslation()
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#ECFBF2] px-2.5 py-1.5 text-xs font-bold text-[#15803D]">
      <UsersRound size={14} />
      {t('mentorTutorGroups.studentsCount', { count })}
    </span>
  )
}

const Occupancy = ({ value }) => (
  <div className="flex items-center gap-3">
    <div className="h-2 w-full min-w-[80px] max-w-[200px] overflow-hidden rounded-full bg-[#E8ECF3]">
      <div className="h-full rounded-full bg-[#22C55E] transition-all" style={{ width: `${value}%` }} />
    </div>
    <span className="w-10 shrink-0 text-sm font-semibold text-[#5A6A85]">{value}%</span>
  </div>
)

const RowMenu = ({ tutor, isOpen, onToggleGroups }) => {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const close = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])

  const copyPhone = async () => {
    setOpen(false)
    try {
      await navigator.clipboard.writeText(formatPhone(tutor.phone))
      toast.success(t('mentorTutorGroups.phoneCopied'))
    } catch {
      toast.error(t('tutorGroups.errorGeneric'))
    }
  }

  return (
    <div ref={ref} className="relative" onClick={(event) => event.stopPropagation()}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="rounded-lg p-2 text-[#191C1D] transition hover:bg-[#F1F4F9]"
        aria-label={t('mentorTutorGroups.actions')}
      >
        <MoreHorizontal size={20} />
      </button>
      {open ? (
        <div className="absolute right-0 top-full z-20 mt-1 w-52 overflow-hidden rounded-xl border border-[#EEF0F4] bg-white py-1 shadow-lg">
          <button
            type="button"
            onClick={() => {
              setOpen(false)
              onToggleGroups()
            }}
            className="block w-full px-3.5 py-2 text-left text-sm text-[#191C1D] hover:bg-[#F6F8FC]"
          >
            {isOpen ? t('mentorTutorGroups.actionHideGroups') : t('mentorTutorGroups.actionViewGroups')}
          </button>
          {tutor.phone ? (
            <button
              type="button"
              onClick={copyPhone}
              className="block w-full px-3.5 py-2 text-left text-sm text-[#191C1D] hover:bg-[#F6F8FC]"
            >
              {t('mentorTutorGroups.actionCopyPhone')}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

const GroupTiles = ({ groups, onOpenGroup }) => {
  const { t } = useTranslation()

  if (groups.length === 0) {
    return <p className="py-3 text-center text-sm text-[#8A8A8E]">{t('mentorTutorGroups.noGroups')}</p>
  }

  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
      {groups.map((group) => (
        <button
          key={group.id}
          type="button"
          onClick={() => onOpenGroup(group)}
          className="flex items-center gap-3 rounded-xl border border-[#EEF0F4] bg-white px-3 py-2.5 text-left transition hover:border-[#C9D7FF] hover:bg-[#F8FAFF]"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EEF3FF] text-[#2B5BEA]">
            <Layers size={16} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 truncate text-sm font-bold text-[#191C1D]">
              <span className="truncate">{group.name}</span>
              {!group.is_active ? (
                <span className="shrink-0 rounded bg-[#F1F4F9] px-1.5 py-0.5 text-[10px] font-semibold text-[#8A8A8E]">
                  {t('mentorTutorGroups.inactive')}
                </span>
              ) : null}
            </p>
            <p className="truncate text-xs text-[#8A8A8E]">
              {t('mentorTutorGroups.studentsCount', { count: group.student_count })} · {group.average_score ?? 0}% ·{' '}
              {group.created_at || '-'}
            </p>
          </div>
          <ChevronRight size={16} className="shrink-0 text-[#5D87FF]" />
        </button>
      ))}
    </div>
  )
}

const FiltersPopover = ({ sort, setSort, region, setRegion, regions, onReset }) => {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const activeCount = (sort !== SORTS[0] ? 1 : 0) + (region ? 1 : 0)

  useEffect(() => {
    if (!open) return undefined
    const close = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex h-12 items-center gap-2 rounded-2xl border border-[#E6E9EF] bg-white px-5 text-sm font-bold text-[#191C1D] shadow-sm transition hover:border-[#C9D7FF]"
      >
        <Filter size={17} />
        {t('mentorTutorGroups.filters')}
        {activeCount ? (
          <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#2F6BFF] px-1 text-[11px] text-white">
            {activeCount}
          </span>
        ) : null}
      </button>
      {open ? (
        <div className="absolute left-0 top-full z-30 mt-2 w-72 rounded-2xl border border-[#EEF0F4] bg-white p-4 shadow-xl sm:left-auto sm:right-0">
          <p className="mb-2 text-xs font-semibold uppercase text-[#8A8A8E]">{t('mentorTutorGroups.sortBy')}</p>
          <div className="mb-4 grid grid-cols-2 gap-1.5">
            {SORTS.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setSort(key)}
                className={`rounded-lg px-2.5 py-2 text-xs font-semibold transition ${
                  sort === key ? 'bg-[#2F6BFF] text-white' : 'bg-[#F4F6FA] text-[#5A6A85] hover:bg-[#EAF0FF]'
                }`}
              >
                {t(`mentorTutorGroups.sort_${key}`)}
              </button>
            ))}
          </div>
          <p className="mb-2 text-xs font-semibold uppercase text-[#8A8A8E]">{t('mentorTutorGroups.colRegion')}</p>
          <select
            value={region}
            onChange={(event) => setRegion(event.target.value)}
            className="mb-4 w-full rounded-lg border border-[#E6E9EF] bg-white px-3 py-2 text-sm text-[#191C1D] outline-none focus:border-[#2F6BFF]"
          >
            <option value="">{t('mentorTutorGroups.allRegions')}</option>
            {regions.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={onReset}
            className="w-full rounded-lg py-2 text-sm font-semibold text-[#2F6BFF] transition hover:bg-[#EEF3FF]"
          >
            {t('mentorTutorGroups.reset')}
          </button>
        </div>
      ) : null}
    </div>
  )
}

const MentorTutorGroups = () => {
  const { t } = useTranslation()
  const router = useRouter()

  const [search, setSearch] = useState('')
  const [activeOnly, setActiveOnly] = useState(true)
  const [view, setView] = useState('list')
  const [sort, setSort] = useState(SORTS[0])
  const [region, setRegion] = useState('')
  const [openIds, setOpenIds] = useState({})

  // Tanlangan ko'rinishni eslab qolamiz
  useEffect(() => {
    try {
      const saved = localStorage.getItem('mentorTutorGroupsView')
      if (saved === 'grid' || saved === 'list') setView(saved)
    } catch {
      /* localStorage mavjud emas */
    }
  }, [])

  const changeView = (next) => {
    setView(next)
    try {
      localStorage.setItem('mentorTutorGroupsView', next)
    } catch {
      /* e'tiborsiz */
    }
  }

  const { data, isLoading } = useGetQuery({
    key: KEYS.mentorTutorGroups,
    url: URLS.mentorTutorGroups
  })

  const summary = get(data, 'data.summary', {})
  const tutors = get(data, 'data.tutors', [])

  const regions = useMemo(
    () => [...new Set(tutors.map((tutor) => tutor.region).filter(Boolean))].sort((a, b) => a.localeCompare(b)),
    [tutors]
  )

  // Har bir o'qituvchi uchun ko'rinadigan guruhlar va hisoblangan ko'rsatkichlar
  const rows = useMemo(() => {
    const query = search.trim().toLowerCase()
    const phoneQuery = query.replace(/\D/g, '')

    const list = tutors
      .map((tutor) => {
        const allGroups = tutor.groups || []
        const groups = activeOnly ? allGroups.filter((group) => group.is_active) : allGroups
        const filled = groups.filter((group) => group.student_count > 0).length
        return {
          ...tutor,
          visibleGroups: groups,
          visibleGroupsCount: groups.length,
          visibleStudents: activeOnly
            ? groups.reduce((total, group) => total + (group.student_count || 0), 0)
            : tutor.students_count,
          occupancy: groups.length ? Math.round((filled / groups.length) * 100) : 0
        }
      })
      .filter((tutor) => {
        if (activeOnly && tutor.visibleGroupsCount === 0) return false
        if (region && tutor.region !== region) return false
        if (!query) return true
        return (
          matches(tutor.full_name, query) ||
          matches(tutor.identification, query) ||
          (phoneQuery.length >= 3 && matches(tutor.phone, phoneQuery)) ||
          tutor.visibleGroups.some((group) => matches(group.name, query))
        )
      })

    const sorters = {
      groups: (a, b) => b.visibleGroupsCount - a.visibleGroupsCount || b.visibleStudents - a.visibleStudents,
      students: (a, b) => b.visibleStudents - a.visibleStudents || b.visibleGroupsCount - a.visibleGroupsCount,
      occupancy: (a, b) => b.occupancy - a.occupancy || b.visibleStudents - a.visibleStudents,
      name: (a, b) => String(a.full_name || '').localeCompare(String(b.full_name || ''))
    }
    return [...list].sort(sorters[sort])
  }, [tutors, search, activeOnly, region, sort])

  const isOpen = (id) => openIds[id] ?? Boolean(search.trim())
  const toggle = (id) => setOpenIds((prev) => ({ ...prev, [id]: !isOpen(id) }))
  const openGroup = (group) => router.push(`${MENTOR_TUTOR_GROUPS_PATH}/${group.id}`)

  const resetFilters = () => {
    setSort(SORTS[0])
    setRegion('')
  }

  const tutorMeta = (tutor) => (
    <p className="truncate text-xs text-[#5A6A85] sm:text-sm">
      ID: {tutor.identification || '-'}
      {tutor.phone ? <span className="mx-1.5 text-[#B0B7C3]">•</span> : null}
      {tutor.phone ? formatPhone(tutor.phone) : null}
    </p>
  )

  return (
    <div className="flex flex-col gap-4 pb-6 sm:gap-5">
      {/* Breadcrumb */}
      <nav className="flex flex-wrap items-center gap-2 text-sm text-[#5A6A85]">
        <Link href="/dashboard/teacher/statistics" className="transition hover:text-[#2F6BFF]" aria-label={t('mentorTutorGroups.home')}>
          <House size={17} />
        </Link>
        <span className="text-[#B0B7C3]">/</span>
        <Link href="/dashboard/teacher/groups" className="transition hover:text-[#2F6BFF]">
          {t('tutorGroups.menuLabel')}
        </Link>
        <span className="text-[#B0B7C3]">/</span>
        <span className="font-medium text-[#191C1D]">{t('mentorTutorGroups.title')}</span>
      </nav>

      <div>
        <h1 className="text-2xl font-extrabold text-[#191C1D] sm:text-[32px]">{t('mentorTutorGroups.title')}</h1>
        <p className="mt-1 text-sm text-[#5A6A85] sm:text-base">{t('mentorTutorGroups.subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <StatCard
          tone="primary"
          icon={<Users size={22} />}
          value={summary.tutors_count ?? 0}
          label={t('mentorTutorGroups.statTutors')}
        />
        <StatCard
          tone="purple"
          icon={<Layers size={22} />}
          value={summary.active_groups_count ?? summary.groups_count ?? 0}
          label={t('mentorTutorGroups.statActiveGroups')}
        />
        <StatCard
          tone="orange"
          icon={<UsersRound size={22} />}
          value={summary.students_in_groups ?? 0}
          label={t('mentorTutorGroups.statStudents')}
        />
        <StatCard
          tone="green"
          icon={<CheckCircle2 size={22} />}
          value={summary.pending_students ?? 0}
          label={t('mentorTutorGroups.statPending')}
        />
      </div>

      {/* Asboblar paneli */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="flex h-12 flex-1 items-center gap-3 rounded-2xl border border-[#E6E9EF] bg-white px-4 shadow-sm lg:max-w-[460px]">
          <Search size={18} className="shrink-0 text-[#191C1D]" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t('mentorTutorGroups.searchPlaceholder')}
            className="min-w-0 flex-1 bg-transparent text-sm text-[#191C1D] outline-none placeholder:text-[#8A8A8E]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <FiltersPopover
            sort={sort}
            setSort={setSort}
            region={region}
            setRegion={setRegion}
            regions={regions}
            onReset={resetFilters}
          />

          <label className="inline-flex cursor-pointer select-none items-center gap-2.5 text-sm font-medium text-[#191C1D]">
            <input
              type="checkbox"
              checked={activeOnly}
              onChange={(event) => setActiveOnly(event.target.checked)}
              className="h-5 w-5 cursor-pointer rounded accent-[#2F6BFF]"
            />
            {t('mentorTutorGroups.showActiveGroups')}
          </label>
        </div>

        <div className="flex items-center gap-1 rounded-2xl bg-[#F1F4F9] p-1 lg:ml-auto">
          {[
            { key: 'list', icon: <List size={18} />, label: t('mentorTutorGroups.viewList') },
            { key: 'grid', icon: <LayoutGrid size={18} />, label: t('mentorTutorGroups.viewGrid') }
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => changeView(item.key)}
              title={item.label}
              aria-label={item.label}
              className={`flex h-10 w-10 items-center justify-center rounded-xl transition ${
                view === item.key ? 'bg-white text-[#2F6BFF] shadow-sm' : 'text-[#5A6A85] hover:text-[#191C1D]'
              }`}
            >
              {item.icon}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-[#EEF0F4] bg-white p-4">
          {[1, 2, 3, 4, 5].map((index) => (
            <div key={index} className="h-14 animate-pulse rounded-xl bg-gray-100" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-[#EEF0F4] bg-white py-14 text-center shadow-sm">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#EEF3FF] text-[#2F6BFF]">
            <Layers size={26} />
          </span>
          <p className="mt-3 text-base font-semibold text-[#191C1D]">
            {search || region ? t('mentorTutorGroups.noSearchResults') : t('mentorTutorGroups.empty')}
          </p>
        </div>
      ) : view === 'grid' ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map((tutor, index) => (
            <div key={tutor.id} className="flex flex-col gap-3 rounded-2xl border border-[#EEF0F4] bg-white p-4 shadow-sm">
              <div className="flex items-start gap-3">
                <TutorAvatar name={tutor.full_name} index={index} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-extrabold text-[#191C1D] sm:text-base">{tutor.full_name || '-'}</p>
                  {tutorMeta(tutor)}
                </div>
                <RowMenu tutor={tutor} isOpen={isOpen(tutor.id)} onToggleGroups={() => toggle(tutor.id)} />
              </div>
              <div className="flex flex-wrap gap-2">
                <GroupsPill count={tutor.visibleGroupsCount} />
                <StudentsPill count={tutor.visibleStudents} />
              </div>
              <div>
                <p className="mb-1.5 text-xs font-semibold text-[#8A8A8E]">{t('mentorTutorGroups.colOccupancy')}</p>
                <Occupancy value={tutor.occupancy} />
              </div>
              <button
                type="button"
                onClick={() => toggle(tutor.id)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#F4F6FA] py-2 text-sm font-semibold text-[#2F6BFF] transition hover:bg-[#EAF0FF]"
              >
                {isOpen(tutor.id) ? t('mentorTutorGroups.actionHideGroups') : t('mentorTutorGroups.actionViewGroups')}
                <ChevronDown size={16} className={`transition-transform ${isOpen(tutor.id) ? 'rotate-180' : ''}`} />
              </button>
              {isOpen(tutor.id) ? <GroupTiles groups={tutor.visibleGroups} onOpenGroup={openGroup} /> : null}
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-[#EEF0F4] bg-white shadow-sm">
          {/* Sarlavha qatori — faqat katta ekranda */}
          <div className="hidden grid-cols-[minmax(0,2.6fr)_minmax(0,1fr)_minmax(0,1.1fr)_minmax(0,1.5fr)_48px] items-center gap-4 rounded-t-2xl bg-[#F8FAFC] px-6 py-4 text-sm font-bold text-[#5A6A85] md:grid">
            <span>{t('mentorTutorGroups.colTutor')}</span>
            <span>{t('mentorTutorGroups.colGroups')}</span>
            <span>{t('mentorTutorGroups.colStudents')}</span>
            <span className="inline-flex items-center gap-1.5">
              {t('mentorTutorGroups.colOccupancy')}
              <span title={t('mentorTutorGroups.occupancyHint')} className="cursor-help text-[#8A8A8E]">
                <Info size={15} />
              </span>
            </span>
            <span />
          </div>

          <div className="divide-y divide-[#F0F2F6]">
            {rows.map((tutor, index) => (
              <div key={tutor.id}>
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => toggle(tutor.id)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      toggle(tutor.id)
                    }
                  }}
                  className="grid cursor-pointer grid-cols-[minmax(0,1fr)_40px] items-center gap-3 px-4 py-3.5 transition hover:bg-[#FAFBFE] md:grid-cols-[minmax(0,2.6fr)_minmax(0,1fr)_minmax(0,1.1fr)_minmax(0,1.5fr)_48px] md:gap-4 md:px-6"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <TutorAvatar name={tutor.full_name} index={index} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-extrabold text-[#191C1D] sm:text-base">{tutor.full_name || '-'}</p>
                      {tutorMeta(tutor)}
                      {/* Mobil: ko'rsatkichlar ism ostida */}
                      <div className="mt-2 flex flex-wrap items-center gap-2 md:hidden">
                        <GroupsPill count={tutor.visibleGroupsCount} />
                        <StudentsPill count={tutor.visibleStudents} />
                        <span className="text-xs font-semibold text-[#5A6A85]">{tutor.occupancy}%</span>
                      </div>
                    </div>
                  </div>
                  <div className="hidden md:block">
                    <GroupsPill count={tutor.visibleGroupsCount} />
                  </div>
                  <div className="hidden md:block">
                    <StudentsPill count={tutor.visibleStudents} />
                  </div>
                  <div className="hidden md:block">
                    <Occupancy value={tutor.occupancy} />
                  </div>
                  <div className="flex justify-end">
                    <RowMenu tutor={tutor} isOpen={isOpen(tutor.id)} onToggleGroups={() => toggle(tutor.id)} />
                  </div>
                </div>

                {isOpen(tutor.id) ? (
                  <div className="bg-[#FAFBFE] px-4 pb-4 pt-1 md:px-6 md:pl-[82px]">
                    <GroupTiles groups={tutor.visibleGroups} onOpenGroup={openGroup} />
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default MentorTutorGroups
