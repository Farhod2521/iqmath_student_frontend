import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, ChevronUp, Info, Layers, Loader2, MessageCircleMore, Rocket, Send, Smartphone, Snowflake, Sparkles, UserRound } from 'lucide-react'
import toast from 'react-hot-toast'
import { request } from '@/services/api'
import { URLS } from '@/constants/url'

const TEXTS = {
  uz: {
    title: 'Boshqaruv',
    subtitle: 'O‘quvchilar uchun funksiyalarni yoqing yoki o‘chiring',
    startSection: 'Start tarifi',
    mentorSection: 'Mentor',
    on: 'Yoqilgan',
    off: 'O‘chirilgan',
    saving: 'Saqlanmoqda...',
    saved: 'Sozlama saqlandi',
    error: 'Xatolik yuz berdi',
    howItWorks: 'Qanday ishlaydi?',
    allClassesTitle: 'Barcha sinflar ko‘rinsin',
    allClassesDesc: 'Yoqilsa — Start tarifidagi o‘quvchiga barcha sinflar ko‘rinadi. O‘chirilsa — faqat o‘zi tanlagan sinf ko‘rinadi.',
    allClassesOn: 'Barcha sinflar',
    allClassesOnDesc: 'Start tarifidagi o‘quvchiga barcha sinflar ko‘rinadi.',
    allClassesOff: 'Faqat tanlangan sinf',
    allClassesOffDesc: 'O‘quvchi faqat o‘zi tanlagan sinfni ko‘radi.',
    chatTitle: 'Chat ko‘rinsin',
    chatDesc: 'Start tarifidagi o‘quvchilar uchun chat bo‘limini ko‘rsatish.',
    mentorTitle: 'Mentorga savol yuborish',
    mentorDesc: 'Start tarifidagi o‘quvchilar masala bo‘yicha mentorga savol yubora oladi.',
    effectSection: 'Effekt',
    snowTitle: 'Qor effekti',
    snowDesc: 'Yoqilsa — mobil ilovada barcha foydalanuvchilar ekranida qor yog‘adi. O‘chirilsa — qor ko‘rinmaydi.',
    mobileBadge: 'Mobil',
    proNote: 'Start Pro tarifida bu imkoniyatlarning barchasi doim ochiq.',
    versionSection: 'Mobil ilova versiyasi',
    versionHint:
      'Yangi versiya Play Market yoki App Store’da chiqqandan keyin shu yerga uning raqamini yozing (masalan, 1.2.0). Eski versiyadagi foydalanuvchilarga ilovani ochganda “Yangilang” oynasi chiqadi.',
    versionWarn: 'Versiyani do‘konda chiqmasdan oldin yozmang — aks holda foydalanuvchi do‘konda yangilanishni topa olmaydi.',
    androidTitle: 'Android — Play Market',
    iosTitle: 'iOS — App Store',
    latestVersion: 'So‘nggi versiya',
    forceTitle: 'Majburiy yangilash',
    forceOn: 'Yangilamaguncha ilova ochilmaydi',
    forceOff: '“Keyinroq” tugmasi bor (kuniga bir marta eslatadi)',
    save: 'Saqlash',
    invalidVersion: 'Versiya 1.2.0 ko‘rinishida bo‘lishi kerak'
  },
  ru: {
    title: 'Управление',
    subtitle: 'Включайте или отключайте функции для учеников',
    startSection: 'Тариф Start',
    mentorSection: 'Ментор',
    on: 'Включено',
    off: 'Отключено',
    saving: 'Сохранение...',
    saved: 'Настройка сохранена',
    error: 'Произошла ошибка',
    howItWorks: 'Как это работает?',
    allClassesTitle: 'Показывать все классы',
    allClassesDesc: 'Включено — ученику тарифа Start видны все классы. Отключено — только выбранный им класс.',
    allClassesOn: 'Все классы',
    allClassesOnDesc: 'Ученику тарифа Start видны все классы.',
    allClassesOff: 'Только выбранный класс',
    allClassesOffDesc: 'Ученик видит только выбранный им класс.',
    chatTitle: 'Показывать чат',
    chatDesc: 'Показывать раздел чата ученикам тарифа Start.',
    mentorTitle: 'Отправка вопроса ментору',
    mentorDesc: 'Ученики тарифа Start могут отправить вопрос ментору по задаче.',
    effectSection: 'Эффект',
    snowTitle: 'Эффект снега',
    snowDesc: 'Включено — в мобильном приложении у всех пользователей идёт снег. Отключено — снега нет.',
    mobileBadge: 'Mobile',
    proNote: 'В тарифе Start Pro все эти возможности всегда открыты.',
    versionSection: 'Версия мобильного приложения',
    versionHint:
      'После выхода новой версии в Play Market или App Store впишите сюда её номер (например, 1.2.0). Пользователям старой версии при открытии приложения появится окно «Обновите».',
    versionWarn: 'Не указывайте версию до её появления в магазине — иначе пользователь не найдёт обновление.',
    androidTitle: 'Android — Play Market',
    iosTitle: 'iOS — App Store',
    latestVersion: 'Последняя версия',
    forceTitle: 'Обязательное обновление',
    forceOn: 'Без обновления приложение не откроется',
    forceOff: 'Есть кнопка «Позже» (напоминает раз в день)',
    save: 'Сохранить',
    invalidVersion: 'Версия должна быть в формате 1.2.0'
  }
}

const QUERY_KEY = ['tariff-features']

function Toggle({ checked, disabled, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-[30px] w-[52px] shrink-0 items-center rounded-full transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40 disabled:cursor-not-allowed ${
        checked ? 'bg-[#2563EB]' : 'bg-[#CBD5E1]'
      }`}
    >
      <span
        className={`inline-block h-[24px] w-[24px] rounded-full bg-white shadow-sm transition-transform duration-200 ${
          checked ? 'translate-x-[25px]' : 'translate-x-[3px]'
        }`}
      />
    </button>
  )
}

function StatusLine({ checked, saving, text }) {
  if (saving) {
    return (
      <span className="mt-2 inline-flex items-center gap-2 text-[13px] font-medium text-[#64748B]">
        <Loader2 size={13} className="animate-spin" />
        {text.saving}
      </span>
    )
  }
  return (
    <span
      className={`mt-2 inline-flex items-center gap-2 text-[13px] font-medium ${checked ? 'text-[#16A34A]' : 'text-[#64748B]'}`}
    >
      <span className={`h-2 w-2 rounded-full ${checked ? 'bg-[#22C55E]' : 'bg-[#94A3B8]'}`} />
      {checked ? text.on : text.off}
    </span>
  )
}

function SettingRow({ icon: Icon, iconClass, title, description, badge, checked, saving, onChange, text, children }) {
  return (
    <div className="py-5">
      <div className="flex items-start gap-4">
        <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] ${iconClass}`}>
          <Icon size={22} strokeWidth={1.8} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-[16px] font-semibold text-[#0B1B3F]">{title}</h3>
            {badge && (
              <span className="rounded-md bg-[#EFF6FF] px-2 py-0.5 text-[12px] font-semibold text-[#2563EB]">{badge}</span>
            )}
          </div>
          <p className="mt-1 max-w-[760px] text-[14px] leading-[20px] text-[#64748B]">{description}</p>
          <StatusLine checked={checked} saving={saving} text={text} />
        </div>
        <div className="self-center">
          <Toggle checked={checked} disabled={saving} onChange={onChange} label={title} />
        </div>
      </div>
      {children}
    </div>
  )
}

function HowItWorks({ allClasses, text }) {
  const [open, setOpen] = useState(true)
  const options = [
    { active: allClasses, icon: Check, title: text.allClassesOn, desc: text.allClassesOnDesc },
    { active: !allClasses, icon: UserRound, title: text.allClassesOff, desc: text.allClassesOffDesc }
  ]

  return (
    <div className="mt-4 rounded-[16px] border border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:ml-16">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-2 text-left"
      >
        <span className="flex items-center gap-2 text-[14px] font-semibold text-[#0B1B3F]">
          <Info size={18} className="text-[#2563EB]" />
          {text.howItWorks}
        </span>
        <ChevronUp size={18} className={`text-[#64748B] transition-transform ${open ? '' : 'rotate-180'}`} />
      </button>
      {open && (
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
          {options.map(({ active, icon: Icon, title, desc }) => (
            <div
              key={title}
              className={`flex items-start gap-3 rounded-[12px] border p-3 transition-colors ${
                active ? 'border-[#BBF7D0] bg-[#F0FDF4]' : 'border-[#E2E8F0] bg-white'
              }`}
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                  active ? 'bg-[#22C55E] text-white' : 'bg-[#F1F5F9] text-[#64748B]'
                }`}
              >
                <Icon size={15} strokeWidth={2.2} />
              </span>
              <div>
                <p className="text-[14px] font-semibold text-[#0B1B3F]">{title}</p>
                <p className="mt-0.5 text-[13px] leading-[18px] text-[#64748B]">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function SectionCard({ icon: Icon, title, children }) {
  return (
    <div className="rounded-[20px] border border-[#E2E8F0] bg-white px-6 pt-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="flex items-center gap-3 border-b border-[#EEF2F7] pb-4">
        <Icon size={22} className="text-[#2563EB]" strokeWidth={1.9} />
        <h2 className="text-[18px] font-bold text-[#0B1B3F]">{title}</h2>
      </div>
      <div className="divide-y divide-[#EEF2F7]">{children}</div>
    </div>
  )
}

const VERSION_KEY = ['mobile-version']
const VERSION_RE = /^\d+(\.\d+){0,3}$/

function VersionRow({ platform, title, iconClass, data, text, onSaved }) {
  const versionKey = `${platform}_latest_version`
  const forceKey = `${platform}_force_update`
  const [version, setVersion] = useState(data?.[versionKey] || '')
  const [force, setForce] = useState(!!data?.[forceKey])
  const [saving, setSaving] = useState(false)

  const trimmed = version.trim()
  const valid = VERSION_RE.test(trimmed)
  const changed = trimmed !== (data?.[versionKey] || '') || force !== !!data?.[forceKey]

  const save = async () => {
    if (!valid) {
      toast.error(text.invalidVersion)
      return
    }
    setSaving(true)
    try {
      const res = await request.patch(URLS.mobileVersion, { [versionKey]: trimmed, [forceKey]: force })
      onSaved(res.data)
      toast.success(text.saved)
    } catch (err) {
      const data = err?.response?.data
      toast.error(data?.[versionKey]?.[0] || data?.detail || text.error)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="py-5">
      <div className="flex items-start gap-4">
        <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] ${iconClass}`}>
          <Smartphone size={22} strokeWidth={1.8} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-[16px] font-semibold text-[#0B1B3F]">{title}</h3>
            <span className="rounded-md bg-[#EFF6FF] px-2 py-0.5 text-[12px] font-semibold text-[#2563EB]">
              {text.mobileBadge}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap items-end gap-4">
            <label className="flex flex-col gap-1">
              <span className="text-[13px] font-medium text-[#64748B]">{text.latestVersion}</span>
              <input
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                placeholder="1.2.0"
                inputMode="decimal"
                className={`h-11 w-[140px] rounded-[12px] border px-3 text-[15px] font-semibold text-[#0B1B3F] outline-none transition-colors focus:border-[#2563EB] ${
                  trimmed && !valid ? 'border-[#EF4444]' : 'border-[#E2E8F0]'
                }`}
              />
            </label>

            <div className="flex items-center gap-3">
              <Toggle checked={force} disabled={saving} onChange={setForce} label={text.forceTitle} />
              <div>
                <p className="text-[14px] font-semibold text-[#0B1B3F]">{text.forceTitle}</p>
                <p className="text-[13px] text-[#64748B]">{force ? text.forceOn : text.forceOff}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={save}
              disabled={!changed || saving}
              className="ml-auto inline-flex h-11 items-center gap-2 rounded-[12px] bg-[#2563EB] px-5 text-[14px] font-semibold text-white transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
            >
              {saving && <Loader2 size={15} className="animate-spin" />}
              {text.save}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function MobileVersionSection({ text }) {
  const queryClient = useQueryClient()
  const { data, isLoading } = useQuery(VERSION_KEY, () => request.get(URLS.mobileVersion).then((res) => res.data))
  const onSaved = (next) => queryClient.setQueryData(VERSION_KEY, next)

  return (
    <SectionCard icon={Smartphone} title={text.versionSection}>
      <div className="py-4">
        <p className="flex items-start gap-2 text-[14px] leading-[20px] text-[#64748B]">
          <Info size={17} className="mt-[1px] shrink-0 text-[#2563EB]" />
          {text.versionHint}
        </p>
        <p className="mt-2 rounded-[12px] bg-[#FFF7ED] px-3 py-2 text-[13px] leading-[18px] text-[#C2410C]">
          {text.versionWarn}
        </p>
      </div>
      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="animate-spin text-[#2563EB]" size={22} />
        </div>
      ) : (
        <>
          <VersionRow
            key={`android-${data?.android_latest_version}-${data?.android_force_update}`}
            platform="android"
            title={text.androidTitle}
            iconClass="bg-[#F0FDF4] text-[#16A34A]"
            data={data}
            text={text}
            onSaved={onSaved}
          />
          <VersionRow
            key={`ios-${data?.ios_latest_version}-${data?.ios_force_update}`}
            platform="ios"
            title={text.iosTitle}
            iconClass="bg-[#F1F5F9] text-[#0B1B3F]"
            data={data}
            text={text}
            onSaved={onSaved}
          />
        </>
      )}
    </SectionCard>
  )
}

export default function ControlPanel() {
  const { i18n } = useTranslation()
  const text = TEXTS[i18n.language === 'ru' ? 'ru' : 'uz']
  const queryClient = useQueryClient()
  const [savingKey, setSavingKey] = useState(null)

  const { data: settings, isLoading } = useQuery(QUERY_KEY, () =>
    request.get(URLS.tariffFeatures).then((res) => res.data)
  )

  const update = async (key, value) => {
    const previous = settings
    setSavingKey(key)
    // Darhol ko'rinsin; xato bo'lsa qaytariladi
    queryClient.setQueryData(QUERY_KEY, { ...previous, [key]: value })
    try {
      const res = await request.patch(URLS.tariffFeatures, { [key]: value })
      queryClient.setQueryData(QUERY_KEY, res.data)
      toast.success(text.saved)
    } catch (err) {
      queryClient.setQueryData(QUERY_KEY, previous)
      toast.error(err?.response?.data?.detail || text.error)
    } finally {
      setSavingKey(null)
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <Loader2 className="animate-spin text-[#2563EB]" size={28} />
      </div>
    )
  }

  const value = (key) => !!settings?.[key]
  const rowProps = (key) => ({
    checked: value(key),
    saving: savingKey === key,
    onChange: (v) => update(key, v),
    text
  })

  return (
    <div className="flex w-full flex-col gap-5 pb-6">
      <div>
        <h1 className="text-[28px] font-extrabold text-[#0B1B3F]">{text.title}</h1>
        <p className="mt-1 text-[15px] text-[#64748B]">{text.subtitle}</p>
      </div>

      <SectionCard icon={Rocket} title={text.startSection}>
        <SettingRow
          icon={Layers}
          iconClass="bg-[#F3F0FF] text-[#7C3AED]"
          title={text.allClassesTitle}
          description={text.allClassesDesc}
          badge="Start"
          {...rowProps('start_all_classes')}
        >
          <HowItWorks allClasses={value('start_all_classes')} text={text} />
        </SettingRow>
        <SettingRow
          icon={MessageCircleMore}
          iconClass="bg-[#FFF4EB] text-[#F97316]"
          title={text.chatTitle}
          description={text.chatDesc}
          badge="Start"
          {...rowProps('start_chat')}
        />
      </SectionCard>

      <SectionCard icon={UserRound} title={text.mentorSection}>
        <SettingRow
          icon={Send}
          iconClass="bg-[#EFF6FF] text-[#2563EB]"
          title={text.mentorTitle}
          description={text.mentorDesc}
          badge="Start"
          {...rowProps('start_send_to_mentor')}
        />
      </SectionCard>

      <SectionCard icon={Sparkles} title={text.effectSection}>
        <SettingRow
          icon={Snowflake}
          iconClass="bg-[#ECFEFF] text-[#0891B2]"
          title={text.snowTitle}
          description={text.snowDesc}
          badge={text.mobileBadge}
          {...rowProps('snow_effect')}
        />
      </SectionCard>

      <MobileVersionSection text={text} />

      <p className="flex items-center gap-2 text-[13px] text-[#64748B]">
        <Info size={15} className="text-[#94A3B8]" />
        {text.proNote}
      </p>
    </div>
  )
}
