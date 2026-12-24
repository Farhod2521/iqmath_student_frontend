import { LuBookText, LuUser, LuHouse, LuHistory } from 'react-icons/lu'
import { TbCheckbox, TbCoins } from 'react-icons/tb'
import { FaClipboardList, FaCoins, FaMoneyBillWave, FaTags } from 'react-icons/fa6'
import { BsBarChart } from 'react-icons/bs'
import { GoChecklist } from 'react-icons/go'
import { PiBooksLight, PiTrophy } from 'react-icons/pi'
import { PiUsers } from 'react-icons/pi'
import { PiGraduationCap } from 'react-icons/pi'
import { FiLayers } from 'react-icons/fi'
import { LuUsers } from 'react-icons/lu'
import { LuShoppingBag } from 'react-icons/lu'
import { HiChatBubbleLeftRight } from 'react-icons/hi2'
import { RiCoupon5Line } from 'react-icons/ri'
import { Award, BarChart3, Crown, Swords, Trophy, History, Gift, ClipboardList, Medal, Users, SlidersHorizontal } from 'lucide-react'
import { MdOutlinePayments, MdWarning } from 'react-icons/md'
import { FaAddressBook, FaDollarSign, FaTag } from 'react-icons/fa'
import ProductsIcon from '@/components/icons/products'
import { IoLibraryOutline } from 'react-icons/io5'
import { FaTelegramPlane } from 'react-icons/fa'
import { SOCIAL_LINKS } from '@/constants/socialLinks'

export const MenuType = { LINK: 'LINK', GROUP: 'GROUP', TITLE: 'TITLE' }

export const RolesList = {
  STUDENT: 'student',
  TEACHER: 'teacher',
  ADMIN: 'admin',
  PARENT: 'parent',
  TUTOR: 'tutor',
  SUPERADMIN: 'superadmin'
}

export const getMenuItems = (t) => [
  {
    key: 'tutor-home',
    path: '/dashboard/tutor/referrals',
    label: t('tutorHome.menuLabel'),
    icon: (isActive) => (
      <LuHouse
        className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
        size={26}
      />
    ),
    roles: [RolesList.TUTOR, RolesList.ADMIN, RolesList.SUPERADMIN],
    type: MenuType.LINK
  },
  {
    key: 'tutor-groups',
    path: '/dashboard/tutor/groups',
    label: t('tutorGroups.menuLabel'),
    icon: (isActive) => (
      <PiUsers
        className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
        size={26}
      />
    ),
    roles: [RolesList.TUTOR],
    type: MenuType.LINK
  },
  {
    key: 'parent-home',
    path: '/dashboard/parent/home',
    label: t('parentHome.menuLabel'),
    icon: (isActive) => (
      <LuHouse
        className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
        size={26}
      />
    ),
    roles: [RolesList.PARENT, RolesList.ADMIN, RolesList.SUPERADMIN],
    type: MenuType.LINK
  },
  {
    key: 'home',
    path: '/dashboard/student/home',
    label: t('studentHome.menuLabel'),
    icon: (isActive) => (
      <LuHouse
        className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
        size={26}
      />
    ),
    disabled: false,
    roles: [RolesList.STUDENT, RolesList.ADMIN, RolesList.SUPERADMIN],
    type: MenuType.LINK
  },
  {
    key: 'development-section',
    label: t('studentHome.developmentSection'),
    roles: [RolesList.STUDENT, RolesList.SUPERADMIN],
    type: MenuType.TITLE
  },
  {
    key: 'main',
    path: '/dashboard/student/subjects',
    label: t('subjects'),
    icon: (isActive) => (
      <LuBookText
        className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
        size={26}
      />
    ),
    disabled: false,
    roles: [RolesList.STUDENT, RolesList.ADMIN, RolesList.SUPERADMIN],
    type: MenuType.LINK
  },
  {
    key: 'prices',
    label: t('prices'),
    icon: (isActive) => (
      <FaDollarSign
        className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
        size={26}
      />
    ),
    disabled: false,
    roles: [RolesList.SUPERADMIN],
    type: MenuType.LINK,
    children: [
      {
        key: 'subscriptionPlans',
        path: '/dashboard/prices/subscriptionPlans',
        label: t('subscriptionPlans'),
        icon: (isActive) => (
          <FaMoneyBillWave
            className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
            size={18}
          />
        ),
        disabled: false,
        roles: [RolesList.SUPERADMIN],
        type: MenuType.LINK
      },
      {
        key: 'category',
        path: '/dashboard/prices/category',
        label: t('category'),
        icon: (isActive) => (
          <FaClipboardList
            className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
            size={18}
          />
        ),
        disabled: false,
        roles: [RolesList.SUPERADMIN],
        type: MenuType.LINK
      },
      {
        key: 'benifits',
        path: '/dashboard/prices/benifits',
        label: t('benifits'),
        icon: (isActive) => (
          <FaTags
            className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
            size={18}
          />
        ),
        disabled: false,
        roles: [RolesList.SUPERADMIN],
        type: MenuType.LINK
      }
    ]
  },
  {
    key: 'diagnostics',
    path: '/dashboard/student/diagnostics',
    label: t('diagnostics'),
    icon: (isActive) => (
      <TbCheckbox
        className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
        size={26}
      />
    ),
    disabled: false,
    roles: [RolesList.STUDENT, RolesList.SUPERADMIN],
    type: MenuType.LINK
  },
  {
    key: 'student-achievements',
    path: '/dashboard/student/achievements',
    label: t('studentAchievements.menuLabel'),
    icon: (isActive) => (
      <Award
        className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
        size={26}
      />
    ),
    disabled: false,
    roles: [RolesList.STUDENT],
    type: MenuType.LINK
  },
  {
    key: 'battle',
    path: '/dashboard/student/battle',
    label: t('battle.menuLabel'),
    icon: (isActive) => (
      <Swords
        className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
        size={24}
      />
    ),
    disabled: false,
    roles: [RolesList.STUDENT, RolesList.SUPERADMIN],
    type: MenuType.LINK,
    children: [
      {
        key: 'battle-play',
        path: '/dashboard/student/battle',
        label: t('battle.menuLabel'),
        icon: (isActive) => (
          <Swords
            className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
            size={20}
          />
        )
      },
      {
        key: 'battle-leaderboard',
        path: '/dashboard/student/battle/leaderboard',
        label: t('battle.leaderboardTitle'),
        icon: (isActive) => (
          <Trophy
            className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
            size={20}
          />
        )
      },
      {
        key: 'battle-history',
        path: '/dashboard/student/battle/history',
        label: t('battle.historyTitle'),
        icon: (isActive) => (
          <History
            className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
            size={20}
          />
        )
      }
    ]
  },
  {
    key: 'liga',
    path: '/dashboard/student/liga',
    label: t('liga'),
    icon: (isActive) => (
      <Medal
        className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
        size={24}
      />
    ),
    roles: [RolesList.STUDENT],
    type: MenuType.LINK,
    children: [
      {
        key: 'liga-home',
        path: '/dashboard/student/liga',
        label: t('ligaHomeMenu', 'Joriy mavsum'),
        icon: (isActive) => (
          <Trophy
            className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
            size={20}
          />
        )
      },
      {
        key: 'liga-seasons',
        path: '/dashboard/student/liga/seasons',
        label: t('ligaSeasonsMenu', 'Mavsumlar va g‘oliblar'),
        icon: (isActive) => (
          <Crown
            className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
            size={20}
          />
        )
      },
      {
        key: 'liga-my-history',
        path: '/dashboard/student/liga/history',
        label: t('ligaMyHistoryMenu', 'Mening tarixim'),
        icon: (isActive) => (
          <History
            className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
            size={20}
          />
        )
      }
    ]
  },
  {
    key: 'library',
    path: '/dashboard/library',
    label: t('library.page_title'),
    icon: (isActive) => (
      <IoLibraryOutline
        className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
        size={26}
      />
    ),
    roles: [RolesList.TUTOR, RolesList.STUDENT, RolesList.SUPERADMIN],
    type: MenuType.LINK
  },
  // {
  //   key: 'friends',
  //   path: '/dashboard/student/friends',
  //   label: t('friends'),
  //   icon: (isActive) => (
  //     <LuUsers
  //       className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
  //       size={26}
  //     />
  //   ),
  //   disabled: false,
  //   roles: [RolesList.STUDENT],
  //   type: MenuType.LINK
  // },

  // {
  //   key: 'chat',
  //   path: '/dashboard/student/chat',
  //   label: t('chat'),
  //   icon: (isActive) => (
  //     <HiChatBubbleLeftRight
  //       className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
  //       size={26}
  //     />
  //   ),
  //   disabled: false,
  //   roles: [RolesList.STUDENT, RolesList.ADMIN, RolesList.SUPERADMIN],
  //   type: MenuType.LINK
  // },

  {
    key: 'other-section',
    label: t('studentHome.otherSection'),
    roles: [RolesList.STUDENT, RolesList.SUPERADMIN],
    type: MenuType.TITLE
  },
  {
    key: 'products',
    label: t('products'),
    icon: (isActive) => (
      <LuShoppingBag
        className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
        size={26}
      />
    ),
    disabled: false,
    roles: [RolesList.STUDENT, RolesList.SUPERADMIN],
    type: MenuType.LINK,
    children: [
      {
        key: 'all-products',
        path: '/dashboard/student/products',
        label: t('allProducts'),
        icon: (isActive) => (
          <LuShoppingBag
            className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
            size={20}
          />
        )
      },
      {
        key: 'purchased-products',
        path: '/dashboard/student/purchased-products',
        label: t('purchasedProducts'),
        icon: (isActive) => (
          <LuShoppingBag
            className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
            size={20}
          />
        )
      }
    ]
  },

  // { asadbek
  //   key: 'products-exchange',
  //   path: '/dashboard/teacher/purchased-products',
  //   label: t('purchasedProducts'),
  //   icon: (isActive) => (
  //     <ProductsIcon
  //       className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
  //       size={20}
  //     />
  //   ),
  //   roles: [RolesList.TEACHER, RolesList.SUPERADMIN],
  //   type: MenuType.LINK
  // },
  {
    key: 'statistics',
    path: '/dashboard/teacher/statistics',
    label: t('statistics'),
    icon: (isActive) => (
      <BsBarChart
        className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
        size={26}
      />
    ),
    roles: [RolesList.TEACHER, RolesList.ADMIN, RolesList.SUPERADMIN],
    type: MenuType.LINK
  },
  {
    key: 'pupils',
    path: '/dashboard/teacher/pupils',
    label: t('users'),
    icon: (isActive) => (
      <PiUsers
        className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
        size={26}
      />
    ),
    roles: [RolesList.TEACHER, RolesList.ADMIN, RolesList.SUPERADMIN],
    type: MenuType.LINK
  },
  {
    key: 'teacher-liga',
    path: '/dashboard/teacher/liga',
    label: t('liga'),
    icon: (isActive) => (
      <Trophy
        className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
        size={24}
      />
    ),
    roles: [RolesList.TEACHER, RolesList.ADMIN, RolesList.SUPERADMIN],
    type: MenuType.LINK,
    children: [
      {
        key: 'teacher-liga-overview',
        path: '/dashboard/teacher/liga',
        label: t('ligaOverview'),
        icon: (isActive) => (
          <BarChart3
            className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
            size={20}
          />
        )
      },
      {
        key: 'teacher-liga-participants',
        path: '/dashboard/teacher/liga/participants',
        label: t('ligaParticipants'),
        icon: (isActive) => (
          <Users
            className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
            size={20}
          />
        )
      },
      {
        key: 'teacher-liga-standings',
        path: '/dashboard/teacher/liga/standings',
        label: t('ligaStandings'),
        icon: (isActive) => (
          <Trophy
            className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
            size={20}
          />
        )
      },
      {
        key: 'teacher-liga-winners',
        path: '/dashboard/teacher/liga/winners',
        label: t('ligaWinners'),
        icon: (isActive) => (
          <Crown
            className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
            size={20}
          />
        )
      }
    ]
  },
  {
    key: 'teacher-groups',
    path: '/dashboard/teacher/groups',
    label: t('tutorGroups.menuLabel'),
    icon: (isActive) => (
      <PiUsers
        className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
        size={26}
      />
    ),
    roles: [RolesList.TEACHER],
    type: MenuType.LINK
  },
  {
    key: 'teacher-achievements',
    path: '/dashboard/teacher/achievements',
    label: t('mentorAchievements.menuLabel'),
    icon: (isActive) => (
      <Medal
        className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
        size={26}
      />
    ),
    roles: [RolesList.TEACHER, RolesList.SUPERADMIN],
    type: MenuType.LINK
  },
  {
    key: 'teacher-tutor-groups',
    path: '/dashboard/teacher/tutor-groups',
    label: t('mentorTutorGroups.menuLabel'),
    icon: (isActive) => (
      <FiLayers
        className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
        size={26}
      />
    ),
    roles: [RolesList.TEACHER, RolesList.SUPERADMIN],
    type: MenuType.LINK
  },
  // {
  //   key: 'mental-games',
  //   path: '/dashboard/games',
  //   label: t('games.section.title'),
  //   icon: (isActive) => (
  //     <PiUsers
  //       className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
  //       size={26}
  //     />
  //   ),
  //   roles: [
  //     RolesList.TEACHER,
  //     RolesList.ADMIN,
  //     RolesList.SUPERADMIN,
  //     RolesList.TUTOR,
  //     RolesList.STUDENT,
  //     RolesList.PARENT
  //   ],
  //   type: MenuType.LINK
  // },

  {
    key: 'subjects',
    path: '/dashboard/teacher/subjects',
    label: t('subjects'),
    icon: (isActive) => (
      <PiBooksLight
        className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
        size={26}
      />
    ),
    roles: [RolesList.TEACHER, RolesList.ADMIN, RolesList.SUPERADMIN],
    type: MenuType.LINK
  },
  // {
  //   key: 'my-study',
  //   path: '/dashboard/teacher/my-study',
  //   label: t('groups'),
  //   icon: (isActive) => (
  //     <PiGraduationCap
  //       className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
  //       size={26}
  //     />
  //   ),
  //   roles: [RolesList.TEACHER, RolesList.ADMIN, RolesList.SUPERADMIN],
  //   type: MenuType.LINK
  // },
  // {
  //   key: 'individual',
  //   path: '/dashboard/teacher/individual',
  //   label: t('independent'),
  //   icon: (isActive) => (
  //     <GoChecklist
  //       className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
  //       size={26}
  //     />
  //   ),
  //   roles: [RolesList.TEACHER, RolesList.ADMIN, RolesList.SUPERADMIN],
  //   type: MenuType.LINK
  // },
  {
    key: 'chat',
    path: '/dashboard/student/chat/chat-box',
    label: t('chat'),
    icon: (isActive) => (
      <HiChatBubbleLeftRight
        className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
        size={26}
      />
    ),
    disabled: false,
    roles: [RolesList.STUDENT, RolesList.TEACHER, RolesList.TUTOR, RolesList.SUPERADMIN],
    type: MenuType.LINK
  },
  {
    key: 'ratings',
    path: '/dashboard/ratings',
    label: t('ratings'),
    icon: (isActive) => (
      <PiTrophy
        className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
        size={26}
      />
    ),
    roles: [RolesList.TEACHER, RolesList.ADMIN, RolesList.SUPERADMIN, RolesList.TUTOR, RolesList.STUDENT],
    type: MenuType.LINK
  },
  {
    key: 'student-examples',
    path: '/dashboard/teacher/student-examples',
    label: t('studentExamples'),
    icon: (isActive) => (
      <FiLayers
        className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
        size={26}
      />
    ),
    roles: [RolesList.TEACHER, RolesList.ADMIN, RolesList.SUPERADMIN],
    type: MenuType.LINK
  },
  {
    key: 'payments-total',
    path: '/dashboard/teacher/payments',
    label: t('payments'),
    icon: (isActive) => (
      <MdOutlinePayments
        className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
        size={26}
      />
    ),
    roles: [RolesList.TEACHER, RolesList.ADMIN, RolesList.SUPERADMIN],
    type: MenuType.LINK
  },
  {
    key: 'free-lessons',
    path: '/dashboard/teacher/free-lessons',
    label: t('freeLessonsMenu'),
    icon: (isActive) => (
      <ClipboardList
        className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
        size={24}
      />
    ),
    roles: [RolesList.TEACHER, RolesList.SUPERADMIN],
    type: MenuType.LINK
  },
  {
    key: 'trial-settings',
    path: '/dashboard/teacher/trial-settings',
    label: t('trialSettingsMenu'),
    icon: (isActive) => (
      <Gift
        className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
        size={24}
      />
    ),
    roles: [RolesList.TEACHER, RolesList.SUPERADMIN],
    type: MenuType.LINK
  },
  {
    key: 'control-panel',
    path: '/dashboard/teacher/boshqaruv',
    label: t('controlPanelMenu'),
    icon: (isActive) => (
      <SlidersHorizontal
        className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
        size={24}
      />
    ),
    roles: [RolesList.TEACHER, RolesList.SUPERADMIN],
    type: MenuType.LINK
  },

  // Parent role menu items
  // { label: t('main'), roles: [RolesList.PARENT, RolesList.SUPERADMIN], type: MenuType.TITLE },
  {
    key: 'my-children',
    path: '/dashboard/parent/my-children',
    label: t('myChildren'),
    icon: (isActive) => (
      <LuUsers
        className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
        size={26}
      />
    ),
    roles: [RolesList.PARENT, RolesList.SUPERADMIN],
    type: MenuType.LINK,
    activePatterns: ['/dashboard/parent/my-children'] // Bu path bilan boshlanadigan barcha routelar
  },
  {
    key: 'my-children-results',
    path: '/dashboard/parent/results',
    label: t('science_results'),
    icon: (isActive) => (
      <FaAddressBook
        className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
        size={26}
      />
    ),
    // Ota-ona menyusidan olib tashlangan (ma'lumotlar farzand sahifasida)
    roles: [RolesList.SUPERADMIN],
    type: MenuType.LINK
  },
  {
    key: 'cupon-users',
    path: '/dashboard/cupons/users', //
    label: t('users_with_coupons'),
    icon: (isActive) => (
      <LuUsers
        className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
        size={26}
      />
    ),
    roles: [RolesList.ADMIN, RolesList.SUPERADMIN],
    type: MenuType.LINK
  },

  {
    key: 'cupon-list',
    path: '/dashboard/cupons/list',
    label: t('coupons'),
    icon: (isActive) => (
      <RiCoupon5Line
        className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
        size={26}
      />
    ),
    disabled: false,
    roles: [RolesList.TEACHER, RolesList.ADMIN, RolesList.SUPERADMIN],
    type: MenuType.LINK
  },
  {
    key: 'payment-panel',
    path: '/dashboard/tutor/payment',
    label: t('tutorPayments.paymentpanel'),
    icon: (isActive) => (
      <MdOutlinePayments
        className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
        size={26}
      />
    ),
    disabled: false,
    roles: [RolesList.ADMIN],
    type: MenuType.LINK
  },
  { roles: [RolesList.TEACHER, RolesList.SUPERADMIN], type: MenuType.GROUP },
  {
    key: 'data-teacher-fine',
    path: '/dashboard/pages/fine',
    label: t('Jarimalarim'),
    icon: (isActive) => (
      <MdWarning
        className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
        size={26}
      />
    ),
    roles: [RolesList.SUPERADMIN],
    type: MenuType.LINK
  },
  {
    key: 'coins',
    path: '/dashboard/student/coins',
    label: t('points'),
    icon: (isActive) => (
      <FaCoins
        className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
        size={26}
      />
    ),
    disabled: false,
    roles: [RolesList.SUPERADMIN],
    type: MenuType.LINK
  },
  {
    key: 'ball-coins-history',
    path: '/dashboard/student/ball-coins-history',
    label: t('pointsHistory'),
    icon: (isActive) => (
      <TbCoins
        className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
        size={26}
      />
    ),
    disabled: false,
    roles: [RolesList.SUPERADMIN],
    type: MenuType.LINK
  },
  {
    key: 'teacher-profile',
    path: '/dashboard/teacher/profile',
    label: t('profile'),
    icon: (isActive) => (
      <LuUser
        className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
        size={26}
      />
    ),
    disabled: false,
    roles: [RolesList.TEACHER, RolesList.ADMIN],
    type: MenuType.LINK
  },
  {
    key: 'parent-qr',
    path: '/dashboard/student/parent-qr',
    label: t('parentQr.menuLabel'),
    icon: (isActive) => (
      <LuUsers
        className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
        size={26}
      />
    ),
    disabled: false,
    roles: [RolesList.STUDENT],
    type: MenuType.LINK
  },
  {
    key: 'profile',
    path: '/dashboard/student/profile',
    label: t('profile'),
    icon: (isActive) => (
      <LuUser
        className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
        size={26}
      />
    ),
    disabled: false,
    roles: [RolesList.STUDENT],
    type: MenuType.LINK
  },
  // {
  //   key: 'profile',
  //   path: '/dashboard/student/convert',
  //   label: t('profile'),
  //   icon: (isActive) => (
  //     <LuUser
  //       className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
  //       size={26}
  //     />
  //   ),
  //   disabled: false,
  //   roles: [RolesList.STUDENT],
  //   type: MenuType.LINK
  // },
  {
    key: 'parent-profile',
    path: '/dashboard/parent/profile',
    label: t('profile'),
    icon: (isActive) => (
      <LuUser
        className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
        size={26}
      />
    ),
    roles: [RolesList.PARENT],
    type: MenuType.LINK
  },
  {
    key: 'tutor-profile',
    path: '/dashboard/tutor/profile',
    label: t('profile'),
    icon: (isActive) => (
      <LuUser
        className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
        size={26}
      />
    ),
    roles: [RolesList.TUTOR],
    type: MenuType.LINK
  },
  {
    // Tarix — ball, tanga, so'm va gol bo'yicha barcha kirim/chiqimlar
    key: 'wallet-history',
    path: '/dashboard/student/history',
    label: t('walletHistoryMenu', 'Tarix'),
    icon: (isActive) => (
      <LuHistory
        className={isActive ? 'text-white' : 'text-[#5d87ff] group-hover:text-white transition-colors duration-300'}
        size={24}
      />
    ),
    roles: [RolesList.STUDENT],
    type: MenuType.LINK
  },
  {
    // Bog'lanish — yordam uchun Telegram (@Iqmath_help), yangi oynada ochiladi.
    // Faqat oddiy Start tarifida (Start Pro'da "Chat" bor) — SidebarMenu'da filtrlanadi
    key: 'contact-help',
    path: SOCIAL_LINKS.telegramHelp,
    external: true,
    label: t('contact', 'Bog‘lanish'),
    icon: () => (
      <FaTelegramPlane
        className="text-[#5d87ff] group-hover:text-white transition-colors duration-300"
        size={24}
      />
    ),
    roles: [RolesList.STUDENT],
    type: MenuType.LINK
  }
]

export const getMenuItemClasses = (isActive, disabled) => {
  const base =
    'flex gap-x-[10px] items-center py-[11px] px-[14px] rounded-[14px] transition-all duration-300 font-medium text-[14px] group'
  const active = 'bg-[#5d87ff] text-white font-semibold shadow-md shadow-[#5d87ff]/25'
  const inactive =
    'text-[#5A6A85] hover:bg-[#5d87ff] hover:text-white dark:bg-transparent dark:hover:bg-[#5d87ff] dark:text-white'
  const disabledCls = 'opacity-50 cursor-not-allowed pointer-events-none'
  return `${base} ${disabled ? disabledCls : isActive ? active : inactive}`
}
