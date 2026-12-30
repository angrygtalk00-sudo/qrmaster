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
const AD_FAILURE_BASE_COOLDOWN_MS = 30_000
const AD_FAILURE_MAX_COOLDOWN_MS = 5 * 60_000

type AdUnitFailure = {
  failures: number
  retryAt: number
}

const adUnitFailures = new Map<string, AdUnitFailure>()
const adUnitFailureListeners = new Set<(unitId: string) => void>()
const activeAdUnits = new Set<string>()
const attemptedAdUnits = new Set<string>()
let adScriptQueue: Promise<void> = Promise.resolve()

function enqueueAdScriptTask(task: () => Promise<void>) {
  const result = adScriptQueue.then(task, task)
  adScriptQueue = result.then(() => undefined, () => undefined)
  return result
}

function isUnitCoolingDown(unitId: string) {
  return (adUnitFailures.get(unitId)?.retryAt ?? 0) > Date.now()
}

function recordUnitFailure(unitId: string) {
  const now = Date.now()
  const previous = adUnitFailures.get(unitId)
  if (previous && previous.retryAt > now) return

  const failures = (previous?.failures ?? 0) + 1
  const cooldown = Math.min(
    AD_FAILURE_BASE_COOLDOWN_MS * 2 ** Math.min(failures - 1, 4),
    AD_FAILURE_MAX_COOLDOWN_MS,
  )
  adUnitFailures.set(unitId, { failures, retryAt: now + cooldown })
  adUnitFailureListeners.forEach((listener) => listener(unitId))
}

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

function AdsterraMount({ slotId, unit }: { slotId: string; unit: AdsterraUnitConfig }) {
  const mountRef = useRef<HTMLDivElement>(null)
  const failureHandledRef = useRef(false)
  const [hasError, setHasError] = useState(() => isUnitCoolingDown(unit.unitId))

  useEffect(() => {
    const mount = mountRef.current
    if (!mount || hasError || isUnitCoolingDown(unit.unitId)) return
    if (activeAdUnits.has(unit.unitId)) return

    activeAdUnits.add(unit.unitId)
    let cancelled = false
    let finishCurrentScript: (() => void) | undefined
    const handleFailure = () => {
      if (cancelled || failureHandledRef.current) return
      failureHandledRef.current = true
      mount.replaceChildren()
      recordUnitFailure(unit.unitId)
      setHasError(true)
    }
    const handleUnitFailure = (failedUnitId: string) => {
      if (failedUnitId === unit.unitId) handleFailure()
    }

    adUnitFailureListeners.add(handleUnitFailure)
    const loadUnit = async () => {
      if (cancelled || attemptedAdUnits.has(unit.unitId)) return
      attemptedAdUnits.add(unit.unitId)

      const parsedCode = new DOMParser().parseFromString(unit.getCode, 'text/html')
      const bodyNodes = Array.from(parsedCode.body.childNodes)
      bodyNodes
        .filter((node) => node.nodeName.toLowerCase() !== 'script')
        .forEach((node) => mount.appendChild(document.importNode(node, true)))

      if (unit.containerId) {
        const nativeContainer = Array.from(mount.querySelectorAll<HTMLElement>('[id]'))
          .find((element) => element.id === unit.containerId)
        if (nativeContainer) {
          nativeContainer.style.width = '100%'
          nativeContainer.style.height = '100%'
          nativeContainer.style.overflow = 'hidden'
        }
      }

      const scripts = bodyNodes.filter(
        (node): node is HTMLScriptElement => node.nodeName.toLowerCase() === 'script',
      )
      if (scripts.length === 0) throw new Error(`No script tags found for ${unit.name}`)

      for (const sourceScript of scripts) {
        if (cancelled) return
        const script = document.createElement('script')
        for (const attribute of Array.from(sourceScript.attributes)) {
          if (attribute.name !== 'src') script.setAttribute(attribute.name, attribute.value)
        }
        script.async = sourceScript.hasAttribute('async')
        script.textContent = sourceScript.textContent

        const source = sourceScript.getAttribute('src')
        if (source === null) {
          mount.appendChild(script)
          continue
        }

        await new Promise<void>((resolve) => {
          let settled = false
          const finish = () => {
            if (settled) return
            settled = true
            if (finishCurrentScript === finish) finishCurrentScript = undefined
            resolve()
          }
          finishCurrentScript = finish
          script.onload = finish
          script.onerror = () => {
            handleFailure()
            finish()
          }
          script.setAttribute('src', source)
          mount.appendChild(script)
        })
      }
    }

    void enqueueAdScriptTask(loadUnit).catch((error: unknown) => {
      if (cancelled) return
      console.error(`Unable to mount Adsterra unit ${unit.unitId} in slot ${slotId}`, error)
      handleFailure()
    })

    return () => {
      cancelled = true
      finishCurrentScript?.()
      adUnitFailureListeners.delete(handleUnitFailure)
      activeAdUnits.delete(unit.unitId)
      mount.replaceChildren()
    }
  }, [hasError, slotId, unit])

  return (
    <>
      <div
        ref={mountRef}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'hidden' }}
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
        <AdsterraMount key={`${slot.id}-${unit.unitId}`} slotId={slot.id} unit={unit} />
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
