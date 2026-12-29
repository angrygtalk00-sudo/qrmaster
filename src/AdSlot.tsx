import type { CSSProperties, ReactNode } from 'react'
import { AD_SLOTS, adsEnabled, type AdSlotConfig, type AdSlotName } from './config/adSlots'

type AdSlotCSSProperties = CSSProperties & {
  '--ad-wide-width': string
  '--ad-wide-ratio': string
  '--ad-wide-min-height': string
  '--ad-medium-width': string
  '--ad-medium-ratio': string
  '--ad-compact-width': string
  '--ad-compact-ratio': string
}

export function AdSlot({
  slotName,
  className = '',
}: {
  slotName: AdSlotName
  className?: string
}) {
  if (!adsEnabled) return null

  const slot: AdSlotConfig = AD_SLOTS[slotName]
  const wide = slot.sizes.wide
  const medium = slot.sizes.medium ?? wide
  const compact = slot.sizes.compact ?? medium
  const style: AdSlotCSSProperties = {
    '--ad-wide-width': `${wide.width}px`,
    '--ad-wide-ratio': `${wide.width} / ${wide.height}`,
    '--ad-wide-min-height': `${wide.minHeight ?? 0}px`,
    '--ad-medium-width': `${medium.width}px`,
    '--ad-medium-ratio': `${medium.width} / ${medium.height}`,
    '--ad-compact-width': `${compact.width}px`,
    '--ad-compact-ratio': `${compact.width} / ${compact.height}`,
  }

  return (
    <div
      className={`ad-slot ad-slot-${slotName}${className ? ` ${className}` : ''}`}
      data-ad-slot={slot.id}
      role="region"
      aria-label={slot.label}
      style={style}
    />
  )
}

export function AdSidebar({ side }: { side: 'left' | 'right' }) {
  if (!adsEnabled) return null

  const upperSlot = side === 'left' ? 'left-sidebar-upper' : 'right-sidebar-upper'
  const lowerSlot = side === 'left' ? 'left-sidebar-lower' : 'right-sidebar-lower'

  return (
    <aside className="side-ad" aria-label={`${side === 'left' ? 'Left' : 'Right'} sidebar advertisements`}>
      <AdSlot slotName={upperSlot} />
      <AdSlot slotName={lowerSlot} />
    </aside>
  )
}

export function EditorialAdLayout({ children }: { children: ReactNode }) {
  if (!adsEnabled) return <>{children}</>

  return (
    <div className="editorial-ad-layout">
      <AdSidebar side="left" />
      <div className="editorial-main-content">{children}</div>
      <AdSidebar side="right" />
    </div>
  )
}
