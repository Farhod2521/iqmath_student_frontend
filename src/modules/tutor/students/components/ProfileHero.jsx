import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/router'
import { useTranslation } from 'react-i18next'
import toast from 'react-hot-toast'
import { Copy, FileText, GraduationCap, MapPin, MessageSquare, MoreHorizontal, Phone, School, Users, Users2 } from 'lucide-react'
import { formatPhone, initialsOf } from '@/modules/tutor/groups/utils'
import { timeAgo } from './ui'

const Chip = ({ icon, children, onClick }) => {
  const Tag = onClick ? 'button' : 'span'
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-lg border border-[#E3E7EE] bg-white/80 px-2.5 py-1.5 text-xs font-medium text-[#374151] backdrop-blur ${
        onClick ? 'transition hover:border-[#2F6BFF] hover:text-[#2F6BFF]' : ''
      }`}
    >
      <span className="text-[#5A6A85]">{icon}</span>
      {children}
    </Tag>
  )
}

const ProfileHero = ({ student }) => {
  const { t } = useTranslation()
  const router = useRouter()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    if (!isMenuOpen) return undefined
    const close = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) setIsMenuOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [isMenuOpen])

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(String(student.identification || ''))
      toast.success(t('studentProfile.copied'))
    } catch {
      /* clipboard ruxsati yo'q */
    }
  }

  const location = [student.region, student.districts].filter(Boolean).join(', ')

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#E3EAFB] bg-gradient-to-r from-[#EEF3FF] via-[#F5F8FF] to-[#EAF0FF] p-4 shadow-[0_4px_20px_rgba(47,107,255,0.06)] sm:px-5">
      <span className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-white/60 blur-2xl" />

      <div className="relative flex flex-col gap-4 xl:flex-row xl:items-center">
        <div className="flex min-w-0 flex-1 items-start gap-4 sm:gap-5">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#4F86FF] to-[#1F4FE0] text-xl font-extrabold text-white shadow-[0_10px_24px_rgba(47,107,255,0.35)] sm:h-[72px] sm:w-[72px] sm:text-2xl">
            {initialsOf(student.full_name)}
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="truncate text-xl font-extrabold tracking-tight text-[#191C1D] sm:text-[26px]">
                {student.full_name}
              </h1>
              {student.is_active_today ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E3F8EE] px-2.5 py-1 text-xs font-bold text-[#0D9F6E]">
                  <span className="h-2 w-2 rounded-full bg-[#0D9F6E]" />
                  {t('studentProfile.activeToday')}
                </span>
              ) : student.last_seen ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-2.5 py-1 text-xs font-semibold text-[#7B8794]">
                  <span className="h-2 w-2 rounded-full bg-[#C2C9D6]" />
                  {t('studentProfile.lastSeen', { time: timeAgo(t, student.last_seen) })}
                </span>
              ) : null}
            </div>

            <div className="mt-2 flex flex-wrap gap-1.5">
              <Chip icon={<Copy size={13} />} onClick={copyId}>
                ID {student.identification}
              </Chip>
              {student.class_uz ? <Chip icon={<GraduationCap size={14} />}>{student.class_uz}</Chip> : null}
              {student.group_name ? (
                <Chip
                  icon={<Users size={14} />}
                  onClick={() => router.push(`/dashboard/tutor/groups/${student.group_id}`)}
                >
                  {student.group_name}
                </Chip>
              ) : null}
              {student.phone ? (
                <a href={`tel:+${String(student.phone).replace(/\D/g, '')}`}>
                  <Chip icon={<Phone size={13} />}>{formatPhone(student.phone)}</Chip>
                </a>
              ) : null}
              {location ? <Chip icon={<MapPin size={13} />}>{location}</Chip> : null}
              {student.school ? <Chip icon={<School size={13} />}>{student.school}</Chip> : null}
            </div>
          </div>
        </div>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/graduation-books.webp"
          alt=""
          aria-hidden="true"
          draggable={false}
          className="pointer-events-none -my-4 hidden h-28 w-auto shrink-0 select-none object-contain drop-shadow-[0_12px_20px_rgba(31,79,224,0.18)] 2xl:block"
        />

        <div className="relative flex flex-wrap items-center gap-2.5 print:hidden">
          <button
            type="button"
            onClick={() => router.push('/dashboard/student/chat/chat-box')}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#2F6BFF] px-5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(47,107,255,0.25)] transition hover:bg-[#1F5AF0]"
          >
            <MessageSquare size={17} />
            {t('studentProfile.chat')}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-11 items-center gap-2 rounded-xl border-2 border-[#2F6BFF] bg-white px-5 text-sm font-bold text-[#2F6BFF] transition hover:bg-[#EAF0FF]"
          >
            <FileText size={17} />
            {t('studentProfile.report')}
          </button>
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setIsMenuOpen((value) => !value)}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E3E7EE] bg-white text-[#374151] transition hover:border-[#2F6BFF]"
            >
              <MoreHorizontal size={18} />
            </button>
            {isMenuOpen ? (
              <div className="absolute right-0 top-full z-30 mt-1.5 w-48 overflow-hidden rounded-xl border border-[#F0F0F0] bg-white py-1 shadow-lg">
                <button
                  type="button"
                  onClick={() => {
                    setIsMenuOpen(false)
                    copyId()
                  }}
                  className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-sm font-medium text-[#191C1D] hover:bg-[#F6F8FB]"
                >
                  <Copy size={15} className="text-[#2F6BFF]" />
                  {t('studentProfile.copyId')}
                </button>
                {student.group_id ? (
                  <button
                    type="button"
                    onClick={() => router.push(`/dashboard/tutor/groups/${student.group_id}`)}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-sm font-medium text-[#191C1D] hover:bg-[#F6F8FB]"
                  >
                    <Users2 size={15} className="text-[#2F6BFF]" />
                    {t('studentProfile.openGroup')}
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProfileHero
