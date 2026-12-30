export interface AdSlotSize {
  width: number
  height: number
  minHeight?: number
}

export type AdSlotFormat = 'banner' | 'native-stack'

export interface AdsterraUnitConfig {
  name: string
  siteId: string
  unitId: string
  format: 'banner' | 'native'
  getCode: string
  containerId?: string
}

export const ADSTERRA_UNITS = {
  NativeBanner_1: {
    name: 'NativeBanner_1',
    siteId: '6326045',
    unitId: '33181377',
    format: 'native',
    containerId: 'container-063b12fe44a8bdcc95177eeffdbc86d5',
    getCode: `<script async fetchpriority="high" data-cfasync="false" src="https://bauval.org/21/063b12fe44a8bdcc95177eeffdbc86d5"></script>
<div id="container-063b12fe44a8bdcc95177eeffdbc86d5"></div>`,
  },
  '300x250_1': {
    name: '300x250_1',
    siteId: '6326045',
    unitId: '33181378',
    format: 'banner',
    getCode: `<script>
  atOptions = {
    'key' : '804492955caa3769c8a9d611d708406a',
    'format' : 'iframe',
    'height' : 250,
    'width' : 300,
    'params' : {}
  };
</script>
<script data-cfasync="false" src="https://bauval.org/22/804492955caa3769c8a9d611d708406a"></script>`,
  },
  '160x600_1': {
    name: '160x600_1',
    siteId: '6326045',
    unitId: '33181379',
    format: 'banner',
    getCode: `<script>
  atOptions = {
    'key' : '0a3197993994acd686196bb8669a05e7',
    'format' : 'iframe',
    'height' : 600,
    'width' : 160,
    'params' : {}
  };
</script>
<script data-cfasync="false" src="https://bauval.org/22/0a3197993994acd686196bb8669a05e7"></script>`,
  },
  '160x300_1': {
    name: '160x300_1',
    siteId: '6326045',
    unitId: '33194351',
    format: 'banner',
    getCode: `<script>
  atOptions = {
    'key' : '6e97460a467d4ee1c29f3595a721603b',
    'format' : 'iframe',
    'height' : 300,
    'width' : 160,
    'params' : {}
  };
</script>
<script data-cfasync="false" src="https://bauval.org/22/6e97460a467d4ee1c29f3595a721603b"></script>`,
  },
  '320x50_1': {
    name: '320x50_1',
    siteId: '6326045',
    unitId: '33181380',
    format: 'banner',
    getCode: `<script>
  atOptions = {
    'key' : 'a068e0a75cd1d4d18653d2312b69eeb5',
    'format' : 'iframe',
    'height' : 50,
    'width' : 320,
    'params' : {}
  };
</script>
<script data-cfasync="false" src="https://bauval.org/22/a068e0a75cd1d4d18653d2312b69eeb5"></script>`,
  },
  '468x60_1': {
    name: '468x60_1',
    siteId: '6326045',
    unitId: '33191584',
    format: 'banner',
    getCode: `<script>
  atOptions = {
    'key' : 'c9c48388fc9411c6acd782c02bc6b046',
    'format' : 'iframe',
    'height' : 60,
    'width' : 468,
    'params' : {}
  };
</script>
<script data-cfasync="false" src="https://bauval.org/22/c9c48388fc9411c6acd782c02bc6b046"></script>`,
  },
} as const satisfies Record<string, AdsterraUnitConfig>

export type AdsterraUnitName = keyof typeof ADSTERRA_UNITS

export interface AdSlotStackFallback {
  format: 'native-stack'
  size: AdSlotSize
  unit: AdsterraUnitName
}

export interface AdSlotConfig {
  id: string
  label: string
  enabled?: boolean
  mobileEnabled?: boolean
  format?: AdSlotFormat
  unit?: AdsterraUnitName
  stackFallback?: AdSlotStackFallback
  sizes: {
    wide: AdSlotSize
    medium?: AdSlotSize
    compact?: AdSlotSize
  }
}

export const adsEnabled = true
export const liveAdsEnabled = import.meta.env.VITE_ENABLE_LIVE_ADS === 'true'

export const AD_SLOTS = {
  'top-banner': {
    id: 'qrmaster-top-banner',
    label: 'Top header banner advertisement',
    format: 'banner',
    unit: '468x60_1',
    sizes: {
      wide: { width: 468, height: 60, minHeight: 60 },
      medium: { width: 468, height: 60, minHeight: 60 },
      compact: { width: 468, height: 60, minHeight: 60 },
    },
  },
  'left-sidebar-upper': {
    id: 'qrmaster-left-sidebar-upper',
    label: 'Left sidebar upper advertisement',
    format: 'banner',
    stackFallback: {
      format: 'native-stack',
      size: { width: 300, height: 250, minHeight: 250 },
      unit: 'NativeBanner_1',
    },
    unit: '160x600_1',
    sizes: {
      wide: { width: 160, height: 600, minHeight: 600 },
    },
  },
  'left-sidebar-upper-companion': {
    id: 'qrmaster-left-sidebar-upper-companion',
    label: 'Left sidebar upper companion advertisement',
    format: 'banner',
    stackFallback: {
      format: 'native-stack',
      size: { width: 300, height: 250, minHeight: 250 },
      unit: 'NativeBanner_1',
    },
    unit: '160x600_1',
    sizes: {
      wide: { width: 160, height: 600, minHeight: 600 },
    },
  },
  'left-sidebar-lower': {
    id: 'qrmaster-left-sidebar-lower',
    label: 'Left sidebar lower advertisement',
    format: 'banner',
    stackFallback: {
      format: 'native-stack',
      size: { width: 300, height: 250, minHeight: 250 },
      unit: 'NativeBanner_1',
    },
    unit: '300x250_1',
    sizes: {
      wide: { width: 300, height: 250 },
    },
  },
  'right-sidebar-upper': {
    id: 'qrmaster-right-sidebar-upper',
    label: 'Right sidebar upper advertisement',
    format: 'banner',
    stackFallback: {
      format: 'native-stack',
      size: { width: 300, height: 250, minHeight: 250 },
      unit: 'NativeBanner_1',
    },
    unit: '160x600_1',
    sizes: {
      wide: { width: 160, height: 600, minHeight: 600 },
    },
  },
  'right-sidebar-upper-companion': {
    id: 'qrmaster-right-sidebar-upper-companion',
    label: 'Right sidebar upper companion advertisement',
    format: 'banner',
    stackFallback: {
      format: 'native-stack',
      size: { width: 300, height: 250, minHeight: 250 },
      unit: 'NativeBanner_1',
    },
    unit: '160x600_1',
    sizes: {
      wide: { width: 160, height: 600, minHeight: 600 },
    },
  },
  'right-sidebar-lower': {
    id: 'qrmaster-right-sidebar-lower',
    label: 'Right sidebar lower advertisement',
    format: 'banner',
    stackFallback: {
      format: 'native-stack',
      size: { width: 300, height: 250, minHeight: 250 },
      unit: 'NativeBanner_1',
    },
    unit: '300x250_1',
    sizes: {
      wide: { width: 300, height: 250 },
    },
  },
  'builder-left-sidebar-lower': {
    id: 'qrmaster-builder-left-sidebar-lower',
    label: 'QR generator left sidebar lower advertisement',
    format: 'banner',
    unit: '300x250_1',
    sizes: {
      wide: { width: 300, height: 250, minHeight: 250 },
    },
  },
  'builder-left-sidebar-upper': {
    id: 'qrmaster-builder-left-sidebar-upper',
    label: 'QR generator left sidebar upper advertisement',
    format: 'banner',
    unit: '160x300_1',
    sizes: {
      wide: { width: 160, height: 300, minHeight: 300 },
    },
  },
  'editorial-right-sidebar-upper': {
    id: 'qrmaster-editorial-right-sidebar-upper',
    label: 'Editorial right sidebar upper advertisement',
    format: 'banner',
    unit: '160x300_1',
    sizes: {
      wide: { width: 160, height: 300, minHeight: 300 },
    },
  },
  'builder-right-sidebar-lower': {
    id: 'qrmaster-builder-right-sidebar-lower',
    label: 'QR generator right sidebar lower advertisement',
    format: 'banner',
    unit: '320x50_1',
    sizes: {
      wide: { width: 320, height: 50, minHeight: 50 },
    },
  },
  'features-left-sidebar-lower': {
    id: 'qrmaster-features-left-sidebar-lower',
    label: 'Features left sidebar lower advertisement',
    format: 'banner',
    unit: '320x50_1',
    sizes: {
      wide: { width: 320, height: 50, minHeight: 50 },
    },
  },
  'features-right-sidebar-lower': {
    id: 'qrmaster-features-right-sidebar-lower',
    label: 'Features right sidebar lower advertisement',
    format: 'banner',
    unit: '320x50_1',
    sizes: {
      wide: { width: 320, height: 50, minHeight: 50 },
    },
  },
  'preview-column': {
    id: 'qrmaster-preview-column',
    label: 'Preview column advertisement',
    enabled: true,
    mobileEnabled: true,
    unit: '320x50_1',
    sizes: {
      wide: { width: 320, height: 50, minHeight: 50 },
    },
  },
  'features-hub': {
    id: 'qrmaster-features-hub',
    label: 'QR features hero advertisement',
    format: 'banner',
    unit: '300x250_1',
    sizes: {
      wide: { width: 300, height: 250, minHeight: 250 },
    },
  },
  'feature-article-takeaways': {
    id: 'qrmaster-feature-article-takeaways',
    label: 'Feature article advertisement after key takeaways',
    mobileEnabled: true,
    format: 'banner',
    unit: '320x50_1',
    sizes: {
      wide: { width: 320, height: 50, minHeight: 50 },
    },
  },
  'feature-article-related': {
    id: 'qrmaster-feature-article-related',
    label: 'Feature article advertisement before related articles',
    mobileEnabled: true,
    format: 'banner',
    unit: '320x50_1',
    sizes: {
      wide: { width: 320, height: 50, minHeight: 50 },
    },
  },
  'how-to-benefits': {
    id: 'qrmaster-how-to-benefits',
    label: 'How to Use guide hero advertisement',
    format: 'banner',
    unit: '300x250_1',
    sizes: {
      wide: { width: 300, height: 250, minHeight: 250 },
    },
  },
  'how-to-left-sidebar-lower': {
    id: 'qrmaster-how-to-left-sidebar-lower',
    label: 'How to Use left sidebar lower advertisement',
    mobileEnabled: true,
    format: 'banner',
    unit: '320x50_1',
    sizes: {
      wide: { width: 320, height: 50, minHeight: 50 },
    },
  },
  'how-to-right-sidebar-lower': {
    id: 'qrmaster-how-to-right-sidebar-lower',
    label: 'How to Use right sidebar lower advertisement',
    mobileEnabled: true,
    format: 'banner',
    unit: '320x50_1',
    sizes: {
      wide: { width: 320, height: 50, minHeight: 50 },
    },
  },
  'feature-article-left-sidebar-lower': {
    id: 'qrmaster-feature-article-left-sidebar-lower',
    label: 'Feature article left sidebar lower advertisement',
    format: 'banner',
    unit: '320x50_1',
    sizes: {
      wide: { width: 320, height: 50, minHeight: 50 },
    },
  },
  'feature-article-right-sidebar-lower': {
    id: 'qrmaster-feature-article-right-sidebar-lower',
    label: 'Feature article right sidebar lower advertisement',
    format: 'banner',
    unit: '320x50_1',
    sizes: {
      wide: { width: 320, height: 50, minHeight: 50 },
    },
  },
  'how-to-screenshots': {
    id: 'qrmaster-how-to-screenshots',
    label: 'How to Use guide advertisement after screenshot guide',
    mobileEnabled: true,
    format: 'banner',
    unit: '320x50_1',
    sizes: {
      wide: { width: 320, height: 50, minHeight: 50 },
    },
  },
} as const satisfies Record<string, AdSlotConfig>

export type AdSlotName = keyof typeof AD_SLOTS
