import qrcodeGenerator from 'qrcode-generator'

export type CustomDotShape = 'bars-h' | 'bars-v' | 'diamond' | 'star' | 'heart' | 'plus' | 'sparkle'
export type QrDotShape =
  | 'square'
  | 'dots'
  | 'rounded'
  | 'classy'
  | 'classy-rounded'
  | 'extra-rounded'
  | CustomDotShape

export const cornerBorderStyles = [
  'square',
  'rounded',
  'circle',
  'dotted-ring',
  'leaf',
  'teardrop',
  'squircle',
  'slanted',
  'slanted-reverse',
  'cut-corner',
  'asymmetric',
  'arch',
  'hexagon',
  'diamond',
] as const
export type CornerBorderStyle = typeof cornerBorderStyles[number]

export const cornerCenterStyles = [
  'square',
  'rounded',
  'circle',
  'dot-cluster',
  'diamond',
  'star',
  'heart',
  'plus',
  'clover',
  'squircle',
  'flower',
  'octagon',
  'cross',
  'leaf',
] as const
export type CornerCenterStyle = typeof cornerCenterStyles[number]

interface CustomQrOptions {
  data: string
  usesNonAsciiBytes: boolean
  errorCorrectionLevel: 'L' | 'M' | 'Q' | 'H'
  shape: QrDotShape
  foreground: string
  gradient?: { start: string; end: string }
  background: string
  borderStyle: CornerBorderStyle
  centerStyle: CornerCenterStyle
  borderColor?: string
  centerColor?: string
  logo?: string
  logoBacking?: boolean
}

const shapeMarkup = (shape: QrDotShape, x: number, y: number, fill: string) => {
  switch (shape) {
    case 'dots':
      return `<circle cx="${x + 0.5}" cy="${y + 0.5}" r="0.5" fill="${fill}"/>`
    case 'rounded':
      return `<rect x="${x}" y="${y}" width="1" height="1" rx="0.24" fill="${fill}"/>`
    case 'classy':
      return `<path d="M${x + 0.5} ${y} H${x + 1} V${y + 0.5} A${0.5} ${0.5} 0 0 1 ${x + 0.5} ${y + 1} H${x} V${y + 0.5} A${0.5} ${0.5} 0 0 1 ${x + 0.5} ${y} Z" fill="${fill}"/>`
    case 'classy-rounded':
      return `<rect x="${x}" y="${y}" width="1" height="1" rx="0.4" fill="${fill}"/>`
    case 'extra-rounded':
      return `<circle cx="${x + 0.5}" cy="${y + 0.5}" r="0.5" fill="${fill}"/>`
    case 'bars-h':
      return `<rect x="${x + 0.02}" y="${y + 0.14}" width="0.96" height="0.72" rx="0.36" fill="${fill}"/>`
    case 'bars-v':
      return `<rect x="${x + 0.14}" y="${y + 0.02}" width="0.72" height="0.96" rx="0.36" fill="${fill}"/>`
    case 'diamond':
      return `<path d="M${x + 0.25} ${y + 0.01} L${x + 0.75} ${y + 0.01} L${x + 0.99} ${y + 0.25} L${x + 0.99} ${y + 0.75} L${x + 0.75} ${y + 0.99} L${x + 0.25} ${y + 0.99} L${x + 0.01} ${y + 0.75} L${x + 0.01} ${y + 0.25} Z" fill="${fill}"/>`
    case 'star':
      return `<path d="M${x + 0.5} ${y + 0.02} L${x + 0.62} ${y + 0.36} L${x + 0.98} ${y + 0.38} L${x + 0.7} ${y + 0.6} L${x + 0.8} ${y + 0.96} L${x + 0.5} ${y + 0.74} L${x + 0.2} ${y + 0.96} L${x + 0.3} ${y + 0.6} L${x + 0.02} ${y + 0.38} L${x + 0.38} ${y + 0.36} Z" fill="${fill}"/>`
    case 'heart':
      return `<path d="M${x + 0.5} ${y + 0.92} C${x + 0.39} ${y + 0.79} ${x + 0.05} ${y + 0.56} ${x + 0.05} ${y + 0.32} C${x + 0.05} ${y + 0.04} ${x + 0.39} ${y - 0.02} ${x + 0.5} ${y + 0.22} C${x + 0.61} ${y - 0.02} ${x + 0.95} ${y + 0.04} ${x + 0.95} ${y + 0.32} C${x + 0.95} ${y + 0.56} ${x + 0.61} ${y + 0.79} ${x + 0.5} ${y + 0.92} Z" fill="${fill}"/>`
    case 'plus':
      return `<path d="M${x + 0.38} ${y + 0.04} H${x + 0.62} V${y + 0.38} H${x + 0.96} V${y + 0.62} H${x + 0.62} V${y + 0.96} H${x + 0.38} V${y + 0.62} H${x + 0.04} V${y + 0.38} H${x + 0.38} Z" fill="${fill}"/>`
    case 'sparkle':
      return `<path d="M${x + 0.5} ${y + 0.02} C${x + 0.58} ${y + 0.39} ${x + 0.61} ${y + 0.42} ${x + 0.98} ${y + 0.5} C${x + 0.61} ${y + 0.58} ${x + 0.58} ${y + 0.61} ${x + 0.5} ${y + 0.98} C${x + 0.42} ${y + 0.61} ${x + 0.39} ${y + 0.58} ${x + 0.02} ${y + 0.5} C${x + 0.39} ${y + 0.42} ${x + 0.42} ${y + 0.39} ${x + 0.5} ${y + 0.02} Z" fill="${fill}"/>`
    case 'square':
      return `<rect x="${x}" y="${y}" width="1" height="1" fill="${fill}"/>`
  }
}

const cornerShapeMarkup = (
  shape: CornerBorderStyle | CornerCenterStyle,
  x: number,
  y: number,
  size: number,
  fill: string,
) => {
  if (shape === 'circle') return `<circle cx="${x + size / 2}" cy="${y + size / 2}" r="${size / 2}" fill="${fill}"/>`
  if (shape === 'dotted-ring' || shape === 'dot-cluster') {
    const positions = shape === 'dotted-ring'
      ? [[0.12, 0.12], [0.5, 0.05], [0.88, 0.12], [0.95, 0.5], [0.88, 0.88], [0.5, 0.95], [0.12, 0.88], [0.05, 0.5]]
      : [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]
    const radius = shape === 'dotted-ring' ? size * 0.12 : size * 0.22
    return positions.map(([cx, cy]) =>
      `<circle cx="${x + size * cx}" cy="${y + size * cy}" r="${radius}" fill="${fill}"/>`,
    ).join('')
  }

  const paths: Partial<Record<CornerBorderStyle | CornerCenterStyle, string>> = {
    leaf: 'M0.5 0 C0.86 0.08 1 0.37 0.91 0.67 C0.83 0.91 0.62 1 0.5 1 C0.38 1 0.17 0.91 0.09 0.67 C0 0.37 0.14 0.08 0.5 0 Z',
    teardrop: 'M0.5 0 C0.76 0.22 1 0.46 0.94 0.7 C0.88 0.93 0.7 1 0.5 1 C0.3 1 0.12 0.93 0.06 0.7 C0 0.46 0.24 0.22 0.5 0 Z',
    slanted: 'M0.16 0 H1 V0.84 L0.84 1 H0 V0.16 Z',
    'slanted-reverse': 'M0 0.16 L0.16 0 H1 V0.84 L0.84 1 H0 Z',
    'cut-corner': 'M0.2 0 H0.8 L1 0.2 V0.8 L0.8 1 H0.2 L0 0.8 V0.2 Z',
    asymmetric: 'M0 0.08 H0.84 L1 0.24 V1 H0.08 L0 0.84 Z',
    arch: 'M0 0.38 A0.5 0.5 0 0 1 1 0.38 V1 H0 Z',
    hexagon: 'M0.25 0 H0.75 L1 0.25 V0.75 L0.75 1 H0.25 L0 0.75 V0.25 Z',
    diamond: 'M0.5 0 L1 0.5 L0.5 1 L0 0.5 Z',
    star: 'M0.5 0 L0.62 0.36 L0.98 0.38 L0.7 0.6 L0.8 0.96 L0.5 0.74 L0.2 0.96 L0.3 0.6 L0.02 0.38 L0.38 0.36 Z',
    heart: 'M0.5 0.92 C0.39 0.79 0.05 0.56 0.05 0.32 C0.05 0.04 0.39 -0.02 0.5 0.22 C0.61 -0.02 0.95 0.04 0.95 0.32 C0.95 0.56 0.61 0.79 0.5 0.92 Z',
    plus: 'M0.38 0.04 H0.62 V0.38 H0.96 V0.62 H0.62 V0.96 H0.38 V0.62 H0.04 V0.38 H0.38 Z',
    clover: 'M0.5 0.43 C0.27 0.43 0.11 0.36 0.11 0.2 C0.11 0.04 0.31 0 0.42 0.12 C0.42 -0.02 0.58 -0.02 0.58 0.12 C0.69 0 0.89 0.04 0.89 0.2 C0.89 0.36 0.73 0.43 0.5 0.43 Z M0.5 0.43 C0.73 0.43 0.89 0.5 0.89 0.66 C0.89 0.82 0.69 0.86 0.58 0.74 C0.58 0.88 0.42 0.88 0.42 0.74 C0.31 0.86 0.11 0.82 0.11 0.66 C0.11 0.5 0.27 0.43 0.5 0.43 Z',
    flower: 'M0.5 0.34 C0.27 0.34 0.18 0.18 0.3 0.06 C0.42 -0.06 0.55 0.04 0.5 0.34 Z M0.66 0.5 C0.66 0.27 0.82 0.18 0.94 0.3 C1.06 0.42 0.96 0.55 0.66 0.5 Z M0.5 0.66 C0.73 0.66 0.82 0.82 0.7 0.94 C0.58 1.06 0.45 0.96 0.5 0.66 Z M0.34 0.5 C0.34 0.73 0.18 0.82 0.06 0.7 C-0.06 0.58 0.04 0.45 0.34 0.5 Z',
    octagon: 'M0.3 0 H0.7 L1 0.3 V0.7 L0.7 1 H0.3 L0 0.7 V0.3 Z',
    cross: 'M0.38 0 H0.62 V0.38 H1 V0.62 H0.62 V1 H0.38 V0.62 H0 V0.38 H0.38 Z',
  }
  if (shape === 'rounded' || shape === 'squircle') {
    const radius = shape === 'rounded' ? size * 0.2 : size * 0.38
    return `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${radius}" fill="${fill}"/>`
  }
  const path = paths[shape]
  if (path) {
    return `<path d="${path}" fill="${fill}" transform="translate(${x} ${y}) scale(${size})"/>`
  }
  return `<rect x="${x}" y="${y}" width="${size}" height="${size}" fill="${fill}"/>`
}

const finderMarkup = (
  x: number,
  y: number,
  borderStyle: CornerBorderStyle,
  centerStyle: CornerCenterStyle,
  borderColor: string,
  centerColor: string,
  background: string,
) => {
  if (borderStyle === 'dotted-ring') {
    return `${cornerShapeMarkup(borderStyle, x, y, 7, borderColor)}${cornerShapeMarkup(centerStyle, x + 2, y + 2, 3, centerColor)}`
  }
  return [
    cornerShapeMarkup(borderStyle, x, y, 7, borderColor),
    cornerShapeMarkup(borderStyle, x + 1, y + 1, 5, background),
    cornerShapeMarkup(centerStyle, x + 2, y + 2, 3, centerColor),
  ].join('')
}

export const createCornerPreviewSvg = (borderStyle: CornerBorderStyle | undefined, centerStyle: CornerCenterStyle) => {
  const markup = borderStyle
    ? finderMarkup(1, 1, borderStyle, 'square', '#4658a0', '#4658a0', '#ffffff')
    : finderMarkup(1, 1, 'rounded', centerStyle, '#4658a0', '#4658a0', '#ffffff')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 9 9" aria-hidden="true">${markup}</svg>`
}

const fileUrlToDataUri = async (url: string) => {
  const response = await fetch(url)
  if (!response.ok) throw new Error('Could not read the selected logo.')
  const blob = await response.blob()
  const reader = new FileReader()
  return await new Promise<string>((resolve, reject) => {
    reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Could not encode the selected logo.'))
    reader.onerror = () => reject(reader.error ?? new Error('Could not encode the selected logo.'))
    reader.readAsDataURL(blob)
  })
}

export const createCustomQrSvg = async ({
  data,
  usesNonAsciiBytes,
  errorCorrectionLevel,
  shape,
  foreground,
  gradient,
  background,
  borderStyle,
  centerStyle,
  borderColor,
  centerColor,
  logo,
  logoBacking,
}: CustomQrOptions) => {
  const qr = qrcodeGenerator(0, errorCorrectionLevel)
  qr.addData(data, usesNonAsciiBytes ? 'Byte' : undefined)
  qr.make()

  const size = qr.getModuleCount()
  const offset = 4
  const color = gradient ? 'url(#qr-foreground)' : foreground
  const parts = [`<rect width="${size + offset * 2}" height="${size + offset * 2}" fill="${background}"/>`]

  for (let row = 0; row < size; row += 1) {
    for (let column = 0; column < size; column += 1) {
      const inFinder =
        (row < 7 && column < 7) ||
        (row < 7 && column >= size - 7) ||
        (row >= size - 7 && column < 7)
      if (inFinder || !qr.isDark(row, column)) continue
      parts.push(shapeMarkup(shape, column + offset, row + offset, color))
    }
  }

  const finderOrigins = [[0, 0], [size - 7, 0], [0, size - 7]] as const
  const outerColor = borderColor ?? color
  const innerColor = centerColor ?? color
  for (const [column, row] of finderOrigins) {
    parts.push(finderMarkup(
      column + offset,
      row + offset,
      borderStyle,
      centerStyle,
      outerColor,
      innerColor,
      background,
    ))
  }

  if (gradient) {
    parts.unshift(`<defs><linearGradient id="qr-foreground" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${gradient.start}"/><stop offset="100%" stop-color="${gradient.end}"/></linearGradient></defs>`)
  }

  if (logo) {
    const logoDataUri = await fileUrlToDataUri(logo)
    const logoSize = size * 0.28
    const logoX = offset + (size - logoSize) / 2
    const logoY = offset + (size - logoSize) / 2
    if (logoBacking) {
      const logoCenter = offset + size / 2
      const backingRadius = logoSize / 2 + logoSize * 0.08
      parts.push(`<circle cx="${logoCenter}" cy="${logoCenter}" r="${backingRadius}" fill="#FFFFFF"/>`)
    }
    parts.push(`<image x="${logoX}" y="${logoY}" width="${logoSize}" height="${logoSize}" preserveAspectRatio="xMidYMid meet" href="${logoDataUri}"/>`)
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="260" height="260" viewBox="0 0 ${size + offset * 2} ${size + offset * 2}">${parts.join('')}</svg>`
}
