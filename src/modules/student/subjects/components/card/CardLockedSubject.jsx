import { usePricingModalStore } from '@/store'
import CardSubject from './CardSubject'

// Obuna yo'q fan (yoki Start tarifida tanlanmagan fan — `requires_pro`) — bosilganda tarif oynasi ochiladi
const CardLockedSubject = ({ item, theme }) => {
  const { openPricingModal } = usePricingModalStore()

  return (
    <CardSubject
      item={item}
      theme={theme}
      locked
      requiresPro={!!item?.requires_pro}
      onClick={() => openPricingModal(0)}
    />
  )
}

export default CardLockedSubject
