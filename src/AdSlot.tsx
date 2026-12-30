import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import {
  ADSTERRA_UNITS,
  AD_SLOTS,
  adsEnabled,
  liveAdsEnabled,
  type AdSlotConfig,
  type AdSlotName,
  type AdsterraUnitConfig,
} from './config/adSlots'

const STACK_LAYOUT_QUERY = '(max-width: 1664px)'
const PHONE_LAYOUT_QUERY = '(max-width: 650px)'

type AdSlotCSSProperties = CSSProperties & {
  '--ad-wide-width': string
  '--ad-wide-ratio': string
  '--ad-wide-min-height': string
  '--ad-medium-width': string
  '--ad-medium-ratio': string
  '--ad-compact-width': string
  '--ad-compact-ratio': string
  '--ad-stack-width': string
  '--ad-stack-ratio': string
  '--ad-stack-min-height': string
}

function subscribeToStackLayout(onChange: () => void) {
  const mediaQuery = window.matchMedia(STACK_LAYOUT_QUERY)
  mediaQuery.addEventListener('change', onChange)
  return () => mediaQuery.removeEventListener('change', onChange)
}

function getStackLayoutSnapshot() {
  return typeof window !== 'undefined' && window.matchMedia(STACK_LAYOUT_QUERY).matches
}

function useStackLayout() {
  return useSyncExternalStore(subscribeToStackLayout, getStackLayoutSnapshot, () => false)
}

function subscribeToPhoneLayout(onChange: () => void) {
  const mediaQuery = window.matchMedia(PHONE_LAYOUT_QUERY)
  mediaQuery.addEventListener('change', onChange)
  return () => mediaQuery.removeEventListener('change', onChange)
}

function getPhoneLayoutSnapshot() {
  return typeof window !== 'undefined' && window.matchMedia(PHONE_LAYOUT_QUERY).matches
}

function usePhoneLayout() {
  return useSyncExternalStore(subscribeToPhoneLayout, getPhoneLayoutSnapshot, () => false)
}

function isMobileSlotVisible(slotName: AdSlotName) {
  const slot: AdSlotConfig = AD_SLOTS[slotName]
  return slot.enabled !== false && slot.mobileEnabled === true
}

function isAdFrameErrorMessage(value: unknown): value is { type: 'qrmaster-ad-frame-error'; slotId: string } {
  return typeof value === 'object'
    && value !== null
    && 'type' in value
    && value.type === 'qrmaster-ad-frame-error'
    && 'slotId' in value
    && typeof value.slotId === 'string'
}

function buildAdFrameDocument(slotId: string, unit: AdsterraUnitConfig) {
  const reportErrors = `<script>
(function () {
  function report() {
    parent.postMessage({ type: 'qrmaster-ad-frame-error', slotId: ${JSON.stringify(slotId)} }, '*');
  }
  window.addEventListener('error', function (event) {
    event.preventDefault();
    report();
  });
  document.addEventListener('error', function (event) {
    if (event.target instanceof HTMLScriptElement) report();
  }, true);
  window.addEventListener('unhandledrejection', function (event) {
    event.preventDefault();
    report();
  });
})();
</script>`
  const nativeContainerStyle = unit.containerId
    ? `#${unit.containerId} { width: 100%; height: 100%; overflow: hidden; }`
    : ''

  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <style>html, body { width: 100%; height: 100%; margin: 0; padding: 0; overflow: hidden; } body { position: relative; } ${nativeContainerStyle}</style>
  ${reportErrors}
</head>
<body>${unit.getCode}</body>
</html>`
}

function AdsterraFrame({ slotId, unit }: { slotId: string; unit: AdsterraUnitConfig }) {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const [hasError, setHasError] = useState(false)

  useEffect(() => {
    const handleMessage = (event: MessageEvent<unknown>) => {
      if (event.source !== iframeRef.current?.contentWindow) return
      if (!isAdFrameErrorMessage(event.data) || event.data.slotId !== slotId) return
      setHasError(true)
    }

    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [slotId])

  return (
    <>
      <iframe
        ref={iframeRef}
        className="ad-slot-iframe"
        title={`${unit.name} advertisement`}
        srcDoc={buildAdFrameDocument(slotId, unit)}
        sandbox="allow-scripts allow-popups allow-forms allow-popups-to-escape-sandbox"
        loading="lazy"
        onError={() => setHasError(true)}
      />
      {hasError && (
        <span className="ad-slot-error" role="status">
          Ad unavailable; reserved space retained.
        </span>
      )}
    </>
  )
}

export function AdSlot({
  slotName,
  className = '',
}: {
  slotName: AdSlotName
  className?: string
}) {
  const isStackLayout = useStackLayout()
  const isPhoneLayout = usePhoneLayout()
  const slot: AdSlotConfig = AD_SLOTS[slotName]
  if (!adsEnabled || slot.enabled === false || (isPhoneLayout && !isMobileSlotVisible(slotName))) return null

  const wide = slot.sizes.wide
  const medium = slot.sizes.medium ?? wide
  const compact = slot.sizes.compact ?? medium
  const stack = slot.stackFallback?.size ?? wide
  const activeStackFallback = isStackLayout ? slot.stackFallback : undefined
  const unitName = activeStackFallback?.unit ?? slot.unit
  const unit = unitName ? ADSTERRA_UNITS[unitName] : undefined
  const live = liveAdsEnabled && unit !== undefined
  const style: AdSlotCSSProperties = {
    '--ad-wide-width': `${wide.width}px`,
    '--ad-wide-ratio': `${wide.width} / ${wide.height}`,
    '--ad-wide-min-height': `${wide.minHeight ?? 0}px`,
    '--ad-medium-width': `${medium.width}px`,
    '--ad-medium-ratio': `${medium.width} / ${medium.height}`,
    '--ad-compact-width': `${compact.width}px`,
    '--ad-compact-ratio': `${compact.width} / ${compact.height}`,
    '--ad-stack-width': `${stack.width}px`,
    '--ad-stack-ratio': `${stack.width} / ${stack.height}`,
    '--ad-stack-min-height': `${stack.minHeight ?? 0}px`,
  }

  return (
    <div
      className={`ad-slot ad-slot-${slotName} ${live ? 'ad-slot-live' : 'ad-slot-preview'}${className ? ` ${className}` : ''}`}
      data-ad-slot={slot.id}
      data-ad-format={activeStackFallback?.format ?? slot.format ?? 'banner'}
      data-ad-stack-fallback={slot.stackFallback?.format}
      data-ad-unit-id={unit?.unitId}
      data-ad-live={live ? 'true' : 'false'}
      data-ad-mobile-hidden={slot.mobileEnabled === true ? undefined : 'true'}
      role="region"
      aria-label={slot.label}
      style={style}
    >
      {live && unit ? (
        <AdsterraFrame key={`${slot.id}-${unit.unitId}`} slotId={slot.id} unit={unit} />
      ) : (
        <span className="ad-slot-preview-label">
          <span>{unit?.name ?? slot.label}</span>
          <code>{unit?.unitId ?? slot.id}</code>
        </span>
      )}
    </div>
  )
}

export function AdSidebar({
  side,
  lowerSlotName,
}: {
  side: 'left' | 'right'
  lowerSlotName?: AdSlotName
}) {
  const isPhoneLayout = usePhoneLayout()
  if (!adsEnabled) return null

  const upperSlots: [AdSlotName, AdSlotName] = side === 'left'
    ? ['left-sidebar-upper', 'left-sidebar-upper-companion']
    : ['right-sidebar-upper', 'right-sidebar-upper-companion']
  const defaultLowerSlot = side === 'left' ? 'left-sidebar-lower' : 'right-sidebar-lower'
  const lowerSlot = lowerSlotName ?? defaultLowerSlot
  const showUpperSlots = !isPhoneLayout || upperSlots.some(isMobileSlotVisible)
  const showLowerSlot = !isPhoneLayout || isMobileSlotVisible(lowerSlot)

  if (isPhoneLayout && !showUpperSlots && !showLowerSlot) return null

  return (
    <aside className="side-ad" aria-label={`${side === 'left' ? 'Left' : 'Right'} sidebar advertisements`}>
      {showUpperSlots && (
        <div className="side-ad-upper-pair">
          {upperSlots.map((slotName) => <AdSlot key={slotName} slotName={slotName} />)}
        </div>
      )}
      {showLowerSlot && <AdSlot slotName={lowerSlot} />}
    </aside>
  )
}

export function EditorialAdLayout({
  children,
  sidebarBottomSlots,
}: {
  children: ReactNode
  sidebarBottomSlots?: { left: AdSlotName; right: AdSlotName }
}) {
  if (!adsEnabled) return <>{children}</>

  return (
    <div className="editorial-ad-layout">
      <AdSidebar side="left" lowerSlotName={sidebarBottomSlots?.left} />
      <div className="editorial-main-content">{children}</div>
      <AdSidebar side="right" lowerSlotName={sidebarBottomSlots?.right} />
    </div>
  )
}
