import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/router'
import { useTranslation } from 'react-i18next'
import { get } from 'lodash'
import { ChevronDown, GraduationCap, Plus, Search, UserX, Users2 } from 'lucide-react'
import { useGetQuery } from '@/hooks'
import { KEYS } from '@/constants/key'
import { URLS } from '@/constants/url'
import GroupCard from '../components/GroupCard'
import GroupFormModal from '../components/GroupFormModal'
import ConfirmModal from '../components/ConfirmModal'
import useGroupMutation from '../useGroupMutation'

const StatTile = ({ icon, iconClass, glowColor, value, label, watermark }) => (
  <div className="relative flex items-center gap-5 overflow-hidden rounded-2xl border border-[#EEF1F6] bg-white px-5 py-5 shadow-[0_4px_20px_rgba(25,28,29,0.04)]">
    <span
      className="pointer-events-none absolute -bottom-14 -right-8 h-36 w-36 rounded-full opacity-[0.08] blur-2xl"
      style={{ backgroundColor: glowColor }}
    />
    {watermark ? (
      <span className="pointer-events-none absolute -bottom-3 right-2 text-[#2F6BFF] opacity-[0.07]">{watermark}</span>
    ) : null}
    <span className={`relative flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-2xl ${iconClass}`}>
      {icon}
    </span>
    <div className="relative min-w-0">
      <p className="text-3xl font-extrabold leading-tight text-[#191C1D]">{value}</p>
      <p className="mt-0.5 truncate text-sm font-medium text-[#5A6A85]">{label}</p>
    </div>
  </div>
)

const SelectBox = ({ value, onChange, options }) => (
  <div className="relative">
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="h-12 w-full cursor-pointer appearance-none rounded-xl border border-[#E3E7EE] bg-white pl-4 pr-10 text-sm font-medium text-[#191C1D] outline-none transition hover:border-[#C9D5F5] focus:border-[#2F6BFF] sm:w-auto sm:min-w-[190px]"
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
    <ChevronDown
      size={18}
      className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#5A6A85]"
    />
  </div>
)

const PrimaryButton = ({ onClick, children, className = '' }) => (
  <button
    type="button"
    onClick={onClick}
    className={`inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#2F6BFF] px-6 text-sm font-bold text-white shadow-[0_8px_20px_rgba(47,107,255,0.25)] transition hover:bg-[#1F5AF0] ${className}`}
  >
    <Plus size={18} />
    {children}
  </button>
)

const TutorGroups = () => {
  const { t } = useTranslation()
  const router = useRouter()

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [sort, setSort] = useState('newest')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingGroup, setEditingGroup] = useState(null)
  const [deletingGroup, setDeletingGroup] = useState(null)

  // Bosh sahifadan ?create=1 bilan kelsa, yaratish oynasini darhol ochamiz
  useEffect(() => {
    if (!router.isReady) return
    if (router.query.create) {
      setEditingGroup(null)
      setIsFormOpen(true)
      router.replace('/dashboard/tutor/groups', undefined, { shallow: true })
    }
  }, [router.isReady, router.query.create])

  const { data: groupsData, isLoading } = useGetQuery({
    key: KEYS.tutorGroups,
    url: URLS.tutorGroups
  })

  const { data: studentsData } = useGetQuery({
    key: KEYS.tutorMyStudents,
    url: URLS.tutorMyStudents
  })

  const groups = get(groupsData, 'data', [])
  const students = get(studentsData, 'data', [])

  const closeForm = () => {
    setIsFormOpen(false)
    setEditingGroup(null)
  }

  const createGroup = useGroupMutation({
    method: 'post',
    successMessage: t('tutorGroups.groupCreated'),
    errorMessage: t('tutorGroups.errorGeneric'),
    onDone: closeForm
  })

  const updateGroup = useGroupMutation({
    method: 'patch',
    successMessage: t('tutorGroups.groupUpdated'),
    errorMessage: t('tutorGroups.errorGeneric'),
    onDone: closeForm
  })

  const removeGroup = useGroupMutation({
    method: 'delete',
    successMessage: t('tutorGroups.groupDeleted'),
    errorMessage: t('tutorGroups.errorGeneric'),
    onDone: () => setDeletingGroup(null)
  })

  const filteredGroups = useMemo(() => {
    const query = search.trim().toLowerCase()
    let list = groups.filter((group) => {
      if (query && !String(group.name || '').toLowerCase().includes(query)) return false
      if (filter === 'withStudents') return (group.student_count || 0) > 0
      if (filter === 'empty') return !group.student_count
      return true
    })

    list = [...list]
    if (sort === 'newest') list.sort((a, b) => (b.id || 0) - (a.id || 0))
    if (sort === 'oldest') list.sort((a, b) => (a.id || 0) - (b.id || 0))
    if (sort === 'name') list.sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')))
    if (sort === 'students') list.sort((a, b) => (b.student_count || 0) - (a.student_count || 0))
    return list
  }, [groups, search, filter, sort])

  const studentsWithoutGroup = students.filter((student) => !student.group_id).length
  const studentsInGroups = groups.reduce((total, group) => total + (group.student_count || 0), 0)
  const isFiltering = Boolean(search.trim()) || filter !== 'all'

  const handleSubmitForm = ({ name, description }) => {
    if (editingGroup) {
      updateGroup.mutate({
        url: `${URLS.tutorGroups}${editingGroup.id}/`,
        data: { name, description }
      })
      return
    }
    createGroup.mutate({ url: URLS.tutorGroups, data: { name, description } })
  }

  const openCreateForm = () => {
    setEditingGroup(null)
    setIsFormOpen(true)
  }

  return (
    <div className="relative flex flex-col gap-5 pb-6 sm:gap-6">
      {/* fon bezaklari */}
      <div className="pointer-events-none absolute inset-x-0 -top-4 h-72 overflow-hidden">
        <span className="absolute -right-24 -top-10 h-80 w-[560px] rounded-full bg-gradient-to-l from-[#E4EBFF] via-[#EEF2FF] to-transparent opacity-80 blur-2xl" />
      </div>

      {/* Sarlavha */}
      <div className="relative flex items-end justify-between gap-4">
        <div className="pt-2">
          <p className="text-sm font-bold uppercase tracking-wide text-[#2F6BFF]">{t('tutorGroups.sectionLabel')}</p>
          <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#191C1D] sm:text-[40px] sm:leading-[1.15]">
            {t('tutorGroups.title')}
          </h1>
          <p className="mt-2 text-sm text-[#5A6A85] sm:text-lg">{t('tutorGroups.subtitle')}</p>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/graduation-books.webp"
          alt=""
          aria-hidden="true"
          draggable={false}
          className="pointer-events-none -mb-4 hidden h-40 w-auto shrink-0 select-none object-contain drop-shadow-[0_16px_24px_rgba(31,79,224,0.18)] md:block lg:mr-12 lg:h-48"
        />
      </div>

      {/* Statistika */}
      <div className="relative grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatTile
          icon={<Users2 size={34} />}
          iconClass="bg-[#EAF0FF] text-[#2F6BFF]"
          glowColor="#2F6BFF"
          value={groups.length}
          label={t('tutorGroups.statGroups')}
          watermark={<Users2 size={110} strokeWidth={1.5} fill="currentColor" />}
        />
        <StatTile
          icon={<GraduationCap size={34} />}
          iconClass="bg-[#E3F8EE] text-[#0D9F6E]"
          glowColor="#0D9F6E"
          value={studentsInGroups}
          label={t('tutorGroups.statStudentsInGroups')}
        />
        <StatTile
          icon={<UserX size={34} />}
          iconClass="bg-[#FFF3DD] text-[#F08A1C]"
          glowColor="#F59E0B"
          value={studentsWithoutGroup}
          label={t('tutorGroups.statStudentsWithoutGroup')}
        />
      </div>

      {/* Qidiruv va filtrlar */}
      <div className="relative flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="flex h-12 items-center gap-2.5 rounded-xl border border-[#E3E7EE] bg-white px-4 transition focus-within:border-[#2F6BFF] lg:w-[450px]">
          <Search size={18} className="shrink-0 text-[#5A6A85]" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t('tutorGroups.searchGroup')}
            className="min-w-0 flex-1 bg-transparent text-sm text-[#191C1D] outline-none placeholder:text-[#8A94A6]"
          />
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:ml-auto">
          <SelectBox
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'all', label: t('tutorGroups.filterAll') },
              { value: 'withStudents', label: t('tutorGroups.filterWithStudents') },
              { value: 'empty', label: t('tutorGroups.filterEmpty') }
            ]}
          />
          <SelectBox
            value={sort}
            onChange={setSort}
            options={[
              { value: 'newest', label: t('tutorGroups.sortNewest') },
              { value: 'oldest', label: t('tutorGroups.sortOldest') },
              { value: 'name', label: t('tutorGroups.sortName') },
              { value: 'students', label: t('tutorGroups.sortStudents') }
            ]}
          />
          <PrimaryButton onClick={openCreateForm}>{t('tutorGroups.createGroup')}</PrimaryButton>
        </div>
      </div>

      {/* Guruhlar */}
      {isLoading ? (
        <div className="relative grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {[1, 2, 3].map((index) => (
            <div key={index} className="h-[190px] animate-pulse rounded-2xl bg-gray-100" />
          ))}
        </div>
      ) : filteredGroups.length === 0 ? (
        <div className="relative flex flex-col items-center rounded-2xl border border-[#EEF1F6] bg-white py-14 text-center shadow-[0_4px_20px_rgba(25,28,29,0.04)]">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EAF0FF] text-[#2F6BFF]">
            <Users2 size={30} />
          </span>
          <p className="mt-4 text-lg font-bold text-[#191C1D]">
            {isFiltering ? t('tutorGroups.noSearchResults') : t('tutorGroups.emptyTitle')}
          </p>
          {!isFiltering ? (
            <>
              <p className="mt-1 max-w-md text-sm text-[#7B8794]">{t('tutorGroups.emptyDescription')}</p>
              <PrimaryButton onClick={openCreateForm} className="mt-5">
                {t('tutorGroups.createGroup')}
              </PrimaryButton>
            </>
          ) : null}
        </div>
      ) : (
        <div className="relative grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {filteredGroups.map((group, index) => (
            <GroupCard
              key={group.id}
              group={group}
              index={index}
              onOpen={(selected) => router.push(`/dashboard/tutor/groups/${selected.id}`)}
              onEdit={(selected) => {
                setEditingGroup(selected)
                setIsFormOpen(true)
              }}
              onDelete={(selected) => setDeletingGroup(selected)}
            />
          ))}
        </div>
      )}

      <GroupFormModal
        isOpen={isFormOpen}
        onClose={closeForm}
        onSubmit={handleSubmitForm}
        isLoading={createGroup.isLoading || updateGroup.isLoading}
        group={editingGroup}
      />

      <ConfirmModal
        isOpen={Boolean(deletingGroup)}
        onClose={() => setDeletingGroup(null)}
        onConfirm={() => removeGroup.mutate({ url: `${URLS.tutorGroups}${deletingGroup.id}/` })}
        isLoading={removeGroup.isLoading}
        title={t('tutorGroups.deleteGroup')}
        message={t('tutorGroups.deleteGroupConfirm', { name: deletingGroup?.name || '' })}
        confirmLabel={t('tutorGroups.delete')}
      />
    </div>
  )
}

export default TutorGroups
