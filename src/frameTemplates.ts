import qrcodeGenerator from 'qrcode-generator'
import firstSprite from './assets/f1.svg.svg?raw'
import secondSprite from './assets/f18.svg.svg?raw'

export type FrameStyle = string

export interface FrameColors {
  frame: string
  text: string
  background: string
}

export interface CtaOffset {
  x: number
  y: number
}

export interface CtaRenderOptions {
  ctaFontSize?: number
  ctaOffset?: CtaOffset
  ctaBold?: boolean
  ctaItalic?: boolean
  ctaUnderline?: boolean
  borderWidth?: number
  borderRadius?: number
  interactive?: boolean
}

interface SvgBox {
  x: number
  y: number
  width: number
  height: number
}

type FrameTone = 'primary' | 'highlight' | 'depth'

interface FrameTemplate {
  id: string
  label: string
  viewBox: string
  box: SvgBox
  frameBounds: SvgBox
  ctaLabelBox?: SvgBox
  ctaOffset: CtaOffset
  safeArea: SvgBox
  qrBox: SvgBox
  qrRadius: number
  qrTransform: string
  clipMarkup: string
  artwork: string
  signature: string
}

const svgNamespace = 'http://www.w3.org/2000/svg'
const allowedAttributes = new Set([
  'id', 'xmlns', 'x', 'y', 'x1', 'y1', 'x2', 'y2', 'width', 'height',
  'rx', 'ry', 'cx', 'cy', 'r', 'd', 'points', 'viewbox', 'transform',
  'fill', 'fill-rule', 'fill-opacity', 'stroke', 'stroke-width',
  'stroke-linecap', 'stroke-linejoin', 'stroke-miterlimit', 'stroke-dasharray',
  'stroke-dashoffset', 'stroke-opacity', 'opacity', 'clip-path', 'clip-rule',
  'mask', 'filter', 'vector-effect', 'preserveaspectratio', 'href', 'xlink:href',
  'text-anchor', 'dominant-baseline', 'font-size', 'font-weight', 'font-family',
  'letter-spacing', 'word-spacing', 'text-decoration', 'offset', 'stop-color',
  'stop-opacity', 'clippathunits', 'maskunits', 'maskcontentunits',
  'gradientunits', 'gradienttransform', 'spreadmethod', 'patternunits',
  'patterncontentunits', 'patterntransform',
])
const presentationProperties = new Set([
  'fill', 'fill-rule', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-linecap',
  'stroke-linejoin', 'stroke-miterlimit', 'stroke-dasharray', 'stroke-dashoffset',
  'stroke-opacity', 'opacity', 'clip-path', 'clip-rule', 'mask', 'filter',
  'vector-effect', 'font-size', 'font-weight', 'font-family', 'text-anchor',
  'dominant-baseline', 'letter-spacing', 'word-spacing', 'text-decoration',
])
const toneTokens: Record<FrameTone, string> = {
  primary: '__FRAME_PRIMARY__',
  highlight: '__FRAME_HIGHLIGHT__',
  depth: '__FRAME_DEPTH__',
}
const simpleFrameBox: SvgBox = { x: 0, y: 0, width: 1000, height: 1200 }
const customSquareFrameBox: SvgBox = { x: 0, y: 0, width: 1000, height: 1000 }
const simpleQrBox: SvgBox = { x: 100, y: 80, width: 800, height: 800 }
const centeredSimpleQrBox: SvgBox = { x: 100, y: 200, width: 800, height: 800 }
const simpleFrameCtaOffset: CtaOffset = { x: 0.5, y: 0.89 }
const customBorderInset = 24
const customQrClearance = 8
const simpleFrameIds = new Set(['none', 'custom-box'])
// These two imported frames bake their hand-lettered CTA into the artwork paths.
const outlinedFrameCtaMasks = new Map<string, SvgBox[]>([
  ['f-14', [{ x: 72, y: 960, width: 856, height: 260 }]],
  ['f-17', [
    { x: 145, y: 900, width: 760, height: 330 },
    { x: 85, y: 1042, width: 65, height: 183 },
  ]],
])

const readAttribute = (markup: string, name: string) => {
  const attribute = `${name}="`
  const start = markup.indexOf(attribute)
  if (start < 0) return undefined
  const valueStart = start + attribute.length
  const end = markup.indexOf('"', valueStart)
  return end < 0 ? undefined : markup.slice(valueStart, end)
}

const readViewBox = (viewBox: string): SvgBox => {
  const values = viewBox.trim().split(/[\s,]+/).map(Number)
  if (values.length !== 4 || values.some((value) => !Number.isFinite(value))) {
    throw new Error(`Invalid frame viewBox: ${viewBox}`)
  }
  return { x: values[0], y: values[1], width: values[2], height: values[3] }
}

const parseSymbols = (source: string) =>
  source.split('<symbol ').slice(1).flatMap((remainder) => {
    const openingEnd = remainder.indexOf('>')
    const closingStart = remainder.indexOf('</symbol>')
    if (openingEnd < 0 || closingStart < 0) return []
    const openingTag = remainder.slice(0, openingEnd)
    const id = readAttribute(openingTag, 'id')
    const viewBox = readAttribute(openingTag, 'viewBox')
    if (!id || !viewBox) return []
    return [{ id, viewBox, content: remainder.slice(openingEnd + 1, closingStart) }]
  })

const classTone = (className: string | null): FrameTone | undefined => {
  const classes = (className ?? '').toLowerCase().split(/\s+/)
  if (classes.some((name) => /(shadow|depth|dark|inner|underside)/.test(name))) return 'depth'
  if (classes.some((name) => /(highlight|light|shine|rim|knob|glint)/.test(name))) return 'highlight'
  if (classes.some((name) => /(primary|base|body|main|frame|blue|red|purple)/.test(name))) return 'primary'
  return undefined
}

const applyInlinePresentation = (element: Element): FrameTone | undefined => {
  const tone = classTone(element.getAttribute('class'))
  const style = element.getAttribute('style')
  if (style) {
    for (const declaration of style.split(';')) {
      const colon = declaration.indexOf(':')
      if (colon < 0) continue
      const property = declaration.slice(0, colon).trim().toLowerCase()
      const value = declaration.slice(colon + 1).trim()
      if (presentationProperties.has(property) && !element.hasAttribute(property)) {
        element.setAttribute(property, value)
      }
    }
    element.removeAttribute('style')
  }
  element.removeAttribute('class')
  for (const attribute of Array.from(element.attributes)) {
    const name = attribute.name.toLowerCase()
    if (!allowedAttributes.has(name)) {
      element.removeAttribute(attribute.name)
    } else if ((name === 'href' || name === 'xlink:href') && !attribute.value.startsWith('#')) {
      element.removeAttribute(attribute.name)
    }
  }
  return tone
}

const inheritedTone = (element: Element, tones: Map<Element, FrameTone>): FrameTone | undefined => {
  let current: Element | null = element
  while (current) {
    const tone = tones.get(current)
    if (tone) return tone
    current = current.parentElement
  }
  return undefined
}

const inferredTone = (
  box: SvgBox,
  bounds: SvgBox,
  safeArea: SvgBox,
  explicitTone?: FrameTone,
): FrameTone => {
  if (explicitTone) return explicitTone
  const areaRatio = box.width * box.height / (bounds.width * bounds.height)
  const safeBottom = safeArea.y + safeArea.height
  const boxCenterY = box.y + box.height / 2
  if (
    box.y >= safeBottom - bounds.height * 0.015 &&
    box.height <= bounds.height * 0.24 &&
    box.width >= bounds.width * 0.36
  ) return 'depth'
  if (box.y + box.height <= safeArea.y + bounds.height * 0.04 && areaRatio < 0.08) return 'highlight'
  if (areaRatio < 0.012) return boxCenterY < safeArea.y + safeArea.height / 2 ? 'highlight' : 'depth'
  return 'primary'
}

const authoredTone = (fill: string): FrameTone | undefined => {
  const normalized = fill.trim().toLowerCase()
  if (normalized === '#585858' || normalized === 'dimgray' || normalized === 'dimgrey') return 'depth'
  const hex = normalized.match(/^#([\da-f]{3}|[\da-f]{6})$/i)?.[1]
  if (!hex) return undefined
  const digits = hex.length === 3 ? [...hex].map((digit) => `${digit}${digit}`) : hex.match(/.{2}/g)
  if (!digits) return undefined
  const [red, green, blue] = digits.map((digit) => Number.parseInt(digit, 16))
  const spread = Math.max(red, green, blue) - Math.min(red, green, blue)
  const average = (red + green + blue) / 3
  if (spread < 18 && average < 145) return 'depth'
  return undefined
}

const parseSvgTemplate = (id: string, viewBox: string, content: string) => {
  const parser = new DOMParser()
  const source = parser.parseFromString(
    `<svg xmlns="${svgNamespace}" viewBox="${viewBox}"><symbol id="${id}" viewBox="${viewBox}">${content}</symbol></svg>`,
    'image/svg+xml',
  )
  if (source.querySelector('parsererror')) {
    throw new Error(`Could not parse frame SVG symbol ${id}.`)
  }

  const symbol = source.querySelector('symbol')
  if (!symbol) throw new Error(`Frame SVG symbol ${id} is missing.`)
  const dimensions = readViewBox(viewBox)
  const svg = document.createElementNS(svgNamespace, 'svg')
  svg.setAttribute('viewBox', viewBox)
  svg.setAttribute('width', String(dimensions.width))
  svg.setAttribute('height', String(dimensions.height))
  svg.setAttribute('color', '#000000')
  svg.style.position = 'fixed'
  svg.style.left = '-20000px'
  svg.style.top = '0'
  svg.style.visibility = 'hidden'
  svg.style.pointerEvents = 'none'
  for (const child of Array.from(symbol.childNodes)) {
    svg.append(document.importNode(child, true))
  }
  document.body.append(svg)

  const elements = Array.from(svg.querySelectorAll('*'))
  const elementTones = new Map<Element, FrameTone>()
  for (const element of elements) {
    const tone = applyInlinePresentation(element)
    if (tone) elementTones.set(element, tone)
  }
  const symbolTone = classTone(symbol.getAttribute('class'))

  const rectElements = Array.from(svg.querySelectorAll('rect'))
  const grayRects = rectElements.filter((rect) => {
    const fill = (rect.getAttribute('fill') ?? '').replace(/\s/g, '').toLowerCase()
    return fill === '#e5e7ef' || fill === 'rgb(229,231,239)'
  })
  const grayRectBoxes = grayRects
    .map((rect) => ({ rect, box: getRootBox(svg, rect) }))
    .filter((entry): entry is { rect: SVGRectElement; box: SvgBox } => entry.box !== undefined)
    .sort((left, right) => right.box.width * right.box.height - left.box.width * left.box.height)

  const safeAreaEntry = grayRectBoxes[0] ?? findSquareSafeArea(svg, rectElements, dimensions)
  if (!safeAreaEntry) {
    svg.remove()
    throw new Error(`Frame SVG symbol ${id} has no identifiable QR safe area.`)
  }
  const safeArea = safeAreaEntry.box
  const qrBox = (safeAreaEntry.rect as SVGGraphicsElement).getBBox()
  const qrTransform = getRelativeTransform(svg, safeAreaEntry.rect)
  const qrRadius = Number(safeAreaEntry.rect.getAttribute('rx') ?? safeAreaEntry.rect.getAttribute('ry') ?? 0)
  const silhouetteEntry = findSilhouette(svg, safeArea, dimensions)
  if (!silhouetteEntry) {
    svg.remove()
    throw new Error(`Frame SVG symbol ${id} has no identifiable outer silhouette.`)
  }
  const textBoxes = Array.from(svg.querySelectorAll('text'))
    .map((element) => ({ element, box: getRootBox(svg, element) }))
    .filter((entry): entry is { element: SVGTextElement; box: SvgBox } => entry.box !== undefined)
    .filter(({ box }) => box.width > 0 && box.height > 0 && !overlaps(box, safeArea))
  const safeBottom = safeArea.y + safeArea.height
  const ctaLabelBox =
    textBoxes
      .filter(({ box }) => box.y >= safeBottom)
      .sort((left, right) => right.box.y - left.box.y)[0]?.box ??
    textBoxes
      .filter(({ box }) => box.y + box.height <= safeArea.y)
      .sort((left, right) => right.box.y - left.box.y)[0]?.box
  const silhouetteWasWhite = isWhite(silhouetteEntry.element.getAttribute('fill'))
  const silhouetteIsWhiteFullCanvas =
    silhouetteEntry.element.localName === 'rect' &&
    silhouetteWasWhite &&
    silhouetteEntry.box.width >= dimensions.width * 0.94 &&
    silhouetteEntry.box.height >= dimensions.height * 0.94

  for (const element of elements) {
    const box = getRootBox(svg, element)
    if (box && isInside(box, safeArea)) continue
    const isShape = ['path', 'rect', 'circle', 'ellipse', 'polygon', 'polyline', 'line'].includes(element.localName)
    const fill = element.getAttribute('fill')
    const stroke = element.getAttribute('stroke')
    const explicitTone = inheritedTone(element, elementTones) ?? symbolTone
    const tone = inferredTone(box ?? silhouetteEntry.box, dimensions, safeArea, explicitTone)
    if (stroke && stroke !== 'none' && !stroke.startsWith('url(')) {
      element.setAttribute('stroke', toneTokens[explicitTone ?? authoredTone(stroke) ?? tone])
    }
    if (!isShape || fill === 'none' || fill?.startsWith('url(')) continue
    if (isWhite(fill) && !explicitTone) continue
    const fillTone = element === silhouetteEntry.element && !explicitTone
      ? 'primary'
      : explicitTone ?? (fill ? authoredTone(fill) : undefined) ?? tone
    const isLargePrimaryLayer =
      fillTone === 'primary' &&
      box !== undefined &&
      box.width * box.height >= dimensions.width * dimensions.height * 0.12
    if (isLargePrimaryLayer) {
      element.setAttribute('fill', 'url(#__FRAME_BODY_GRADIENT__)')
    } else {
      element.setAttribute('fill', toneTokens[fillTone])
    }
  }

  for (const element of Array.from(svg.querySelectorAll('style, text, title, desc, metadata, script, foreignObject, iframe, animate, set'))) {
    element.remove()
  }
  for (const element of Array.from(svg.querySelectorAll('path, rect, circle, ellipse, polygon, polyline, line, use, image'))) {
    if (element === silhouetteEntry.element) continue
    const box = getRootBox(svg, element)
    if (element === safeAreaEntry.rect || (box && isInside(box, safeArea))) element.remove()
  }
  for (const element of Array.from(svg.querySelectorAll('g'))) {
    if (!element.querySelector('*')) element.remove()
  }

  const silhouette = silhouetteEntry.element.cloneNode(true) as SVGElement
  silhouette.removeAttribute('id')
  silhouette.removeAttribute('transform')
  silhouette.removeAttribute('clip-path')
  silhouette.removeAttribute('mask')
  silhouette.removeAttribute('filter')
  silhouette.removeAttribute('stroke')
  silhouette.removeAttribute('stroke-width')
  silhouette.removeAttribute('stroke-opacity')
  silhouette.setAttribute('fill', '#000000')
  const clipTransform = getRelativeTransform(svg, silhouetteEntry.element)
  if (clipTransform) silhouette.setAttribute('transform', clipTransform)

  if (silhouetteWasWhite) silhouetteEntry.element.setAttribute('fill', '__FRAME_BACKGROUND__')

  if (silhouetteIsWhiteFullCanvas) silhouetteEntry.element.remove()

  const artwork = Array.from(svg.childNodes)
    .map((node) => new XMLSerializer().serializeToString(node))
    .join('')
  const normalizedGeometry = Array.from(svg.querySelectorAll('path, rect, circle, ellipse, polygon, polyline, line'))
    .map((element) => {
      const geometryAttributes = Array.from(element.attributes)
        .filter(({ name }) => ['d', 'x', 'y', 'width', 'height', 'rx', 'ry', 'cx', 'cy', 'r', 'points', 'transform'].includes(name.toLowerCase()))
        .map(({ name, value }) => `${name.toLowerCase()}=${value.replace(/[\s,]+/g, ' ').trim()}`)
        .sort()
      return `${element.localName}:${geometryAttributes.join(';')}`
    })
    .sort()
  const clipMarkup = new XMLSerializer().serializeToString(silhouette)
  svg.remove()
  return {
    id,
    label: `Frame ${id.replace(/^f-/, '')}`,
    viewBox,
    box: dimensions,
    frameBounds: silhouetteEntry.box,
    ctaLabelBox,
    ctaOffset: getDefaultCtaOffset(dimensions, silhouetteEntry.box, safeArea, ctaLabelBox),
    safeArea,
    qrBox: { x: qrBox.x, y: qrBox.y, width: qrBox.width, height: qrBox.height },
    qrRadius,
    qrTransform,
    clipMarkup,
    artwork,
    signature: `${normalizeMarkup(viewBox)}|${safeArea.x},${safeArea.y},${safeArea.width},${safeArea.height}|${normalizedGeometry.join('|')}`,
  } satisfies FrameTemplate
}

const isWhite = (fill: string | null) => {
  const value = (fill ?? '').replace(/\s/g, '').toLowerCase()
  return value === '#fff' || value === '#ffffff' || value === 'white' || value === 'rgb(255,255,255)'
}

const getRelativeTransform = (root: SVGSVGElement, element: Element) => {
  const rootMatrix = root.getScreenCTM()
  const elementMatrix = (element as SVGGraphicsElement).getScreenCTM()
  if (!rootMatrix || !elementMatrix) return ''
  const matrix = rootMatrix.inverse().multiply(elementMatrix)
  return `matrix(${matrix.a} ${matrix.b} ${matrix.c} ${matrix.d} ${matrix.e} ${matrix.f})`
}

const getRootBox = (root: SVGSVGElement, element: Element): SvgBox | undefined => {
  if (!('getBBox' in element)) return undefined
  const box = (element as SVGGraphicsElement).getBBox()
  const rootMatrix = root.getScreenCTM()
  const elementMatrix = (element as SVGGraphicsElement).getScreenCTM()
  if (!rootMatrix || !elementMatrix) return { x: box.x, y: box.y, width: box.width, height: box.height }
  const matrix = rootMatrix.inverse().multiply(elementMatrix)
  const points = [
    [box.x, box.y],
    [box.x + box.width, box.y],
    [box.x, box.y + box.height],
    [box.x + box.width, box.y + box.height],
  ].map(([x, y]) => ({
    x: matrix.a * x + matrix.c * y + matrix.e,
    y: matrix.b * x + matrix.d * y + matrix.f,
  }))
  const xs = points.map((point) => point.x)
  const ys = points.map((point) => point.y)
  return {
    x: Math.min(...xs),
    y: Math.min(...ys),
    width: Math.max(...xs) - Math.min(...xs),
    height: Math.max(...ys) - Math.min(...ys),
  }
}

const isInside = (box: SvgBox, bounds: SvgBox) => {
  const padding = Math.max(bounds.width, bounds.height) * 0.015
  return box.x >= bounds.x - padding &&
    box.y >= bounds.y - padding &&
    box.x + box.width <= bounds.x + bounds.width + padding &&
    box.y + box.height <= bounds.y + bounds.height + padding
}

const overlaps = (box: SvgBox, bounds: SvgBox) =>
  box.x < bounds.x + bounds.width &&
  box.x + box.width > bounds.x &&
  box.y < bounds.y + bounds.height &&
  box.y + box.height > bounds.y

const getDefaultCtaOffset = (
  viewBox: SvgBox,
  frameBounds: SvgBox,
  safeArea: SvgBox,
  labelBox?: SvgBox,
): CtaOffset => {
  const frameTop = Math.max(viewBox.y, frameBounds.y)
  const frameBottom = Math.min(viewBox.y + viewBox.height, frameBounds.y + frameBounds.height)
  const safeBottom = safeArea.y + safeArea.height
  const labelIsAboveQr = labelBox
    ? labelBox.y + labelBox.height / 2 < safeArea.y + safeArea.height / 2
    : frameBottom - safeBottom <= frameBounds.height * 0.035
  const textZoneStart = labelIsAboveQr ? frameTop : safeBottom
  const textZoneEnd = labelIsAboveQr ? safeArea.y : frameBottom
  const availableTextHeight = Math.max(0, textZoneEnd - textZoneStart - frameBounds.height * 0.035)
  const maxTextHeight = frameBounds.height * 0.16
  const preferredTextHeight = labelBox
    ? Math.max(labelBox.height * 2, frameBounds.height * 0.09)
    : maxTextHeight
  const textZoneHeight = Math.min(maxTextHeight, preferredTextHeight, availableTextHeight)
  const fallbackTextY = labelIsAboveQr ? textZoneStart : textZoneEnd - textZoneHeight
  const textZoneY = labelBox && textZoneHeight > 0
    ? Math.max(
        textZoneStart,
        Math.min(labelBox.y + labelBox.height / 2 - textZoneHeight / 2, textZoneEnd - textZoneHeight),
      )
    : fallbackTextY
  const centerX = frameBounds.x + frameBounds.width / 2
  const centerY = textZoneY + textZoneHeight / 2
  return {
    x: Math.max(0, Math.min(1, (centerX - viewBox.x) / viewBox.width)),
    y: Math.max(0, Math.min(1, (centerY - viewBox.y) / viewBox.height)),
  }
}

const findSquareSafeArea = (
  root: SVGSVGElement,
  rectangles: SVGRectElement[],
  viewBox: SvgBox,
) => {
  const area = viewBox.width * viewBox.height
  const candidates = rectangles
    .map((rect) => ({ rect, box: getRootBox(root, rect) }))
    .filter((entry): entry is { rect: SVGRectElement; box: SvgBox } => Boolean(entry.box))
    .filter(({ box }) => {
      const ratio = box.width / box.height
      const size = box.width * box.height
      return ratio > 0.82 && ratio < 1.22 && size > area * 0.08 && size < area * 0.65
    })
    .sort((left, right) => {
      const centerX = viewBox.x + viewBox.width / 2
      const leftOffset = Math.abs(left.box.x + left.box.width / 2 - centerX)
      const rightOffset = Math.abs(right.box.x + right.box.width / 2 - centerX)
      return leftOffset - rightOffset
    })
  return candidates[0]
}

const findSilhouette = (root: SVGSVGElement, safeArea: SvgBox, viewBox: SvgBox) => {
  const elements = Array.from(root.querySelectorAll('path, rect, circle, ellipse, polygon'))
    .filter((element): element is SVGGraphicsElement => 'getBBox' in element)
    .map((element) => ({ element, box: getRootBox(root, element) }))
    .filter((entry): entry is { element: SVGGraphicsElement; box: SvgBox } => Boolean(entry.box))
    .filter(({ box }) => !isInside(box, safeArea))
    .sort((left, right) => right.box.width * right.box.height - left.box.width * left.box.height)
  const frameShapes = elements.filter(({ element, box }) => {
    if (element.localName !== 'rect') return true
    const fullCanvas =
      box.x <= viewBox.x + viewBox.width * 0.01 &&
      box.y <= viewBox.y + viewBox.height * 0.01 &&
      box.width >= viewBox.width * 0.98 &&
      box.height >= viewBox.height * 0.98
    return !fullCanvas || Number(element.getAttribute('rx') ?? element.getAttribute('ry') ?? 0) > 0
  })
  return frameShapes[0] ?? elements[0]
}

const normalizeMarkup = (markup: string) =>
  markup
    .replace(/\s+/g, ' ')
    .replace(/\s*([=<>/])\s*/g, '$1')
    .replace(/currentColor/gi, 'currentColor')
    .trim()

const sourceSymbols = [...parseSymbols(firstSprite), ...parseSymbols(secondSprite)]
  .filter(({ id }) => id !== 'f-20')
const templateMap = new Map<string, FrameTemplate>()
const signatures = new Set<string>()

for (const symbol of sourceSymbols) {
  const template = parseSvgTemplate(symbol.id, symbol.viewBox, symbol.content)
  if (signatures.has(template.signature)) continue
  signatures.add(template.signature)
  templateMap.set(template.id, template)
}

export const framePresets = Array.from(templateMap.values()).map(({ id, label }) => ({
  id,
  label,
  hideLabel: true,
}))

export const getFrameCtaOffset = (frame: FrameStyle): CtaOffset => {
  if (simpleFrameIds.has(frame)) return simpleFrameCtaOffset
  const template = templateMap.get(frame)
  if (!template) throw new Error(`Unknown QR frame style: ${frame}`)
  return template.ctaOffset
}

export const getFrameExportSize = (frame: FrameStyle, label = '') => {
  if ((frame === 'none' || frame === 'custom-box') && !label.trim()) {
    return { width: customSquareFrameBox.width, height: customSquareFrameBox.height }
  }
  if (simpleFrameIds.has(frame)) return { width: simpleFrameBox.width, height: simpleFrameBox.height }
  const template = templateMap.get(frame)
  if (!template) throw new Error(`Unknown QR frame style: ${frame}`)
  return { width: template.box.width, height: template.box.height }
}

const escapeXml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;')

interface Rgb {
  red: number
  green: number
  blue: number
}

const parseHexColor = (color: string): Rgb => {
  const match = color.trim().match(/^#([\da-f]{3}|[\da-f]{6})$/i)
  if (!match) throw new Error(`Invalid frame color: ${color}`)
  const hex = match[1].length === 3 ? [...match[1]].map((digit) => `${digit}${digit}`).join('') : match[1]
  return {
    red: Number.parseInt(hex.slice(0, 2), 16),
    green: Number.parseInt(hex.slice(2, 4), 16),
    blue: Number.parseInt(hex.slice(4, 6), 16),
  }
}

const rgbToHex = ({ red, green, blue }: Rgb) =>
  `#${[red, green, blue].map((value) => Math.round(value).toString(16).padStart(2, '0')).join('')}`

const mixColors = (first: string, second: string, ratio: number) => {
  const colorA = parseHexColor(first)
  const colorB = parseHexColor(second)
  return rgbToHex({
    red: colorA.red + (colorB.red - colorA.red) * ratio,
    green: colorA.green + (colorB.green - colorA.green) * ratio,
    blue: colorA.blue + (colorB.blue - colorA.blue) * ratio,
  })
}

const prepareQrArtwork = (source: string) => {
  const document = new DOMParser().parseFromString(source, 'image/svg+xml')
  if (document.querySelector('parsererror') || document.documentElement.localName !== 'svg') {
    throw new Error('Could not prepare the QR artwork.')
  }
  const root = document.documentElement
  const viewBox = root.getAttribute('viewBox')
  if (!viewBox) throw new Error('QR artwork is missing its viewBox.')
  const dimensions = readViewBox(viewBox)
  const backgroundRect = Array.from(root.children).find((element) => {
    if (element.localName !== 'rect') return false
    const x = Number(element.getAttribute('x') ?? 0)
    const y = Number(element.getAttribute('y') ?? 0)
    const width = Number(element.getAttribute('width'))
    const height = Number(element.getAttribute('height'))
    return x === 0 && y === 0 && width === dimensions.width && height === dimensions.height
  })
  if (backgroundRect) {
    const background = backgroundRect.getAttribute('fill')
    backgroundRect.remove()
    if (background) {
      for (const element of Array.from(root.querySelectorAll('[fill]'))) {
        if (element.getAttribute('fill') === background) element.setAttribute('fill', '#FFFFFF')
      }
    }
  }
  return {
    viewBox,
    content: Array.from(root.childNodes).map((node) => new XMLSerializer().serializeToString(node)).join(''),
  }
}

const createSampleQrSvg = () => {
  const qr = qrcodeGenerator(0, 'M')
  qr.addData('https://qrmaster.website')
  qr.make()
  const size = qr.getModuleCount()
  const modules: string[] = []
  for (let row = 0; row < size; row += 1) {
    for (let column = 0; column < size; column += 1) {
      if (qr.isDark(row, column)) modules.push(`<rect x="${column + 4}" y="${row + 4}" width="1" height="1" fill="#222222"/>`)
    }
  }
  return `<svg xmlns="${svgNamespace}" width="260" height="260" viewBox="0 0 ${size + 8} ${size + 8}"><rect width="${size + 8}" height="${size + 8}" fill="#ffffff"/>${modules.join('')}</svg>`
}

const sampleQrSvg = createSampleQrSvg()

export const createFramedQrSvg = (
  source: string,
  frame: FrameStyle,
  label: string,
  colors: FrameColors,
  renderOptions: CtaRenderOptions = {},
) => {
  const template = templateMap.get(frame)
  if (!template && !simpleFrameIds.has(frame)) throw new Error(`Unknown QR frame style: ${frame}`)
  const borderWidth = Math.max(0, Math.min(32, renderOptions.borderWidth ?? 4))
  const borderRadius = Math.max(0, Math.min(64, renderOptions.borderRadius ?? 24))
  const hasCta = Boolean(label.trim())
  const frameBox = template?.box ?? (
    (frame === 'none' || frame === 'custom-box') && !hasCta
      ? customSquareFrameBox
      : simpleFrameBox
  )
  const effectiveBorderWidth = frame === 'none' ? 0 : borderWidth
  const customQrInset = customBorderInset + effectiveBorderWidth + customQrClearance
  const customQrBox = frame === 'none' || frame === 'custom-box'
    ? {
        x: customQrInset,
        y: customQrInset,
        width: frameBox.width - customQrInset * 2,
        height: frameBox.width - customQrInset * 2,
      }
    : undefined
  const qrBox = template?.qrBox ?? customQrBox ?? (hasCta ? simpleQrBox : centeredSimpleQrBox)
  const qrRadius = template?.qrRadius ?? 0
  const qrTransform = template?.qrTransform ?? ''
  const palette = {
    primary: colors.frame.toUpperCase(),
    highlight: mixColors(colors.frame, '#FFFFFF', 0.42),
    depth: mixColors(colors.frame, '#160F1C', 0.46),
    border: mixColors(colors.frame, '#160F1C', 0.72),
  }
  const qrArtwork = prepareQrArtwork(source)
  const clipId = template ? `frame-clip-${template.id.replace(/[^a-zA-Z0-9_-]/g, '-')}` : ''
  const gradientId = template ? `frame-body-${template.id.replace(/[^a-zA-Z0-9_-]/g, '-')}` : ''
  const clip = template
    ? `<clipPath id="${clipId}" clipPathUnits="userSpaceOnUse">${template.clipMarkup}</clipPath>`
    : ''
  const bodyGradient = template
    ? `<linearGradient id="${gradientId}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${palette.highlight}"/><stop offset="28%" stop-color="${palette.primary}"/><stop offset="72%" stop-color="${palette.primary}"/><stop offset="100%" stop-color="${palette.depth}"/></linearGradient>`
    : ''
  const artwork = (template?.artwork ?? '')
    .replace(/__FRAME_BACKGROUND__/g, escapeXml(colors.background))
    .replace(/__FRAME_PRIMARY__/g, palette.primary)
    .replace(/__FRAME_HIGHLIGHT__/g, palette.highlight)
    .replace(/__FRAME_DEPTH__/g, palette.depth)
    .replace(/url\(#__FRAME_BODY_GRADIENT__\)/g, `url(#${gradientId})`)
  const ctaMaskFill = colors.background.toLowerCase() === 'transparent'
    ? '#ffffff'
    : escapeXml(colors.background)
  const outlinedCtaMask = (outlinedFrameCtaMasks.get(frame) ?? [])
    .map(({ x, y, width, height }) => `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${ctaMaskFill}"/>`)
    .join('')
  const background = template
    ? `<rect x="${frameBox.x}" y="${frameBox.y}" width="${frameBox.width}" height="${frameBox.height}" fill="${escapeXml(colors.background)}" clip-path="url(#${clipId})"/>`
    : colors.background.toLowerCase() === 'transparent'
      ? ''
      : `<rect x="${frameBox.x}" y="${frameBox.y}" width="${frameBox.width}" height="${frameBox.height}" fill="${escapeXml(colors.background)}"/>`
  const customBorder = frame === 'custom-box' && borderWidth > 0
    ? `<rect x="${customBorderInset + borderWidth / 2}" y="${customBorderInset + borderWidth / 2}" width="${frameBox.width - customBorderInset * 2 - borderWidth}" height="${frameBox.height - customBorderInset * 2 - borderWidth}" rx="${Math.min(borderRadius, (Math.min(frameBox.width, frameBox.height) - customBorderInset * 2 - borderWidth) / 2)}" fill="none" stroke="${escapeXml(colors.frame)}" stroke-width="${borderWidth}"/>`
    : ''
  const ctaOffset = renderOptions.ctaOffset ?? template?.ctaOffset ?? simpleFrameCtaOffset
  const textLines = label.split(/\r?\n/)
  const fontFamily = "'Noto Sans Myanmar','Myanmar Text',Arial,sans-serif"
  const lineHeight = 1.3
  const measureContext = document.createElement('canvas').getContext('2d')
  const ctaBold = renderOptions.ctaBold ?? true
  const ctaItalic = renderOptions.ctaItalic ?? false
  const ctaUnderline = renderOptions.ctaUnderline ?? false
  const requestedFontSize = Math.max(12, Math.min(100, renderOptions.ctaFontSize ?? 32))
  let fontSize = requestedFontSize
  if (measureContext) {
    measureContext.font = `${ctaItalic ? 'italic ' : ''}${ctaBold ? '700' : '400'} ${fontSize}px ${fontFamily}`
    const widestLine = Math.max(...textLines.map((line) => measureContext.measureText(line).width), 0)
    if (widestLine > 0) fontSize *= Math.min(1, frameBox.width * 0.84 / widestLine)
  }
  fontSize = Math.max(fontSize, 0.1)
  const widestLine = measureContext
    ? Math.max(...textLines.map((line) => measureContext.measureText(line).width), 0) * (fontSize / requestedFontSize)
    : 0
  const textHeight = fontSize * (2 + (textLines.length - 1) * lineHeight)
  const requestedX = frameBox.x + ctaOffset.x * frameBox.width
  const requestedY = frameBox.y + ctaOffset.y * frameBox.height
  const textX = Math.max(
    frameBox.x + widestLine / 2,
    Math.min(requestedX, frameBox.x + frameBox.width - widestLine / 2),
  )
  const textY = Math.max(
    frameBox.y + textHeight / 2,
    Math.min(requestedY, frameBox.y + frameBox.height - textHeight / 2),
  )
  const cta = label
    ? `<text id="frame-cta-text" pointer-events="${renderOptions.interactive ? 'all' : 'none'}"${renderOptions.interactive ? ' style="cursor:grab;touch-action:none"' : ''} text-anchor="middle" dominant-baseline="middle" font-family="${fontFamily}" font-size="${fontSize}" font-weight="${ctaBold ? '700' : '400'}" font-style="${ctaItalic ? 'italic' : 'normal'}" text-decoration="${ctaUnderline ? 'underline' : 'none'}" fill="${escapeXml(colors.text)}">${textLines.map((line, index) => `<tspan x="${textX}" y="${textY + (index - (textLines.length - 1) / 2) * fontSize * lineHeight}">${escapeXml(line)}</tspan>`).join('')}</text>`
    : ''
  const cardStrokeWidth = template
    ? Math.max(1.5, Math.min(qrBox.width, qrBox.height) * 0.012)
    : 0
  const qrCard = template
    ? `<rect x="${qrBox.x}" y="${qrBox.y}" width="${qrBox.width}" height="${qrBox.height}" rx="${qrRadius}" fill="#FFFFFF" stroke="${palette.border}" stroke-width="${cardStrokeWidth}"${qrTransform ? ` transform="${qrTransform}"` : ''}/>`
    : ''
  const qrInset = template ? cardStrokeWidth * 1.35 : 0
  const qr = `<svg x="${qrBox.x + qrInset}" y="${qrBox.y + qrInset}" width="${qrBox.width - qrInset * 2}" height="${qrBox.height - qrInset * 2}" viewBox="${escapeXml(qrArtwork.viewBox)}"${qrTransform ? ` transform="${qrTransform}"` : ''}>${qrArtwork.content}</svg>`

  return `<svg xmlns="${svgNamespace}" width="${frameBox.width}" height="${frameBox.height}" viewBox="${template?.viewBox ?? `0 0 ${frameBox.width} ${frameBox.height}`}" color="${palette.primary}"><defs>${clip}${bodyGradient}</defs>${background}${artwork}${outlinedCtaMask}${customBorder}${qrCard}${qr}${cta}</svg>`
}

export const createFramePreviewUrl = (
  frame: FrameStyle,
  label: string,
  colors: FrameColors,
  renderOptions: CtaRenderOptions = {},
) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(createFramedQrSvg(sampleQrSvg, frame, label, colors, renderOptions))}`
