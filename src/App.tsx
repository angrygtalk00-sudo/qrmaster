import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ChangeEvent, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent, type ReactNode, type Ref } from 'react'
import QRCodeStyling, { type ErrorCorrectionLevel, type FileExtension, type Options } from 'qr-code-styling'
import jsQR from 'jsqr'
import logoPreset33 from './assets/f33.svg.svg?raw'
import logoPreset34 from './assets/f34.svg.svg?raw'
import logoPreset35 from './assets/f35.svg.svg?raw'
import logoPreset36 from './assets/f36.svg.svg?raw'
import logoPreset37 from './assets/f37.svg.svg?raw'
import logoPreset38 from './assets/f38.svg.svg?raw'
import logoPreset39 from './assets/f39.svg.svg?raw'
import logoPreset40 from './assets/f40.svg.svg?raw'
import logoPreset41 from './assets/f41.svg.svg?raw'
import logoPreset42 from './assets/f42.svg.svg?raw'
import logoPreset43 from './assets/f43.svg.svg?raw'
import logoPreset44 from './assets/f44.svg.svg?raw'
import logoPreset45 from './assets/f45.svg.svg?raw'
import logoPreset46 from './assets/f46.svg?raw'
import logoPreset47 from './assets/f47.svg?raw'
import logoPreset48 from './assets/f48.svg?raw'
import logoPreset49 from './assets/f49.svg?raw'
import logoPreset50 from './assets/f50.svg?raw'
import logoPreset51 from './assets/f51.svg?raw'
import logoPreset52 from './assets/f52.svg?raw'
import logoPreset53 from './assets/f53.svg?raw'
import logoPreset54 from './assets/f54.svg?raw'
import logoPreset55 from './assets/f55.svg?raw'
import logoPreset56 from './assets/f56.svg?raw'
import logoPreset57 from './assets/f57.svg?raw'
import logoPreset58 from './assets/f58.svg?raw'
import logoPreset59 from './assets/f59.svg?raw'
import logoPreset60 from './assets/f60.svg?raw'
import {
  cornerBorderStyles,
  cornerCenterStyles,
  createCornerPreviewSvg,
  createCustomQrSvg,
  type CornerBorderStyle,
  type CornerCenterStyle,
  type CustomDotShape,
  type QrDotShape,
} from './customQr'
import {
  createFramePreviewUrl,
  createFramedQrSvg,
  framePresets,
  getFrameCtaOffset,
  getFrameExportSize,
  type CtaOffset,
  type FrameColors,
  type FrameStyle,
} from './frameTemplates'
import {
  AlertTriangle,
  AlignLeft,
  Ban,
  Bold,
  CalendarDays,
  Check,
  ClipboardPaste,
  Copy,
  ContactRound,
  Eye,
  EyeOff,
  Globe,
  ImagePlus,
  Italic,
  LockKeyhole,
  Mail,
  MessageSquareMore,
  Moon,
  PhoneCall,
  QrCode,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Sun,
  Underline,
  Wifi,
  X,
} from 'lucide-react'
import HowToGuide from './HowToGuide'
import { FeatureArticlePage, FeaturesHubPage } from './FeaturesPages'
import { AdSlot } from './AdSlot'
import { adsEnabled } from './config/adSlots'
import './App.css'

type Theme = 'light' | 'dark'
type AppPage = 'generator' | 'guide' | 'features' | 'feature-article'
type ContentType = 'website' | 'text' | 'wifi' | 'vcard' | 'email' | 'call' | 'sms' | 'event'
type DesignTab = 'frame' | 'shape' | 'logo' | 'level'
type DecodeCheckStatus = 'idle' | 'checking' | 'verified' | 'mismatch' | 'failed' | 'error'
type NativeDotShape = NonNullable<NonNullable<Options['dotsOptions']>['type']>
type DotShape = QrDotShape

const DESKTOP_SIDE_ADS_QUERY = '(min-width: 1665px)'

function subscribeToDesktopSideAds(onChange: () => void) {
  const mediaQuery = window.matchMedia(DESKTOP_SIDE_ADS_QUERY)
  mediaQuery.addEventListener('change', onChange)
  return () => mediaQuery.removeEventListener('change', onChange)
}

function getDesktopSideAdsSnapshot() {
  return typeof window !== 'undefined' && window.matchMedia(DESKTOP_SIDE_ADS_QUERY).matches
}

const customDotShapes: CustomDotShape[] = ['bars-h', 'bars-v', 'diamond', 'star', 'heart', 'plus', 'sparkle']
const experimentalDotShapes: CustomDotShape[] = ['star', 'heart', 'plus', 'sparkle']
const isCustomDotShape = (shape: DotShape): shape is CustomDotShape =>
  customDotShapes.some((customShape) => customShape === shape)
const isExperimentalDotShape = (shape: DotShape) =>
  experimentalDotShapes.some((experimentalShape) => experimentalShape === shape)
const readableCornerStyle = (style: string) =>
  style.split('-').map((part) => part[0].toUpperCase() + part.slice(1)).join(' ')

function EditorialPageAdLayout({ children, showSidebars }: { children: ReactNode; showSidebars: boolean }) {
  return (
    <div className="editorial-ad-layout">
      {showSidebars && (
        <aside className="editorial-desktop-sidebar" aria-label="Left sidebar advertisement">
          <AdSlot slotName="left-sidebar-upper" />
        </aside>
      )}
      <div className="editorial-main-content">{children}</div>
      {showSidebars && (
        <aside className="editorial-desktop-sidebar" aria-label="Right sidebar advertisement">
          <AdSlot slotName="editorial-right-sidebar-upper" />
        </aside>
      )}
    </div>
  )
}

const extractLogoPreset = (sprite: string, id: string) => {
  const match = sprite.match(new RegExp(`<svg id="${id}"([^>]*)>([\\s\\S]*?)<\\/svg>`))
  if (!match) throw new Error(`Could not find logo preset "${id}".`)
  if (!/\bviewBox=/.test(match[1])) throw new Error(`Logo preset "${id}" is missing its viewBox.`)
  const attributes = match[1].replace(/\sclass="s"/, '')
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg"${attributes}>${match[2]}</svg>`)}`
}

const logoSvgDataUri = (svg: string) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`

const logoPresets = [
  { id: 'f33', svg: logoPreset33, symbol: 'bell' },
  { id: 'f34', svg: logoPreset34, symbol: 'bitcoin' },
  { id: 'f35', svg: logoPreset35, symbol: 'credential' },
  { id: 'f36', svg: logoPreset36, symbol: 'email' },
  { id: 'f37', svg: logoPreset37, symbol: 'link' },
  { id: 'f38', svg: logoPreset38, symbol: 'location' },
  { id: 'f39', svg: logoPreset39, symbol: 'menu' },
  { id: 'f40', svg: logoPreset40, symbol: 'paypal' },
  { id: 'f41', svg: logoPreset41, symbol: 'scan-me-v2' },
  { id: 'f42', svg: logoPreset42, symbol: 'scan-me' },
  { id: 'f43', svg: logoPreset43, symbol: 'scan' },
  { id: 'f44', svg: logoPreset44, symbol: 'whatsapp' },
  { id: 'f45', svg: logoPreset45, symbol: 'wifi' },
].map(({ id, svg, symbol }) => ({
  id,
  src: extractLogoPreset(svg, symbol),
})).concat([
  logoPreset46,
  logoPreset47,
  logoPreset48,
  logoPreset49,
  logoPreset50,
  logoPreset51,
  logoPreset52,
  logoPreset53,
  logoPreset54,
  logoPreset55,
  logoPreset56,
  logoPreset57,
  logoPreset58,
  logoPreset59,
  logoPreset60,
].map((svg, index) => ({
  id: `f${index + 46}`,
  src: logoSvgDataUri(svg),
})))

const contentTypes: { id: ContentType; label: string; icon: typeof Globe }[] = [
  { id: 'website', label: 'Website', icon: Globe },
  { id: 'text', label: 'Text', icon: AlignLeft },
  { id: 'wifi', label: 'Wi-Fi', icon: Wifi },
  { id: 'vcard', label: 'vCard', icon: ContactRound },
  { id: 'email', label: 'Email', icon: Mail },
  { id: 'call', label: 'Call', icon: PhoneCall },
  { id: 'sms', label: 'SMS', icon: MessageSquareMore },
  { id: 'event', label: 'Event', icon: CalendarDays },
]

const rasterizeSvg = async (svg: Blob, width: number, height: number, extension: FileExtension) => {
  const imageUrl = URL.createObjectURL(svg)
  try {
    const image = new Image()
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve()
      image.onerror = () => reject(new Error('Could not prepare the framed QR image.'))
      image.src = imageUrl
    })

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Could not prepare the framed QR image.')
    context.drawImage(image, 0, 0, width, height)

    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('Could not prepare the framed QR image.'))),
        extension === 'webp' ? 'image/webp' : 'image/png',
      )
    })
  } finally {
    URL.revokeObjectURL(imageUrl)
  }
}

const escapeWifiValue = (value: string) => value.replace(/([\\;,:"])/g, '\\$1')
const buildWifiPayload = (name: string, password: string, security: string, hidden: boolean) =>
  `WIFI:T:${security};S:${escapeWifiValue(name)};${security === 'nopass' ? '' : `P:${escapeWifiValue(password)};`}H:${hidden ? 'true' : 'false'};;`

const escapeVCardText = (value: string) =>
  value.replace(/\\/g, '\\\\').replace(/\r\n|\r|\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,')

const splitVCardName = (value: string) => {
  const parts = value.trim().split(/\s+/).filter(Boolean)
  return parts.length > 1
    ? { familyName: parts[parts.length - 1], givenName: parts.slice(0, -1).join(' ') }
    : { familyName: '', givenName: parts[0] ?? '' }
}

const normalizeVCardUrl = (value: string) => {
  const url = value.trim()
  return url && !/^https?:\/\//i.test(url) ? `https://${url}` : url
}

const formatEventDateTime = (value: string) => {
  const [date, time] = value.split('T')
  if (!date || !time) return ''
  const [year, month, day] = date.split('-')
  const [hour, minute] = time.split(':')
  if (
    !/^\d{4}$/.test(year ?? '') ||
    !/^\d{2}$/.test(month ?? '') ||
    !/^\d{2}$/.test(day ?? '') ||
    !/^\d{2}$/.test(hour ?? '') ||
    !/^\d{2}$/.test(minute ?? '')
  ) return ''
  const hourNumber = Number(hour)
  if (hourNumber > 23 || Number(minute) > 59) return ''
  const hour12 = hourNumber % 12 || 12
  const meridiem = hourNumber >= 12 ? 'PM' : 'AM'
  return `${month}/${day}/${year} ${String(hour12).padStart(2, '0')}:${minute} ${meridiem}`
}

const buildMailtoPayload = (to: string) => {
  const toClean = to.trim()
  return toClean ? `mailto:${toClean}` : ''
}

const VCARD_SCAN_WARNING_BYTES = 600

const normalizeWebsiteUrl = (value: string) => {
  const input = value.trim()
  if (!input) return { payload: '', warning: '' }
  if (/^(javascript|data|vbscript):/i.test(input)) {
    return { payload: '', warning: 'This URL scheme is not allowed. Enter a web address instead.' }
  }

  const hasScheme = /^[a-z][a-z\d+.-]*:/i.test(input)
  const looksLikeHostAndPort = /^[^/:?#]+:\d+(?:[/?#]|$)/.test(input)
  const candidate = input.startsWith('//')
    ? `https:${input}`
    : hasScheme && !looksLikeHostAndPort
      ? input
      : `https://${input}`

  try {
    const parsed = new URL(candidate)
    if ((parsed.protocol === 'http:' || parsed.protocol === 'https:') && !parsed.hostname) {
      throw new Error('The web address is missing a host.')
    }
    return { payload: candidate, warning: '' }
  } catch {
    return { payload: '', warning: 'Enter a valid URL or domain, such as example.com.' }
  }
}

const encodeQrPayload = (value: string) => {
  const bytes = new TextEncoder().encode(value)
  let byteString = ''
  for (let offset = 0; offset < bytes.length; offset += 0x8000) {
    byteString += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000))
  }

  return {
    byteLength: bytes.length,
    byteString,
    decodedText: new TextDecoder('utf-8', { fatal: true }).decode(bytes),
    usesNonAsciiBytes: bytes.some((byte) => byte > 0x7f),
  }
}

const getCurrentPage = (): AppPage => {
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/'
  if (pathname === '/how-to-use' || (pathname === '/' && window.location.hash === '#how-to-use')) return 'guide'
  if (pathname === '/features') return 'features'
  if (pathname.startsWith('/features/')) return 'feature-article'
  return 'generator'
}

const getCurrentFeatureSlug = () => {
  const pathname = window.location.pathname.replace(/\/+$/, '')
  return pathname.startsWith('/features/') ? pathname.slice('/features/'.length).split('/')[0] : ''
}

const getInitialTheme = (): Theme => {
  try {
    const savedTheme = window.localStorage.getItem('qrmaster-theme')
    if (savedTheme === 'dark' || savedTheme === 'light') return savedTheme
  } catch (error) {
    console.error('Could not read the preferred theme.', error)
  }

  return 'dark'
}

const contrastRatio = (foreground: string, background: string) => {
  const luminance = (hex: string) => {
    const channels = hex.match(/[a-f\d]{2}/gi)?.map((channel) => {
      const value = parseInt(channel, 16) / 255
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
    })

    if (!channels || channels.length !== 3) return 1
    return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722
  }

  const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a)
  return (values[0] + 0.05) / (values[1] + 0.05)
}

const normalizeHexColor = (color: string) => {
  const match = color.trim().match(/^#([\da-f]{3}|[\da-f]{6})$/i)
  if (!match) return undefined
  const hex = match[1].length === 3
    ? [...match[1]].map((digit) => `${digit}${digit}`).join('')
    : match[1]
  return `#${hex.toUpperCase()}`
}

interface HexColorInputProps {
  label: string
  value: string
  onChange: (color: string) => void
  colorInputRef?: Ref<HTMLInputElement>
}

function HexColorInput({ label, value, onChange, colorInputRef }: HexColorInputProps) {
  const [draft, setDraft] = useState(value)
  const focused = useRef(false)

  useEffect(() => {
    if (!focused.current) setDraft(value)
  }, [value])

  const commitDraft = () => {
    const normalized = normalizeHexColor(draft)
    if (normalized) {
      setDraft(normalized)
      onChange(normalized)
    } else {
      setDraft(value.toUpperCase())
    }
  }

  return (
    <span className="hex-color-inputs">
      <input
        ref={colorInputRef}
        type="color"
        value={normalizeHexColor(value) ?? '#000000'}
        aria-label={`${label} color picker`}
        onChange={(event) => {
          const normalized = normalizeHexColor(event.target.value)
          if (!normalized) return
          setDraft(normalized)
          onChange(normalized)
        }}
      />
      <input
        type="text"
        inputMode="text"
        autoComplete="off"
        spellCheck={false}
        aria-label={`${label} hex value`}
        value={draft}
        onFocus={() => { focused.current = true }}
        onChange={(event) => {
          const nextDraft = event.target.value
          setDraft(nextDraft)
          const normalized = normalizeHexColor(nextDraft)
          if (normalized) onChange(normalized)
        }}
        onBlur={() => {
          focused.current = false
          commitDraft()
        }}
        onKeyDown={(event) => {
          if (event.key !== 'Enter') return
          event.preventDefault()
          commitDraft()
          event.currentTarget.blur()
        }}
      />
    </span>
  )
}

function ColorSwatchField({ label, value, onChange }: HexColorInputProps) {
  const colorInputRef = useRef<HTMLInputElement>(null)

  const openColorPicker = (event: ReactMouseEvent<HTMLDivElement>) => {
    if (event.target instanceof HTMLInputElement) return
    const colorInput = colorInputRef.current
    if (!colorInput) return
    if (typeof colorInput.showPicker === 'function') colorInput.showPicker()
    else colorInput.click()
  }

  return (
    <div className="color-swatch-field">
      <span className="color-swatch-label">{label}</span>
      <div className="color-swatch-card" onClick={openColorPicker}>
        <HexColorInput
          colorInputRef={colorInputRef}
          label={label}
          value={value.toUpperCase()}
          onChange={onChange}
        />
      </div>
    </div>
  )
}

interface ColorPickerRowProps {
  fields: HexColorInputProps[]
  columns: 1 | 2 | 3
  className?: string
}

function ColorPickerRow({ fields, columns, className }: ColorPickerRowProps) {
  return (
    <div className={`color-picker-row color-picker-row-${columns}${className ? ` ${className}` : ''}`}>
      {fields.map((field) => <ColorSwatchField key={field.label} {...field} />)}
    </div>
  )
}

function App() {
  const showDesktopSideAds = useSyncExternalStore(subscribeToDesktopSideAds, getDesktopSideAdsSnapshot, () => false)
  const [theme, setTheme] = useState<Theme>(getInitialTheme)
  const [appPage, setAppPage] = useState<AppPage>(getCurrentPage)
  const [featureSlug, setFeatureSlug] = useState(getCurrentFeatureSlug)
  const [contentType, setContentType] = useState<ContentType>('website')
  const [website, setWebsite] = useState('')
  const [websiteActionMessage, setWebsiteActionMessage] = useState('')
  const [text, setText] = useState('')
  const [textActionMessage, setTextActionMessage] = useState('')
  const [wifiName, setWifiName] = useState('')
  const [wifiPassword, setWifiPassword] = useState('')
  const [wifiSecurity, setWifiSecurity] = useState('WPA')
  const [wifiHidden, setWifiHidden] = useState(false)
  const [wifiPasswordVisible, setWifiPasswordVisible] = useState(false)
  const [wifiPasswordInDecodedVisible, setWifiPasswordInDecodedVisible] = useState(false)
  const [wifiPasswordActionMessage, setWifiPasswordActionMessage] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [vcardOrganization, setVcardOrganization] = useState('')
  const [vcardTitle, setVcardTitle] = useState('')
  const [vcardWebsite, setVcardWebsite] = useState('')
  const [vcardStreet, setVcardStreet] = useState('')
  const [vcardCity, setVcardCity] = useState('')
  const [vcardCountry, setVcardCountry] = useState('')
  const [vcardNote, setVcardNote] = useState('')
  const [emailTo, setEmailTo] = useState('')
  const [emailCopyMessage, setEmailCopyMessage] = useState('')
  const [callPhone, setCallPhone] = useState('')
  const [smsPhone, setSmsPhone] = useState('')
  const [smsMessage, setSmsMessage] = useState('')
  const [eventTitle, setEventTitle] = useState('')
  const [eventStart, setEventStart] = useState('')
  const [eventEnd, setEventEnd] = useState('')
  const [eventLocation, setEventLocation] = useState('')
  const [eventDescription, setEventDescription] = useState('')
  const [foreground, setForeground] = useState('#20213b')
  const [background, setBackground] = useState('#ffffff')
  const [useGradient, setUseGradient] = useState(false)
  const [gradientStart, setGradientStart] = useState('#315efb')
  const [gradientEnd, setGradientEnd] = useState('#8b5cf6')
  const [dotShape, setDotShape] = useState<DotShape>('square')
  const [cornerBorderStyle, setCornerBorderStyle] = useState<CornerBorderStyle>('square')
  const [cornerCenterStyle, setCornerCenterStyle] = useState<CornerCenterStyle>('square')
  const [cornerBorderColor, setCornerBorderColor] = useState<string>()
  const [cornerCenterColor, setCornerCenterColor] = useState<string>()
  const [errorLevel, setErrorLevel] = useState<ErrorCorrectionLevel>('H')
  const [activeTab, setActiveTab] = useState<DesignTab>('frame')
  const [frame, setFrame] = useState<FrameStyle>('custom-box')
  const [logo, setLogo] = useState<string>()
  const [selectedLogoPreset, setSelectedLogoPreset] = useState<string>()
  const [label, setLabel] = useState('')
  const [frameTextColor, setFrameTextColor] = useState('#000000')
  const [frameStrokeColor, setFrameStrokeColor] = useState('#000000')
  const [frameBackgroundColor, setFrameBackgroundColor] = useState('#ffffff')
  const [ctaFontSize, setCtaFontSize] = useState(32)
  const [ctaBold, setCtaBold] = useState(true)
  const [ctaItalic, setCtaItalic] = useState(false)
  const [ctaUnderline, setCtaUnderline] = useState(false)
  const [borderWidth, setBorderWidth] = useState(4)
  const [borderRadius, setBorderRadius] = useState(24)
  const [ctaOffsets, setCtaOffsets] = useState<Partial<Record<FrameStyle, CtaOffset>>>({})
  const [downloadError, setDownloadError] = useState('')
  const [decodeCheck, setDecodeCheck] = useState<{ status: DecodeCheckStatus; payload: string; decodedText?: string }>({
    status: 'idle',
    payload: '',
  })
  const [logoError, setLogoError] = useState('')
  const ctaTextRef = useRef<HTMLTextAreaElement>(null)
  const contentTypeBarRef = useRef<HTMLDivElement>(null)
  const qrContainer = useRef<HTMLDivElement>(null)
  const qrInstance = useRef<QRCodeStyling | null>(null)
  const qrUpdateFailed = useRef(false)
  const framedQrSource = useRef<string | undefined>(undefined)
  const ctaDrag = useRef<{
    pointerId: number
    startClientX: number
    startClientY: number
    startX: number
    startY: number
    textWidth: number
    textHeight: number
    viewBox: { x: number; y: number; width: number; height: number }
    screenWidth: number
    screenHeight: number
  } | null>(null)
  const ctaOffset = ctaOffsets[frame] ?? getFrameCtaOffset(frame)
  const frameCtaText = label.trim()

  useEffect(() => {
    const syncPageFromLocation = () => {
      if (window.location.pathname === '/' && window.location.hash === '#how-to-use') {
        window.history.replaceState(window.history.state, '', '/how-to-use')
      }

      const nextPage = getCurrentPage()
      setAppPage(nextPage)
      setFeatureSlug(getCurrentFeatureSlug())
      window.requestAnimationFrame(() => {
        const targetId = decodeURIComponent(window.location.hash.slice(1))
        const target = targetId ? document.getElementById(targetId) : undefined
        if (target) target.scrollIntoView()
        else window.scrollTo(0, 0)
      })
    }

    window.addEventListener('popstate', syncPageFromLocation)
    window.addEventListener('hashchange', syncPageFromLocation)
    syncPageFromLocation()
    return () => {
      window.removeEventListener('popstate', syncPageFromLocation)
      window.removeEventListener('hashchange', syncPageFromLocation)
    }
  }, [])

  const navigateTo = (
    event: ReactMouseEvent<HTMLAnchorElement>,
    href: string,
    destination: AppPage,
    targetId?: string,
  ) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.currentTarget.target) return
    event.preventDefault()
    window.history.pushState(window.history.state, '', href)
    setAppPage(destination)
    setFeatureSlug(getCurrentFeatureSlug())
    window.requestAnimationFrame(() => {
      if (targetId) document.getElementById(targetId)?.scrollIntoView()
      else window.scrollTo(0, 0)
    })
  }

  useLayoutEffect(() => {
    const textarea = ctaTextRef.current
    if (!textarea) return
    const resize = () => {
      textarea.style.height = 'auto'
      textarea.style.height = `${textarea.scrollHeight}px`
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(textarea.parentElement ?? textarea)
    return () => observer.disconnect()
  }, [label, frame])

  useLayoutEffect(() => {
    const tabBar = contentTypeBarRef.current
    if (!tabBar) return

    const fitLabels = () => {
      tabBar.querySelectorAll<HTMLSpanElement>('.content-type > span:last-child').forEach((label) => {
        label.style.removeProperty('font-size')
        const baseFontSize = Number.parseFloat(getComputedStyle(label).fontSize)
        for (let fontSize = baseFontSize; fontSize > 10 && label.scrollWidth > label.clientWidth; fontSize -= 1) {
          label.style.fontSize = `${fontSize - 1}px`
        }
      })
    }

    const observer = new ResizeObserver(fitLabels)
    observer.observe(tabBar)
    window.addEventListener('resize', fitLabels)
    fitLabels()
    document.fonts.ready.then(fitLabels)

    return () => {
      observer.disconnect()
      window.removeEventListener('resize', fitLabels)
    }
  }, [])

  const selectFrame = (nextFrame: FrameStyle) => {
    if (nextFrame !== frame && (nextFrame === 'custom-box' || nextFrame === 'none')) {
      setLabel('')
    }
    setFrame(nextFrame)
  }

  const updateCtaOffset = (offset: CtaOffset) => {
    const boundedOffset = {
      x: Math.max(0, Math.min(1, offset.x)),
      y: Math.max(0, Math.min(1, offset.y)),
    }
    setCtaOffsets((current) => ({ ...current, [frame]: boundedOffset }))
  }

  const handleCtaPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    const text = event.target instanceof Element
      ? event.target.closest<SVGTextElement>('#frame-cta-text')
      : null
    const svg = text?.ownerSVGElement
    if (!text || !svg) return
    const rect = svg.getBoundingClientRect()
    const bounds = text.getBBox()
    const viewBox = svg.viewBox.baseVal
    ctaDrag.current = {
      pointerId: event.pointerId,
      startClientX: event.clientX,
      startClientY: event.clientY,
      startX: bounds.x + bounds.width / 2,
      startY: bounds.y + bounds.height / 2,
      textWidth: bounds.width,
      textHeight: bounds.height,
      viewBox: { x: viewBox.x, y: viewBox.y, width: viewBox.width, height: viewBox.height },
      screenWidth: rect.width,
      screenHeight: rect.height,
    }
    text.style.cursor = 'grabbing'
    event.currentTarget.setPointerCapture(event.pointerId)
    event.preventDefault()
  }

  const handleCtaPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = ctaDrag.current
    if (!drag || drag.pointerId !== event.pointerId) return
    if (!drag.screenWidth || !drag.screenHeight) return
    const requestedX = drag.startX + (event.clientX - drag.startClientX) / drag.screenWidth * drag.viewBox.width
    const requestedY = drag.startY + (event.clientY - drag.startClientY) / drag.screenHeight * drag.viewBox.height
    const centerX = Math.max(
      drag.viewBox.x + drag.textWidth / 2,
      Math.min(requestedX, drag.viewBox.x + drag.viewBox.width - drag.textWidth / 2),
    )
    const centerY = Math.max(
      drag.viewBox.y + drag.textHeight / 2,
      Math.min(requestedY, drag.viewBox.y + drag.viewBox.height - drag.textHeight / 2),
    )
    updateCtaOffset({
      x: (centerX - drag.viewBox.x) / drag.viewBox.width,
      y: (centerY - drag.viewBox.y) / drag.viewBox.height,
    })
  }

  const handleCtaPointerEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (ctaDrag.current?.pointerId !== event.pointerId) return
    ctaDrag.current = null
    const text = event.currentTarget.querySelector<SVGTextElement>('#frame-cta-text')
    if (text) text.style.cursor = 'grab'
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  useLayoutEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark'
    setTheme(nextTheme)
    try {
      window.localStorage.setItem('qrmaster-theme', nextTheme)
    } catch (error) {
      console.error('Could not save the preferred theme.', error)
    }
  }

  const normalizedWebsite = useMemo(() => normalizeWebsiteUrl(website), [website])
  const cleanCallPhone = callPhone.trim().replace(/[\s()-]/g, '')
  const cleanSmsPhone = smsPhone.trim().replace(/[\s()-]/g, '')
  const eventHasPrimaryContent = Boolean(eventTitle || eventStart)
  const eventStartFormatted = formatEventDateTime(eventStart)
  const eventEndFormatted = formatEventDateTime(eventEnd)
  const eventEndBeforeStart = Boolean(eventStart && eventEnd && eventEnd < eventStart)
  const qrData = useMemo(() => {
    switch (contentType) {
      case 'website':
        return normalizedWebsite.payload
      case 'text':
        return text
      case 'wifi':
        return wifiName ? buildWifiPayload(wifiName, wifiPassword, wifiSecurity, wifiHidden) : ''
      case 'vcard': {
        if (!name && !phone && !email && !vcardOrganization && !vcardTitle && !vcardWebsite && !vcardStreet && !vcardCity && !vcardCountry && !vcardNote) return ''
        const fullName = name.trim()
        const { familyName, givenName } = splitVCardName(fullName)
        const vcardUrl = normalizeVCardUrl(vcardWebsite)
        return [
          'BEGIN:VCARD',
          'VERSION:3.0',
          `N:${escapeVCardText(familyName)};${escapeVCardText(givenName)};;;`,
          `FN:${escapeVCardText(fullName || phone || email || vcardOrganization || 'Contact')}`,
          ...(phone ? [`TEL;TYPE=CELL:${escapeVCardText(phone)}`] : []),
          ...(email ? [`EMAIL;TYPE=INTERNET:${escapeVCardText(email)}`] : []),
          ...(vcardOrganization ? [`ORG:${escapeVCardText(vcardOrganization)}`] : []),
          ...(vcardTitle ? [`TITLE:${escapeVCardText(vcardTitle)}`] : []),
          ...(vcardUrl ? [`URL:${escapeVCardText(vcardUrl)}`] : []),
          ...((vcardStreet || vcardCity || vcardCountry)
            ? [`ADR;TYPE=HOME:${['', '', vcardStreet, vcardCity, '', '', vcardCountry].map(escapeVCardText).join(';')}`]
            : []),
          ...(vcardNote ? [`NOTE:${escapeVCardText(vcardNote)}`] : []),
          'END:VCARD',
        ].join('\r\n')
      }
      case 'email':
        return buildMailtoPayload(emailTo)
      case 'call':
        return cleanCallPhone ? `tel:${cleanCallPhone}` : ''
      case 'sms':
        return cleanSmsPhone
          ? `sms:${cleanSmsPhone}${smsMessage ? `?body=${encodeURIComponent(smsMessage)}` : ''}`
          : ''
      case 'event': {
        if (!eventHasPrimaryContent || (eventStart && !eventStartFormatted) || (eventEnd && !eventEndFormatted)) return ''
        return [
          ...(eventTitle ? [`Title: ${eventTitle}`] : []),
          ...(eventStartFormatted ? [`Start: ${eventStartFormatted}`] : []),
          ...(eventEndFormatted ? [`End: ${eventEndFormatted}`] : []),
          ...(eventLocation ? [`Location: ${eventLocation}`] : []),
          ...(eventDescription ? [`Description: ${eventDescription}`] : []),
        ].join('\n')
      }
      default:
        return ''
    }
  }, [
    contentType, normalizedWebsite, text, wifiName, wifiPassword, wifiSecurity, wifiHidden,
    name, phone, email, vcardOrganization, vcardTitle, vcardWebsite, vcardStreet, vcardCity, vcardCountry, vcardNote,
    emailTo, cleanCallPhone, cleanSmsPhone, smsMessage,
    eventTitle, eventLocation, eventDescription, eventHasPrimaryContent, eventStart, eventEnd, eventStartFormatted, eventEndFormatted,
  ])

  const decodedPayload = useMemo(
    () => contentType === 'wifi' && wifiName && wifiPassword && wifiSecurity !== 'nopass' && !wifiPasswordInDecodedVisible
      ? buildWifiPayload(wifiName, '••••••••', wifiSecurity, wifiHidden)
      : qrData,
    [contentType, wifiName, wifiPassword, wifiSecurity, wifiPasswordInDecodedVisible, wifiHidden, qrData],
  )
  const emailBreakdown = useMemo(() => {
    if (contentType !== 'email' || !qrData) return null
    const parsed = new URL(qrData)
    return {
      to: decodeURIComponent(parsed.pathname),
    }
  }, [contentType, qrData])
  const encodedPayload = useMemo(() => encodeQrPayload(qrData), [qrData])
  const qrGeneratorData = encodedPayload.byteString
  const textCharacterCount = Array.from(text).length
  const textByteCount = new TextEncoder().encode(text).length
  const wifiPasswordWarning = wifiSecurity !== 'WEP' && wifiSecurity !== 'nopass' && wifiPassword.length < 8
  const invalidEmailTo = Boolean(emailTo.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTo.trim()))
  const invalidCallPhone = !/^\+?\d{3,15}$/.test(cleanCallPhone)
  const nativeDotShape: NativeDotShape = isCustomDotShape(dotShape) ? 'square' : dotShape
  const inheritedCornerColor = useGradient ? gradientStart : foreground
  const frameColors = useMemo<FrameColors>(
    () => ({
      frame: frameStrokeColor,
      text: frameTextColor,
      background: frameBackgroundColor,
    }),
    [frameStrokeColor, frameTextColor, frameBackgroundColor],
  )
  const options = useMemo<Options>(
    () => ({
      width: 260,
      height: 260,
      type: 'svg',
      data: qrGeneratorData,
      image: logo,
      margin: 8,
      qrOptions: {
        errorCorrectionLevel: errorLevel,
        ...(encodedPayload.usesNonAsciiBytes ? { mode: 'Byte' as const } : {}),
      },
      imageOptions: { crossOrigin: 'anonymous', margin: 5, imageSize: 0.28, hideBackgroundDots: true },
      dotsOptions: useGradient
        ? {
            type: nativeDotShape,
            gradient: {
              type: 'linear',
              rotation: 45,
              colorStops: [
                { offset: 0, color: gradientStart },
                { offset: 1, color: gradientEnd },
              ],
            },
          }
        : { type: nativeDotShape, color: foreground },
      cornersSquareOptions: { type: 'square', color: inheritedCornerColor },
      cornersDotOptions: { type: 'square', color: inheritedCornerColor },
      backgroundOptions: { color: background },
    }),
    [qrGeneratorData, encodedPayload, logo, errorLevel, useGradient, nativeDotShape, gradientStart, gradientEnd, foreground, background, inheritedCornerColor],
  )
  const qrTooLong = encodedPayload.byteLength > 1000
  const decodeStatus: DecodeCheckStatus = qrTooLong
    ? 'failed'
    : !qrData
      ? 'idle'
      : decodeCheck.payload === encodedPayload.decodedText
        ? decodeCheck.status
        : 'checking'

  useLayoutEffect(() => {
    const container = qrContainer.current
    if (!container) return

    if (!qrData || qrTooLong) {
      container.replaceChildren()
      framedQrSource.current = undefined
      qrInstance.current = null
      qrUpdateFailed.current = false
      return
    }

    let qr = qrInstance.current
    try {
      if (qr) {
        qr.update(options)
      } else {
        qr = new QRCodeStyling(options)
        qrInstance.current = qr
      }
      container.replaceChildren()
      qrUpdateFailed.current = false
    } catch (error) {
      qrUpdateFailed.current = true
      container.replaceChildren()
      qrInstance.current = null
      console.error('Could not update the QR code preview.', error)
      void Promise.resolve().then(() => setDecodeCheck({ status: 'error', payload: encodedPayload.decodedText }))
      return
    }

    let cancelled = false
    let imageUrl: string | undefined

    void (async () => {
      try {
        const rawData = new Blob([await createCustomQrSvg({
          data: qrGeneratorData,
          usesNonAsciiBytes: encodedPayload.usesNonAsciiBytes,
          errorCorrectionLevel: errorLevel,
          shape: dotShape,
          foreground,
          ...(useGradient ? { gradient: { start: gradientStart, end: gradientEnd } } : {}),
          background,
          borderStyle: cornerBorderStyle,
          centerStyle: cornerCenterStyle,
          borderColor: cornerBorderColor,
          centerColor: cornerCenterColor,
          logo,
          logoBacking: Boolean(selectedLogoPreset),
        })], { type: 'image/svg+xml' })
        if (!(rawData instanceof Blob)) throw new Error('QR preview SVG is unavailable.')
        const qrSvg = await rawData.text()
        framedQrSource.current = qrSvg
        container.innerHTML = createFramedQrSvg(
          qrSvg,
          frame,
          frameCtaText,
          frameColors,
          { ctaFontSize, ctaOffset, ctaBold, ctaItalic, ctaUnderline, borderWidth, borderRadius, interactive: true },
        )
        const previewUrl = URL.createObjectURL(rawData)
        imageUrl = previewUrl

        const image = new Image()
        await new Promise<void>((resolve, reject) => {
          image.onload = () => resolve()
          image.onerror = () => reject(new Error('Could not load the QR preview for decoding.'))
          image.src = previewUrl
        })

        const canvas = document.createElement('canvas')
        canvas.width = image.naturalWidth || 260
        canvas.height = image.naturalHeight || 260
        const context = canvas.getContext('2d')
        if (!context) throw new Error('Could not prepare the QR preview for decoding.')
        context.drawImage(image, 0, 0, canvas.width, canvas.height)

        const imageData = context.getImageData(0, 0, canvas.width, canvas.height)
        const result = jsQR(imageData.data, imageData.width, imageData.height, { inversionAttempts: 'attemptBoth' })
        if (cancelled) return
        const decodedText = result?.data
        setDecodeCheck(decodedText === undefined
          ? { status: 'failed', payload: encodedPayload.decodedText }
          : { status: decodedText === encodedPayload.decodedText ? 'verified' : 'mismatch', payload: encodedPayload.decodedText, decodedText })
      } catch (error) {
        if (!cancelled) {
          console.error('Could not decode the QR code preview.', error)
          qrUpdateFailed.current = true
          setDecodeCheck({ status: 'error', payload: encodedPayload.decodedText })
        }
      } finally {
        if (imageUrl) URL.revokeObjectURL(imageUrl)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [options, qrTooLong, qrData, encodedPayload, dotShape, errorLevel, foreground, useGradient, gradientStart, gradientEnd, background, cornerBorderStyle, cornerCenterStyle, cornerBorderColor, cornerCenterColor, logo, selectedLogoPreset, qrGeneratorData, frame, frameCtaText, frameColors])

  useLayoutEffect(() => {
    const container = qrContainer.current
    const qrSvg = framedQrSource.current
    if (!container || !qrSvg) return
    container.innerHTML = createFramedQrSvg(
      qrSvg,
      frame,
      frameCtaText,
      frameColors,
      { ctaFontSize, ctaOffset, ctaBold, ctaItalic, ctaUnderline, borderWidth, borderRadius, interactive: true },
    )
  }, [frame, frameCtaText, frameColors, ctaFontSize, ctaOffset, ctaBold, ctaItalic, ctaUnderline, borderWidth, borderRadius])

  useEffect(
    () => () => {
      if (logo?.startsWith('blob:')) URL.revokeObjectURL(logo)
    },
    [logo],
  )

  const lowContrast = [
    ...(useGradient ? [gradientStart, gradientEnd] : [foreground]),
    ...(cornerBorderColor ? [cornerBorderColor] : []),
    ...(cornerCenterColor ? [cornerCenterColor] : []),
  ].some(
    (color) => contrastRatio(color, background) < 3,
  )

  const handleLogoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setLogoError('Choose an image file to use as your logo.')
      event.target.value = ''
      return
    }
    setLogoError('')
    setLogo(URL.createObjectURL(file))
    setSelectedLogoPreset(undefined)
    setErrorLevel('H')
  }

  const selectLogoPreset = (presetId: string | undefined) => {
    const preset = logoPresets.find(({ id }) => id === presetId)
    setLogo(preset?.src)
    setSelectedLogoPreset(preset?.id)
    setLogoError('')
    if (preset) setErrorLevel('H')
  }

  const pasteWebsite = async () => {
    try {
      setWebsite(await navigator.clipboard.readText())
      setWebsiteActionMessage('Pasted from clipboard.')
    } catch (error) {
      console.error('Could not paste the website URL.', error)
      setWebsiteActionMessage('Clipboard access was denied or is unavailable.')
    }
  }

  const copyText = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setTextActionMessage('Copied text to clipboard.')
    } catch (error) {
      console.error('Could not copy the text.', error)
      setTextActionMessage('Clipboard access was denied or is unavailable.')
    }
  }

  const copyWifiPassword = async () => {
    try {
      await navigator.clipboard.writeText(wifiPassword)
      setWifiPasswordActionMessage('Password copied.')
    } catch (error) {
      console.error('Could not copy the Wi-Fi password.', error)
      setWifiPasswordActionMessage('Clipboard access was denied or is unavailable.')
    }
  }

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(emailTo.trim())
      setEmailCopyMessage('Email address copied.')
    } catch (error) {
      console.error('Could not copy the email address.', error)
      setEmailCopyMessage('Clipboard access was denied or is unavailable.')
    }
  }

  const download = async (extension: FileExtension) => {
    setDownloadError('')
    if (!qrData) {
      setDownloadError('Add some content before downloading your QR code.')
      return
    }
    const qr = qrInstance.current
    if (!qr) {
      setDownloadError('Your QR code is still loading. Please try again.')
      return
    }
    if (qrTooLong || qrUpdateFailed.current) {
      setDownloadError('Shorten your content before downloading this QR code.')
      return
    }
    try {
      qr.update(options)
      qrUpdateFailed.current = false
      const rawData = new Blob([await createCustomQrSvg({
        data: qrGeneratorData,
        usesNonAsciiBytes: encodedPayload.usesNonAsciiBytes,
        errorCorrectionLevel: errorLevel,
        shape: dotShape,
        foreground,
        ...(useGradient ? { gradient: { start: gradientStart, end: gradientEnd } } : {}),
        background,
        borderStyle: cornerBorderStyle,
        centerStyle: cornerCenterStyle,
        borderColor: cornerBorderColor,
        centerColor: cornerCenterColor,
        logo,
        logoBacking: Boolean(selectedLogoPreset),
      })], { type: 'image/svg+xml' })
      if (!rawData || !(rawData instanceof Blob)) throw new Error('QR export data is unavailable.')

      const svgMarkup = createFramedQrSvg(
        await rawData.text(),
        frame,
        frameCtaText,
        frameColors,
        { ctaFontSize, ctaOffset, ctaBold, ctaItalic, ctaUnderline, borderWidth, borderRadius },
      )
      const svgBlob = new Blob([svgMarkup], { type: 'image/svg+xml' })
      const exportSize = getFrameExportSize(frame, frameCtaText)
      const fileData = extension === 'svg'
        ? svgBlob
        : await rasterizeSvg(svgBlob, exportSize.width, exportSize.height, extension)

      const fileUrl = URL.createObjectURL(fileData)
      const anchor = document.createElement('a')
      anchor.href = fileUrl
      anchor.download = `my-qr-code.${extension}`
      document.body.append(anchor)
      anchor.click()
      anchor.remove()
      window.setTimeout(() => URL.revokeObjectURL(fileUrl), 1000)
    } catch {
      setDownloadError('Your QR code could not be exported. Please try again.')
    }
  }

  const renderContentFields = () => {
    if (contentType === 'website') {
      return (
        <>
          <label className="field-label" htmlFor="website">Website URL</label>
          <div className="input-action-row">
            <input
              id="website"
              className="text-input"
              type="text"
              inputMode="url"
              autoComplete="url"
              placeholder="https://example.com or example.com"
              value={website}
              onChange={(event) => { setWebsite(event.target.value); setWebsiteActionMessage('') }}
            />
            <div className="inline-actions">
              <button className="field-action-button" type="button" onClick={() => { void pasteWebsite() }} title="Paste URL from clipboard"><ClipboardPaste size={13} /> Paste</button>
              <button className="field-action-button" type="button" onClick={() => { setWebsite(''); setWebsiteActionMessage('') }} title="Clear URL">Clear</button>
            </div>
          </div>
          {normalizedWebsite.warning && <p className="field-warning" role="alert">{normalizedWebsite.warning}</p>}
          {websiteActionMessage && <p className="field-feedback" role="status">{websiteActionMessage}</p>}
          <p className="field-hint">Add a website link to open when someone scans your code.</p>
        </>
      )
    }

    if (contentType === 'text') {
      return (
        <>
          <label className="field-label" htmlFor="plain-text">Your message</label>
          <textarea
            id="plain-text"
            className="text-input text-large"
            placeholder="Type anything you’d like to share..."
            value={text}
            onChange={(event) => { setText(event.target.value); setTextActionMessage('') }}
          />
          {contentType === 'text' && (
            <>
              <div className="text-tools">
                <span className="text-counter">{textCharacterCount} characters · {textByteCount} UTF-8 bytes</span>
                <div className="inline-actions">
                  <button className="field-action-button" type="button" onClick={() => { void copyText() }} disabled={!text}><Copy size={13} /> Copy</button>
                  <button className="field-action-button" type="button" onClick={() => { setText(''); setTextActionMessage('') }} disabled={!text}>Clear</button>
                  {text !== text.trim() && <button className="field-action-button" type="button" onClick={() => { setText(text.trim()); setTextActionMessage('Whitespace trimmed.') }}>Trim</button>}
                </div>
              </div>
              {textActionMessage && <p className="field-feedback" role="status">{textActionMessage}</p>}
            </>
          )}
        </>
      )
    }

    if (contentType === 'wifi') {
      return (
        <div className="field-grid">
          <div className="full-field">
            <label className="field-label" htmlFor="wifi-name">Network name (SSID)</label>
            <input id="wifi-name" className="text-input" placeholder="Your Wi-Fi name" value={wifiName} onChange={(event) => setWifiName(event.target.value)} />
          </div>
          <div className="full-field">
            <label className="field-label" htmlFor="wifi-password">Password</label>
            <div className="input-action-row">
              <input
                id="wifi-password"
                className="text-input"
                type={wifiPasswordVisible ? 'text' : 'password'}
                placeholder={wifiSecurity === 'nopass' ? 'No password for an open network' : 'Password'}
                value={wifiPassword}
                disabled={wifiSecurity === 'nopass'}
                onChange={(event) => { setWifiPassword(event.target.value); setWifiPasswordActionMessage('') }}
              />
              <div className="inline-actions">
                <button
                  className="field-action-button"
                  type="button"
                  aria-label={wifiPasswordVisible ? 'Hide Wi-Fi password' : 'Show Wi-Fi password'}
                  title={wifiPasswordVisible ? 'Hide password' : 'Show password'}
                  aria-pressed={wifiPasswordVisible}
                  disabled={wifiSecurity === 'nopass'}
                  onClick={() => setWifiPasswordVisible((visible) => !visible)}
                >
                  {wifiPasswordVisible ? <EyeOff size={14} /> : <Eye size={14} />}
                  {wifiPasswordVisible ? 'Hide' : 'Show'}
                </button>
                <button className="field-action-button" type="button" onClick={() => { void copyWifiPassword() }} disabled={!wifiPassword || wifiSecurity === 'nopass'}><Copy size={13} /> Copy</button>
              </div>
            </div>
            {wifiPasswordWarning && <p className="field-warning" role="status">Use at least 8 characters for WPA/WPA2 or WPA3 security.</p>}
            {wifiPasswordActionMessage && <p className="field-feedback" role="status">{wifiPasswordActionMessage}</p>}
          </div>
          <div className="full-field">
            <label className="field-label" htmlFor="wifi-security">Security</label>
            <select
              id="wifi-security"
              className="text-input"
              value={wifiSecurity}
              onChange={(event) => {
                const security = event.target.value
                setWifiSecurity(security)
                setWifiPasswordActionMessage('')
                if (security === 'nopass') {
                  setWifiPassword('')
                  setWifiPasswordVisible(false)
                  setWifiPasswordInDecodedVisible(false)
                }
              }}
            >
              <option value="WPA">WPA / WPA2</option>
              <option value="WPA3">WPA3</option>
              <option value="WEP">WEP</option>
              <option value="nopass">None (Open)</option>
            </select>
          </div>
          <label className="check-label full-field">
            <input type="checkbox" checked={wifiHidden} onChange={(event) => setWifiHidden(event.target.checked)} />
            This network is hidden
          </label>
        </div>
      )
    }

    if (contentType === 'email') {
      return (
        <div className="field-grid">
          <div className="full-field">
            <label className="field-label" htmlFor="email-to">To</label>
            <input id="email-to" className="text-input" type="email" placeholder="hello@example.com" value={emailTo} onChange={(event) => setEmailTo(event.target.value)} />
            {invalidEmailTo && <p className="field-warning" role="status">This email address may be invalid. Check the address.</p>}
          </div>
        </div>
      )
    }

    if (contentType === 'call') {
      return (
        <div className="field-grid">
          <div className="full-field">
            <label className="field-label" htmlFor="call-phone">Phone number</label>
            <input id="call-phone" className="text-input" type="tel" placeholder="+1 555 123 4567" value={callPhone} onChange={(event) => setCallPhone(event.target.value)} />
            {invalidCallPhone && <p className="field-warning" role="status">Enter a phone number with 3–15 digits and an optional leading +.</p>}
          </div>
        </div>
      )
    }

    if (contentType === 'sms') {
      return (
        <div className="field-grid">
          <div className="full-field">
            <label className="field-label" htmlFor="sms-phone">Phone number</label>
            <input id="sms-phone" className="text-input" type="tel" placeholder="+1 555 123 4567" value={smsPhone} onChange={(event) => setSmsPhone(event.target.value)} />
          </div>
          <div className="full-field">
            <label className="field-label" htmlFor="sms-message">Message <span>Optional</span></label>
            <textarea id="sms-message" className="text-input" placeholder="Type a message..." value={smsMessage} onChange={(event) => setSmsMessage(event.target.value)} />
          </div>
        </div>
      )
    }

    if (contentType === 'event') {
      return (
        <div className="field-grid">
          <div className="full-field">
            <label className="field-label" htmlFor="event-title">Title / Summary</label>
            <input id="event-title" className="text-input" placeholder="Community meetup" value={eventTitle} onChange={(event) => setEventTitle(event.target.value)} />
          </div>
          <div>
            <label className="field-label" htmlFor="event-start">Start date/time</label>
            <input id="event-start" className="text-input" type="datetime-local" value={eventStart} onChange={(event) => setEventStart(event.target.value)} />
          </div>
          <div>
            <label className="field-label" htmlFor="event-end">End date/time</label>
            <input id="event-end" className="text-input" type="datetime-local" value={eventEnd} onChange={(event) => setEventEnd(event.target.value)} />
          </div>
          <div className="full-field">
            <label className="field-label" htmlFor="event-location">Location</label>
            <input id="event-location" className="text-input" placeholder="Address or venue" value={eventLocation} onChange={(event) => setEventLocation(event.target.value)} />
          </div>
          <div className="full-field">
            <label className="field-label" htmlFor="event-description">Details <span>Optional</span></label>
            <textarea id="event-description" className="text-input" placeholder="Add event details..." value={eventDescription} onChange={(event) => setEventDescription(event.target.value)} />
          </div>
          {eventEndBeforeStart && (
            <p className="field-warning full-field" role="status">The end date/time is earlier than the start date/time.</p>
          )}
          {(eventStart && !eventStartFormatted) || (eventEnd && !eventEndFormatted) ? (
            <p className="field-warning full-field" role="status">Enter valid start and end date/times.</p>
          ) : null}
        </div>
      )
    }

    if (contentType === 'vcard') {
      return (
        <>
          <div className="field-grid">
            <div className="full-field">
              <label className="field-label" htmlFor="contact-name">Full name</label>
              <input id="contact-name" className="text-input" placeholder="Jane Smith" value={name} onChange={(event) => setName(event.target.value)} />
            </div>
            <div>
              <label className="field-label" htmlFor="contact-phone">Phone</label>
              <input id="contact-phone" className="text-input" type="tel" placeholder="+1 555 123 4567" value={phone} onChange={(event) => setPhone(event.target.value)} />
            </div>
            <div>
              <label className="field-label" htmlFor="contact-email">Email</label>
              <input id="contact-email" className="text-input" type="email" placeholder="jane@example.com" value={email} onChange={(event) => setEmail(event.target.value)} />
            </div>
          </div>
          <details className="vcard-details">
            <summary>More business details</summary>
            <div className="field-grid">
              <div className="full-field">
                <label className="field-label" htmlFor="vcard-organization">Company / Organization</label>
                <input id="vcard-organization" className="text-input" placeholder="Company name" value={vcardOrganization} onChange={(event) => setVcardOrganization(event.target.value)} />
              </div>
              <div className="full-field">
                <label className="field-label" htmlFor="vcard-title">Job title</label>
                <input id="vcard-title" className="text-input" placeholder="Job title" value={vcardTitle} onChange={(event) => setVcardTitle(event.target.value)} />
              </div>
              <div className="full-field">
                <label className="field-label" htmlFor="vcard-website">Website URL</label>
                <input id="vcard-website" className="text-input" type="text" inputMode="url" placeholder="https://example.com" value={vcardWebsite} onChange={(event) => setVcardWebsite(event.target.value)} />
              </div>
              <div className="full-field">
                <label className="field-label" htmlFor="vcard-street">Street address</label>
                <input id="vcard-street" className="text-input" placeholder="Street" value={vcardStreet} onChange={(event) => setVcardStreet(event.target.value)} />
              </div>
              <div>
                <label className="field-label" htmlFor="vcard-city">City</label>
                <input id="vcard-city" className="text-input" placeholder="City" value={vcardCity} onChange={(event) => setVcardCity(event.target.value)} />
              </div>
              <div>
                <label className="field-label" htmlFor="vcard-country">Country</label>
                <input id="vcard-country" className="text-input" placeholder="Country" value={vcardCountry} onChange={(event) => setVcardCountry(event.target.value)} />
              </div>
              <div className="full-field">
                <label className="field-label" htmlFor="vcard-note">Note <span>Optional · 160 characters max</span></label>
                <textarea id="vcard-note" className="text-input" maxLength={160} placeholder="A short note" value={vcardNote} onChange={(event) => setVcardNote(event.target.value)} />
              </div>
            </div>
          </details>
        </>
      )
    }

    return null
  }

  return (
    <div className={`app-shell${adsEnabled ? '' : ' app-shell-no-ads'}`}>
      <header className="topbar">
        <a className="brand" href="/" aria-label="qrmaster home" onClick={(event) => navigateTo(event, '/', 'generator')}>
          <span className="brand-mark"><QrCode size={20} strokeWidth={2.7} /></span>
          <span>qrmaster</span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a
            href="/#builder"
            className={appPage === 'generator' ? 'active' : undefined}
            aria-current={appPage === 'generator' ? 'page' : undefined}
            onClick={(event) => navigateTo(event, '/#builder', 'generator', 'builder')}
          >
            QR Generator
          </a>
          <a
            href="/features"
            className={appPage === 'features' || appPage === 'feature-article' ? 'active' : undefined}
            aria-current={appPage === 'features' || appPage === 'feature-article' ? 'page' : undefined}
            onClick={(event) => navigateTo(event, '/features', 'features')}
          >
            Features
          </a>
          <a
            href="/how-to-use"
            className={appPage === 'guide' ? 'active' : undefined}
            aria-current={appPage === 'guide' ? 'page' : undefined}
            onClick={(event) => navigateTo(event, '/how-to-use', 'guide')}
          >
            How to Use
          </a>
        </nav>
        <div className="header-right">
          <AdSlot slotName="top-banner" />
          <button
            className="theme-toggle"
            type="button"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            onClick={toggleTheme}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </header>

      {appPage === 'guide' && (
        <EditorialPageAdLayout showSidebars={showDesktopSideAds}>
          <HowToGuide onNavigateToGenerator={(event) => navigateTo(event, '/#builder', 'generator', 'builder')} />
        </EditorialPageAdLayout>
      )}

      {appPage === 'features' && (
        <EditorialPageAdLayout showSidebars={showDesktopSideAds}>
          <FeaturesHubPage
            onNavigate={navigateTo}
            onNavigateToArticle={(event, slug) => navigateTo(event, `/features/${slug}`, 'feature-article')}
          />
        </EditorialPageAdLayout>
      )}

      {appPage === 'feature-article' && (
        <EditorialPageAdLayout showSidebars={showDesktopSideAds}>
          <FeatureArticlePage
            slug={featureSlug}
            onNavigate={navigateTo}
            onNavigateToArticle={(event, slug) => navigateTo(event, `/features/${slug}`, 'feature-article')}
          />
        </EditorialPageAdLayout>
      )}

      <main
        id="builder"
        className={`workspace${adsEnabled ? '' : ' workspace-no-ads'}`}
        hidden={appPage !== 'generator'}
      >
        {appPage === 'generator' && showDesktopSideAds && (
          <aside className="builder-ad-column builder-ad-column-left" aria-label="Left sidebar advertisements">
            <AdSlot slotName="builder-left-sidebar-upper" />
            <AdSlot slotName="builder-left-sidebar-lower" />
          </aside>
        )}

        <section className="builder-frame" aria-label="QR code generator">
          <div ref={contentTypeBarRef} className="content-type-bar" role="group" aria-label="QR code content types">
            {contentTypes.map(({ id, label: itemLabel, icon: Icon }) => (
              <button
                className={`content-type ${contentType === id ? 'selected' : ''}`}
                key={id}
                type="button"
                aria-pressed={contentType === id}
                onClick={() => setContentType(id)}
              >
                <span className="type-icon"><Icon size={18} strokeWidth={1.9} /></span>
                <span>{itemLabel}</span>
              </button>
            ))}
          </div>

          <div className="editor-layout">
            <div className="editor-column">
              <section className="editor-section">
                <h1 className="section-heading"><span className="step-number">1</span> Complete the content</h1>
                <div className="form-fields">{renderContentFields()}</div>
              </section>

              <section className="editor-section design-section">
                <h2 className="section-heading"><span className="step-number">2</span> Design your QR</h2>
                <div className="design-tabs" role="tablist" aria-label="QR design options">
                  {([
                    ['frame', 'Frame'],
                    ['shape', 'Shape'],
                    ['logo', 'Logo'],
                    ['level', 'Level'],
                  ] as const).map(([tab, title]) => (
                    <button
                      className={`design-tab ${activeTab === tab ? 'active' : ''}`}
                      type="button"
                      role="tab"
                      aria-selected={activeTab === tab}
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                    >
                      {title}
                    </button>
                  ))}
                </div>

                <div className="design-panel">
                  {activeTab === 'frame' && (
                    <div className="frame-panel">
                      <div className="simple-frame-toolbar">
                        <div className="simple-frame-options" role="group" aria-label="Simple frame styles">
                          <button
                            className={`simple-frame-option simple-frame-none ${frame === 'none' ? 'chosen' : ''}`}
                            type="button"
                            aria-label="None frame"
                            aria-pressed={frame === 'none'}
                            title="None"
                            onClick={() => selectFrame('none')}
                          >
                            <Ban size={18} strokeWidth={2.2} aria-hidden="true" />
                          </button>
                          <button
                            className={`simple-frame-option simple-frame-custom ${frame === 'custom-box' ? 'chosen' : ''}`}
                            type="button"
                            aria-pressed={frame === 'custom-box'}
                            onClick={() => selectFrame('custom-box')}
                          >
                            Custom
                          </button>
                        </div>
                        <div className="simple-frame-controls" role="group" aria-label="Custom border settings">
                          <label className={`simple-frame-control ${frame !== 'custom-box' ? 'disabled' : ''}`}>
                            <span>Thickness</span>
                            <input
                              type="range"
                              min="0"
                              max="32"
                              step="1"
                              value={borderWidth}
                              aria-label="Border thickness"
                              disabled={frame !== 'custom-box'}
                              onChange={(event) => setBorderWidth(Number(event.target.value))}
                            />
                            <input
                              type="number"
                              min="0"
                              max="32"
                              step="1"
                              value={borderWidth}
                              aria-label="Border thickness value"
                              disabled={frame !== 'custom-box'}
                              onChange={(event) => setBorderWidth(Math.max(0, Math.min(32, Number(event.target.value) || 0)))}
                            />
                          </label>
                          <label className={`simple-frame-control ${frame !== 'custom-box' ? 'disabled' : ''}`}>
                            <span>Rounding</span>
                            <input
                              type="range"
                              min="0"
                              max="64"
                              step="1"
                              value={borderRadius}
                              aria-label="Corner radius"
                              disabled={frame !== 'custom-box'}
                              onChange={(event) => setBorderRadius(Number(event.target.value))}
                            />
                            <input
                              type="number"
                              min="0"
                              max="64"
                              step="1"
                              value={borderRadius}
                              aria-label="Corner radius value"
                              disabled={frame !== 'custom-box'}
                              onChange={(event) => setBorderRadius(Math.max(0, Math.min(64, Number(event.target.value) || 0)))}
                            />
                          </label>
                        </div>
                      </div>
                      <div className="cta-text-row">
                        <textarea
                          ref={ctaTextRef}
                          id="frame-label"
                          className="text-input frame-cta-input"
                          rows={1}
                          value={label}
                          onChange={(event) => setLabel(event.target.value)}
                        />
                        <div className="cta-text-toolbar" role="group" aria-label="CTA text formatting">
                          <button
                            className={`cta-format-button ${ctaBold ? 'active' : ''}`}
                            type="button"
                            aria-label="Bold"
                            aria-pressed={ctaBold}
                            title="Bold"
                            onClick={() => setCtaBold((value) => !value)}
                          >
                            <Bold size={14} />
                          </button>
                          <button
                            className={`cta-format-button ${ctaItalic ? 'active' : ''}`}
                            type="button"
                            aria-label="Italic"
                            aria-pressed={ctaItalic}
                            title="Italic"
                            onClick={() => setCtaItalic((value) => !value)}
                          >
                            <Italic size={14} />
                          </button>
                          <button
                            className={`cta-format-button ${ctaUnderline ? 'active' : ''}`}
                            type="button"
                            aria-label="Underline"
                            aria-pressed={ctaUnderline}
                            title="Underline"
                            onClick={() => setCtaUnderline((value) => !value)}
                          >
                            <Underline size={14} />
                          </button>
                        </div>
                      </div>
                      <label className="cta-size-control">
                        <input
                          type="range"
                          min="12"
                          max="100"
                          step="1"
                          value={ctaFontSize}
                          aria-label="CTA font size"
                          onChange={(event) => setCtaFontSize(Number(event.target.value))}
                        />
                        <input
                          type="number"
                          min="12"
                          max="100"
                          step="1"
                          value={ctaFontSize}
                          aria-label="CTA font size value"
                          onChange={(event) => setCtaFontSize(Math.max(12, Math.min(100, Number(event.target.value) || 12)))}
                        />
                      </label>
                      <ColorPickerRow
                        columns={3}
                        className="frame-color-picker-row"
                        fields={[
                          { label: 'Text color', value: frameTextColor, onChange: setFrameTextColor },
                          {
                            label: frame === 'custom-box' ? 'Border color' : 'Frame color',
                            value: frameStrokeColor,
                            onChange: setFrameStrokeColor,
                          },
                          { label: 'Background color', value: frameBackgroundColor, onChange: setFrameBackgroundColor },
                        ]}
                      />
                      <div className="frame-presets" role="group" aria-label="QR frame style">
                        {framePresets.map(({ id, label: frameLabel, hideLabel }) => (
                          <button
                            className={`frame-option ${frame === id ? 'chosen' : ''}`}
                            key={id}
                            type="button"
                            aria-pressed={frame === id}
                            onClick={() => selectFrame(id)}
                            aria-label={`${frameLabel} frame`}
                            title={frameLabel}
                          >
                            <span className="frame-thumbnail">
                              <img src={createFramePreviewUrl(id, label.trim(), frameColors, { ctaFontSize, ctaBold, ctaItalic, ctaUnderline, borderWidth, borderRadius })} alt="" />
                            </span>
                            {!hideLabel && <span>{frameLabel}</span>}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {activeTab === 'shape' && (
                    <>
                      <div className="design-control">
                        <span className="control-title">Border style</span>
                        <div className="corner-style-grid" role="group" aria-label="Corner border style">
                          {cornerBorderStyles.map((style) => (
                            <button
                              className={`corner-style-option ${cornerBorderStyle === style ? 'chosen' : ''}`}
                              key={style}
                              type="button"
                              onClick={() => setCornerBorderStyle(style)}
                              aria-pressed={cornerBorderStyle === style}
                              aria-label={`${readableCornerStyle(style)} corner border`}
                              title={readableCornerStyle(style)}
                            >
                              <span dangerouslySetInnerHTML={{ __html: createCornerPreviewSvg(style, 'square') }} />
                            </button>
                          ))}
                        </div>
                        <div className="corner-color-control corner-style-color">
                          <ColorPickerRow
                            columns={1}
                            className="corner-color-picker-row"
                            fields={[{ label: 'Border color', value: cornerBorderColor ?? inheritedCornerColor, onChange: setCornerBorderColor }]}
                          />
                          {cornerBorderColor && <button className="corner-color-auto" type="button" onClick={() => setCornerBorderColor(undefined)}>Auto</button>}
                        </div>
                      </div>
                      <div className="design-control">
                        <span className="control-title">Center style</span>
                        <div className="corner-style-grid" role="group" aria-label="Corner center style">
                          {cornerCenterStyles.map((style) => (
                            <button
                              className={`corner-style-option ${cornerCenterStyle === style ? 'chosen' : ''}`}
                              key={style}
                              type="button"
                              onClick={() => setCornerCenterStyle(style)}
                              aria-pressed={cornerCenterStyle === style}
                              aria-label={`${readableCornerStyle(style)} corner center`}
                              title={readableCornerStyle(style)}
                            >
                              <span dangerouslySetInnerHTML={{ __html: createCornerPreviewSvg(undefined, style) }} />
                            </button>
                          ))}
                        </div>
                        <div className="corner-color-control corner-style-color">
                          <ColorPickerRow
                            columns={1}
                            className="corner-color-picker-row"
                            fields={[{ label: 'Center color', value: cornerCenterColor ?? inheritedCornerColor, onChange: setCornerCenterColor }]}
                          />
                          {cornerCenterColor && <button className="corner-color-auto" type="button" onClick={() => setCornerCenterColor(undefined)}>Auto</button>}
                        </div>
                        {(cornerCenterStyle === 'star' || cornerCenterStyle === 'heart' || cornerCenterStyle === 'clover') && (
                          <p className="shape-safety-note" role="status">Decorative centers can reduce scan reliability; use error correction Q or H and test before printing.</p>
                        )}
                      </div>
                      <div className="design-control">
                        <span className="control-title">Dots</span>
                        <div className="shape-options">
                          {(['square', 'dots', 'rounded', 'classy', 'classy-rounded', 'extra-rounded', ...customDotShapes] as const).map((shape) => (
                            <button
                              className={`shape-option ${dotShape === shape ? 'chosen' : ''}`}
                              key={shape}
                              type="button"
                              onClick={() => setDotShape(shape)}
                              aria-pressed={dotShape === shape}
                              aria-label={`${shape} dot style${isExperimentalDotShape(shape) ? ', experimental' : ''}`}
                              title={`${shape}${isExperimentalDotShape(shape) ? ' · Experimental' : ''}`}
                            >
                              <span className={`shape-sample ${shape}`} />
                            </button>
                          ))}
                        </div>
                        {isExperimentalDotShape(dotShape) && (
                          <p className="shape-safety-note" role="status">Experimental shape: for better scan recovery, use error correction level Q or H.</p>
                        )}
                        <p className="shape-experimental-note">Experimental: star, heart, plus, sparkle.</p>
                      </div>
                      <div className="design-control">
                        <span className="control-title">Colors</span>
                        <ColorPickerRow
                          columns={useGradient ? 3 : 2}
                          fields={[
                            ...(useGradient
                              ? [
                                  { label: 'Gradient start', value: gradientStart, onChange: setGradientStart },
                                  { label: 'Gradient end', value: gradientEnd, onChange: setGradientEnd },
                                ]
                              : [{ label: 'Foreground', value: foreground, onChange: setForeground }]),
                            { label: 'Background', value: background, onChange: setBackground },
                          ]}
                        />
                        <label className="check-label gradient-toggle">
                          <input type="checkbox" checked={useGradient} onChange={(event) => setUseGradient(event.target.checked)} />
                          Use a color gradient <Sparkles size={14} />
                        </label>
                        {lowContrast && <p className="contrast-warning"><AlertTriangle size={14} /> Low contrast may make your QR code hard to scan.</p>}
                      </div>
                    </>
                  )}
                  {activeTab === 'logo' && (
                    <div className="logo-panel">
                      <label className="logo-upload">
                        <input type="file" accept="image/*" onChange={handleLogoChange} />
                        {logo ? <img src={logo} alt={selectedLogoPreset ? 'Selected logo preset' : 'Uploaded logo preview'} /> : <ImagePlus size={22} />}
                        <span>{logo ? 'Change logo' : 'Upload a logo'}</span>
                        <small>PNG, JPG, or SVG · stays on your device</small>
                      </label>
                      <div className="logo-presets" role="group" aria-label="Logo presets">
                        <button
                          className={`logo-preset-option logo-preset-none ${!logo ? 'chosen' : ''}`}
                          type="button"
                          aria-label="No logo"
                          aria-pressed={!logo}
                          onClick={() => selectLogoPreset(undefined)}
                        >
                          <Ban size={18} aria-hidden="true" />
                        </button>
                        {logoPresets.map(({ id, src }) => (
                          <button
                            className={`logo-preset-option ${selectedLogoPreset === id ? 'chosen' : ''}`}
                            key={id}
                            type="button"
                            aria-label={`Logo preset ${id.slice(1)}`}
                            aria-pressed={selectedLogoPreset === id}
                            onClick={() => selectLogoPreset(id)}
                          >
                            <img src={src} alt="" />
                          </button>
                        ))}
                      </div>
                      {logo && <button className="remove-logo" type="button" onClick={() => { setLogo(undefined); setSelectedLogoPreset(undefined); setLogoError('') }}><X size={14} /> Remove logo</button>}
                      {logoError && <p className="error-message">{logoError}</p>}
                    </div>
                  )}
                  {activeTab === 'level' && (
                    <div className="level-panel">
                      <p className="level-description">Higher correction helps your code scan even if it’s damaged or covered.</p>
                      <div className="level-options">
                        {(['L', 'M', 'Q', 'H'] as const).map((level, index) => (
                          <button className={`level-option ${errorLevel === level ? 'chosen' : ''}`} key={level} type="button" onClick={() => setErrorLevel(level)}>
                            <span>{level}</span><small>{['7%', '15%', '25%', '30%'][index]} recovery</small>
                          </button>
                        ))}
                      </div>
                      {logo && <p className="logo-level-note"><Check size={14} /> Error correction set to H for your logo.</p>}
                    </div>
                  )}
                </div>
              </section>
            </div>

            <aside className="preview-column">
              <h2 className="section-heading preview-heading"><span className="step-number muted-step">3</span> Download your QR</h2>
              <div className="qr-card">
                <div className="qr-artboard">
                  <div
                    className="qr-output"
                    ref={qrContainer}
                    aria-label="Live QR code preview"
                    onPointerDown={handleCtaPointerDown}
                    onPointerMove={handleCtaPointerMove}
                    onPointerUp={handleCtaPointerEnd}
                    onPointerCancel={handleCtaPointerEnd}
                  />
                </div>
              </div>
              <div className="preview-status">
                {qrTooLong ? <AlertTriangle size={14} /> : <ScanLine size={14} />}
                {qrTooLong
                  ? 'Content is too long for a QR code. Try shortening it.'
                  : qrData
                    ? 'Your code is ready to scan'
                    : 'Add content to create your code'}
              </div>
              <div className="download-area">
                <span className="download-label">Download as</span>
                <div className="download-buttons">
                  <button type="button" onClick={() => { void download('png') }}>PNG <span>Best for sharing</span></button>
                  <button type="button" onClick={() => { void download('svg') }}>SVG <span>Scalable vector</span></button>
                  <button type="button" onClick={() => { void download('webp') }}>WebP <span>Smaller file</span></button>
                </div>
                {downloadError && <p className="error-message">{downloadError}</p>}
              </div>
              <div className="privacy-note"><ShieldCheck size={16} /><span><strong>100% Private</strong> — Your data never leaves your device.</span></div>
              <section className={`decoded-check decoded-check-${decodeStatus}`} aria-live="polite" aria-label="Decoded text check">
                <div className="decoded-check-heading">Decoded text check</div>
                <div className="decoded-check-label-row">
                  <span className="decoded-check-label">
                    {contentType === 'email'
                      ? `QR generator input (exact) · ${encodedPayload.byteLength} UTF-8 bytes`
                      : contentType === 'call'
                        ? `Call payload (exact) · ${encodedPayload.byteLength} UTF-8 bytes`
                        : contentType === 'sms'
                          ? `SMS payload (exact) · ${encodedPayload.byteLength} UTF-8 bytes`
                        : contentType === 'event'
                          ? `Event payload (exact) · ${encodedPayload.byteLength} UTF-8 bytes`
                      : contentType === 'wifi' && wifiPassword && !wifiPasswordInDecodedVisible
                        ? 'UTF-8 payload · Wi-Fi password hidden'
                        : `UTF-8 payload · ${encodedPayload.byteLength} bytes`}
                  </span>
                  {contentType === 'wifi' && wifiPassword && wifiSecurity !== 'nopass' && (
                    <button
                      className="decoded-password-toggle"
                      type="button"
                      aria-label={wifiPasswordInDecodedVisible ? 'Hide password in decoded text check' : 'Show password in decoded text check'}
                      onClick={() => setWifiPasswordInDecodedVisible((visible) => !visible)}
                    >
                      {wifiPasswordInDecodedVisible ? 'Hide password' : 'Show password'}
                    </button>
                  )}
                </div>
                <code className="decoded-check-payload">{contentType === 'email' && qrData ? qrGeneratorData : decodedPayload || 'No content entered yet.'}</code>
                {(contentType === 'email' || contentType === 'call' || contentType === 'sms' || contentType === 'event') && <p className="payload-export-note">PNG, SVG, and WebP exports use this same QR payload.</p>}
                {emailBreakdown && (
                  <dl className="mailto-breakdown" aria-label="Parsed email details">
                    <div><dt>To</dt><dd>{emailBreakdown.to || '—'}</dd></div>
                  </dl>
                )}
                {contentType === 'email' && (
                  <div className="mailto-copy-row">
                    <button className="mailto-copy-button" type="button" onClick={() => void copyEmail()} disabled={!emailTo.trim()}>
                      <Copy size={12} />
                      Copy email
                    </button>
                    {emailCopyMessage && <span role="status">{emailCopyMessage}</span>}
                  </div>
                )}
                {contentType === 'vcard' && encodedPayload.byteLength >= VCARD_SCAN_WARNING_BYTES && (
                  <p className="decoded-size-warning" role="status">
                    <AlertTriangle size={13} /> This vCard is {encodedPayload.byteLength} UTF-8 bytes. Shorten optional details for easier scanning.
                  </p>
                )}
                <p className={`decoded-check-status decoded-check-status-${decodeStatus}`}>
                  {decodeStatus === 'idle' && 'Enter content to check the QR preview.'}
                  {decodeStatus === 'checking' && 'Checking the browser-decoded QR payload…'}
                  {decodeStatus === 'verified' && 'The QR preview decodes to the same UTF-8 text.'}
                  {decodeStatus === 'mismatch' && 'The decoded QR preview does not match the UTF-8 payload.'}
                  {decodeStatus === 'failed' && (qrTooLong ? 'This payload is too long to check in the QR preview.' : 'The browser could not read a QR code from the preview.')}
                  {decodeStatus === 'error' && 'The QR preview could not be decoded.'}
                </p>
                {decodeStatus === 'mismatch' && decodeCheck.decodedText !== undefined && (
                  <div className="decoded-check-actual">
                    <span className="decoded-check-label">Decoded from preview</span>
                    <code className="decoded-check-payload">{decodeCheck.decodedText}</code>
                  </div>
                )}
              </section>
              {appPage === 'generator' && <AdSlot slotName="preview-column" />}
              <div className="secure-caption"><LockKeyhole size={13} /> Free forever · No sign-up needed</div>
            </aside>
          </div>
        </section>

        {appPage === 'generator' && showDesktopSideAds && (
          <aside className="builder-ad-column builder-ad-column-right" aria-label="Right sidebar advertisements">
            <AdSlot slotName="right-sidebar-upper" />
          </aside>
        )}
      </main>

      <footer className="page-footer">
        <div className="footer-brand"><span className="brand-mark"><QrCode size={17} /></span><span>qrmaster</span></div>
        <span>Simple, private QR codes. Made for everyone.</span>
        <span className="footer-check"><Check size={14} /> All processing happens locally</span>
      </footer>
    </div>
  )
}

export default App
