import { useState, useEffect } from 'react'
import { ThemeProvider } from 'next-themes'
import { useRouter } from 'next/router'
import Sidebar from './sidebar/Sidebar'
import Main from './Main'
import StudentInvitationsModal from '@/modules/student/invitations/StudentInvitationsModal'
import SubscriptionPromoModal from '@/modules/student/subscription/SubscriptionPromoModal'
import DailyRewardModal from '@/modules/student/daily-reward/DailyRewardModal'
import LigaAnnounceModal from '@/modules/student/liga/LigaAnnounceModal'
import AchievementRewardModal from '@/modules/student/achievements/AchievementRewardModal'
import OnlinePing from '@/components/online/OnlinePing'
import { useScoreStore, useSettingStore, useUserStore } from '@/store'
import { useGetQuery } from '@/hooks'
import { KEYS } from '@/constants/key'
import { URLS } from '@/constants/url'
import { get } from 'lodash'
import { useSession } from 'next-auth/react'
import ActingParentBar from '@/components/child-switch/ActingParentBar'

const LayoutAdmin = ({ children, title }) => {
  const router = useRouter()
  const { data: session } = useSession()
  const isSidebarOpen = useSettingStore((state) => state.isSidebarOpen)
  const setIsSidebarOpen = useSettingStore((state) => state.setIsSidebarOpen)
  const { role } = useUserStore()
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    const updateSidebarState = () => {
      setIsSidebarOpen(window.innerWidth > 1024)
    }

    updateSidebarState()
    window.addEventListener('resize', updateSidebarState)

    setIsMounted(true)

    return () => window.removeEventListener('resize', updateSidebarState)
  }, [setIsSidebarOpen])

  useEffect(() => {
    if (window.innerWidth < 1024) {
      setIsSidebarOpen(false)
    }
  }, [router.pathname, setIsSidebarOpen])

  const { setScoreData } = useScoreStore()

  const isTeacherMode = typeof window !== 'undefined' ? sessionStorage.getItem('is_teacher_mode') === 'true' : false

  const coinsUrl = isTeacherMode ? URLS.coins : URLS.coins
  const { data: score, isLoading } = useGetQuery({
    key: [KEYS.coins, isTeacherMode],
    url: coinsUrl,
    options: {
      staleTime: 0,
      refetchOnMount: true
    },
    enabled: !!session?.accessToken
  })

  useEffect(() => {
    if (score) {
      const data = get(score, 'data', {})
      setScoreData({ ...data, isLoading })
    }
  }, [score, isLoading, setScoreData])

  if (!isMounted) return null

  return (
    <ThemeProvider defaultTheme="light" attribute="class">
      {/* ROOT LAYOUT */}
      <div className="flex h-screen h-[100dvh] overflow-hidden bg-white dark:bg-[#202936]">
        <Sidebar />

        {/* MAIN AREA */}
        <div className="flex flex-col flex-1 min-w-0 min-h-0">
          {/* Ota-ona farzand profiliga o'tgan bo'lsa — qaytish paneli */}
          <ActingParentBar />
          <Main title={title}>{children}</Main>
        </div>

        {role === 'student' ? <StudentInvitationsModal /> : null}
        {/* Kundalik kirish mukofoti (1..7 ball, ketma-ketlik) — obuna oynasidan oldin chiqadi */}
        {role === 'student' ? <DailyRewardModal /> : null}
        {/* Yangi olingan medallar (yutuqlar) — birma-bir "Yutuqni olish" */}
        {role === 'student' ? <AchievementRewardModal /> : null}
        {/* Liga mavsumi ochilganda qo'shilmaganlarga e'lon oynasi ("Ishtirok etish" → sinf tanlash → qo'shilish) */}
        {role === 'student' ? <LigaAnnounceModal /> : null}
        {/* Obuna sotib olmaganlarga (local'da hammaga) — login qilgandan keyin taklif oynasi */}
        {role === 'student' ? <SubscriptionPromoModal /> : null}
        {role === 'student' ? <OnlinePing /> : null}
      </div>
    </ThemeProvider>
  )
}

export default LayoutAdmin
