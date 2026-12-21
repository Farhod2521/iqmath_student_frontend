import { useRouter } from 'next/router'
import { useTranslation } from 'react-i18next'
import { get } from 'lodash'
import { ArrowLeft, Clock, GraduationCap, Users2 } from 'lucide-react'
import { useGetQuery } from '@/hooks'
import { KEYS } from '@/constants/key'
import { URLS } from '@/constants/url'
import { avatarColor, formatPhone, initialsOf } from '@/modules/tutor/groups/utils'
import { MENTOR_TUTOR_GROUPS_PATH } from './MentorTutorGroups'

const MentorTutorGroupDetail = () => {
  const { t, i18n } = useTranslation()
  const router = useRouter()
  const groupId = router.query.id

  const { data, isLoading, isError } = useGetQuery({
    key: [KEYS.mentorTutorGroupDetail, groupId],
    url: `${URLS.mentorTutorGroups}${groupId}/`,
    enabled: Boolean(groupId)
  })

  const group = get(data, 'data', null)
  const students = get(group, 'students', []) || []
  const invitations = get(group, 'pending_invitations', []) || []
  const tutor = get(group, 'tutor', null)
  const classKey = i18n.language === 'ru' ? 'class_ru' : 'class_uz'

  const backButton = (
    <button
      type="button"
      onClick={() => router.push(MENTOR_TUTOR_GROUPS_PATH)}
      className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-[#5A6A85] transition hover:text-[#5D87FF]"
    >
      <ArrowLeft size={16} />
      {t('mentorTutorGroups.back')}
    </button>
  )

  if (isLoading || !groupId) {
    return (
      <div className="flex flex-col gap-3">
        <div className="h-28 animate-pulse rounded-2xl bg-gray-100" />
        <div className="h-64 animate-pulse rounded-2xl bg-gray-100" />
      </div>
    )
  }

  if (isError || !group) {
    return (
      <div className="flex flex-col gap-3">
        {backButton}
        <div className="rounded-2xl border border-[#F0F0F0] bg-white py-14 text-center text-sm text-[#8A8A8E] shadow-sm">
          {t('mentorTutorGroups.notFound')}
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3 pb-4 sm:gap-4">
      {backButton}

      <div className="flex flex-col gap-4 rounded-2xl border border-[#F0F0F0] bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex items-center gap-3">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#EAF0FF] text-[#5D87FF]">
            <Users2 size={26} />
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-xl font-extrabold text-[#191C1D]">{group.name}</h1>
            <p className="text-xs text-[#8A8A8E]">{group.description || t('mentorTutorGroups.noDescription')}</p>
            <p className="mt-1 text-xs font-semibold text-[#5A6A85]">
              {t('mentorTutorGroups.studentsCount', { count: group.student_count })} · {group.average_score ?? 0}% ·{' '}
              {group.created_at}
            </p>
          </div>
        </div>

        {tutor ? (
          <div className="flex items-center gap-3 rounded-xl bg-[#F8FAFF] px-3.5 py-2.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#5D87FF] text-white">
              <GraduationCap size={20} />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase text-[#8A8A8E]">{t('mentorTutorGroups.tutor')}</p>
              <p className="truncate text-sm font-bold text-[#191C1D]">{tutor.full_name}</p>
              <p className="truncate text-xs text-[#8A8A8E]">
                ID: {tutor.identification}
                {tutor.phone ? ` · ${formatPhone(tutor.phone)}` : ''}
              </p>
            </div>
          </div>
        ) : null}
      </div>

      <div className="rounded-2xl border border-[#F0F0F0] bg-white p-4 shadow-sm sm:p-5">
        {students.length === 0 ? (
          <p className="py-10 text-center text-sm text-[#8A8A8E]">{t('mentorTutorGroups.noStudents')}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left">
              <thead>
                <tr className="border-b border-[#F0F0F0] text-[11px] uppercase text-[#8A8A8E]">
                  <th className="w-10 pb-2.5 font-semibold">#</th>
                  <th className="pb-2.5 font-semibold">{t('tutorGroups.colStudent')}</th>
                  <th className="pb-2.5 font-semibold">{t('tutorGroups.colId')}</th>
                  <th className="pb-2.5 font-semibold">{t('tutorGroups.colPhone')}</th>
                  <th className="pb-2.5 font-semibold">{t('tutorGroups.colClass')}</th>
                  <th className="pb-2.5 font-semibold">{t('mentorTutorGroups.colRegion')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5F5F5]">
                {students.map((student, index) => (
                  <tr key={student.id}>
                    <td className="py-2.5 text-sm text-[#8A8A8E]">{index + 1}</td>
                    <td className="py-2.5">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                          style={{ backgroundColor: avatarColor(index) }}
                        >
                          {initialsOf(student.full_name)}
                        </span>
                        <span className="truncate text-sm font-semibold text-[#191C1D]">{student.full_name || '-'}</span>
                      </div>
                    </td>
                    <td className="py-2.5 text-sm text-[#5A6A85]">{student.identification || '-'}</td>
                    <td className="py-2.5 text-sm text-[#5A6A85]">{formatPhone(student.phone) || '-'}</td>
                    <td className="py-2.5 text-sm text-[#5A6A85]">{student[classKey] || student.class_uz || '-'}</td>
                    <td className="py-2.5 text-sm text-[#5A6A85]">
                      {[student.region, student.districts].filter(Boolean).join(', ') || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {invitations.length > 0 ? (
        <div className="rounded-2xl border border-[#F0F0F0] bg-white p-4 shadow-sm sm:p-5">
          <p className="mb-3 text-sm font-bold text-[#191C1D]">{t('mentorTutorGroups.pendingInvitations')}</p>
          <div className="flex flex-col gap-2">
            {invitations.map((invitation, index) => (
              <div
                key={invitation.id}
                className="flex items-center gap-3 rounded-xl border border-[#F0F0F0] px-3 py-2.5"
              >
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                  style={{ backgroundColor: avatarColor(index) }}
                >
                  {initialsOf(invitation.full_name)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[#191C1D]">{invitation.full_name}</p>
                  <p className="truncate text-xs text-[#8A8A8E]">
                    ID: {invitation.identification} · {invitation.created_at}
                  </p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#FFF3DD] px-2 py-1 text-[11px] font-semibold text-[#B45309]">
                  <Clock size={12} />
                  {t('mentorTutorGroups.awaiting')}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default MentorTutorGroupDetail
