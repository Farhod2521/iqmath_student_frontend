// Kitoblar ustidagi bitiruvchi shapkasi — "Mening guruhlarim" sahifasi uchun dekorativ rasm
const GroupsHeroIllustration = ({ className = '' }) => (
  <svg viewBox="0 0 260 170" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="ghi-orange" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFB547" />
        <stop offset="1" stopColor="#F08A1C" />
      </linearGradient>
      <linearGradient id="ghi-blue" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#4F86FF" />
        <stop offset="1" stopColor="#1F4FE0" />
      </linearGradient>
      <linearGradient id="ghi-cap" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#3C4458" />
        <stop offset="1" stopColor="#1E2433" />
      </linearGradient>
      <linearGradient id="ghi-page" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFFFFF" />
        <stop offset="1" stopColor="#E6EBF5" />
      </linearGradient>
      <linearGradient id="ghi-gold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFD54A" />
        <stop offset="1" stopColor="#F5A70B" />
      </linearGradient>
    </defs>

    {/* soya */}
    <ellipse cx="120" cy="162" rx="92" ry="6" fill="#1F4FE0" opacity="0.08" />

    {/* pastki kitob (to'q sariq) */}
    <path d="M30 128 L178 116 L206 128 L58 142 Z" fill="url(#ghi-orange)" />
    <path d="M58 142 L206 128 L206 148 L58 162 Z" fill="#E07A10" />
    <path d="M30 128 L58 142 L58 162 L30 148 Z" fill="#F7A43B" />
    <path d="M60 145 L204 131 L204 145 L60 159 Z" fill="url(#ghi-page)" />

    {/* o'rta kitob (ko'k) */}
    <path d="M44 96 L186 84 L214 96 L72 110 Z" fill="url(#ghi-blue)" />
    <path d="M72 110 L214 96 L214 118 L72 132 Z" fill="#1A44C7" />
    <path d="M44 96 L72 110 L72 132 L44 118 Z" fill="#3A73FF" />
    <path d="M74 113 L212 99 L212 115 L74 129 Z" fill="url(#ghi-page)" />

    {/* shapka asosi */}
    <path d="M100 70 C100 92 168 92 168 70 L168 58 L100 58 Z" fill="url(#ghi-cap)" />
    {/* shapka tepasi (romb) */}
    <path d="M134 18 L214 46 L134 74 L54 46 Z" fill="#2A3142" />
    <path d="M134 22 L206 46 L134 70 L62 46 Z" fill="url(#ghi-cap)" />
    {/* popuk */}
    <circle cx="134" cy="46" r="4" fill="url(#ghi-gold)" />
    <path d="M134 46 L188 60 L188 92" stroke="url(#ghi-gold)" strokeWidth="3" strokeLinecap="round" />
    <path d="M182 90 L194 90 L197 112 C197 116 179 116 179 112 Z" fill="url(#ghi-gold)" />
  </svg>
)

export default GroupsHeroIllustration
