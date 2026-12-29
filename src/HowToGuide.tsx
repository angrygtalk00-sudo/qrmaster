import { useEffect, useState, type MouseEvent as ReactMouseEvent } from 'react'
import { ArrowRight, Check, Download, Image, LockKeyhole, QrCode, ShieldCheck } from 'lucide-react'
import { AdSlot } from './AdSlot'
import { adsEnabled } from './config/adSlots'
import './HowToGuide.css'

const guideUrl = 'https://qrmaster.website/how-to-use'
const guideImageUrl = 'https://qrmaster.website/guides/ss-content.png'
const publisher = {
  '@type': 'Organization',
  '@id': 'https://qrmaster.website/#organization',
  name: 'qrmaster',
  url: 'https://qrmaster.website/',
}
const guideDescription =
  'Make a free custom QR code with a logo, vCard, or Wi-Fi. Export PNG, SVG, or WebP with UTF-8 and Myanmar Unicode support—no sign-up, client-side privacy.'

const howToSchema = {
  '@context': 'https://schema.org',
  '@type': 'HowTo',
  name: 'How to create a free custom QR code',
  description: guideDescription,
  totalTime: 'PT2M',
  '@id': `${guideUrl}#how-to`,
  url: guideUrl,
  publisher,
  tool: ['qrmaster free QR code generator', 'A web browser'],
  step: [
    {
      '@type': 'HowToStep',
      name: 'Choose the QR content type',
      text: 'Select Website, Text, Wi-Fi, vCard, Email, Call, SMS, or Event, then enter the requested information.',
    },
    {
      '@type': 'HowToStep',
      name: 'Customize the QR code',
      text: 'Choose a frame, shape, colors, logo, and error-correction level. Check the preview as you make changes.',
    },
    {
      '@type': 'HowToStep',
      name: 'Verify and download',
      text: 'Compare the preview with the Decoded text check, then download the QR code as PNG, SVG, or WebP.',
    },
  ],
}

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  '@id': `${guideUrl}#faq`,
  url: guideUrl,
  publisher,
  mainEntity: [
    {
      '@type': 'Question',
      name: 'Is qrmaster free, and do I need to sign up?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'qrmaster is free to use, needs no account, and adds no watermark to your QR code.',
      },
    },
    {
      '@type': 'Question',
      name: 'Does my QR code data get uploaded?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'QR generation and preview checks run in your browser. Your content and logo stay on your device and are not sent to a qrmaster server.',
      },
    },
    {
      '@type': 'Question',
      name: 'Can I make QR codes with Myanmar Unicode?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes. Text and contact details are encoded as UTF-8, including Myanmar Unicode. Test the result with the Decoded text check and a phone camera.',
      },
    },
    {
      '@type': 'Question',
      name: 'Can I add a logo and download a vector QR code?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes. Upload a PNG, JPG, or SVG logo or choose a preset, then export as PNG, SVG, or WebP.',
      },
    },
    {
      '@type': 'Question',
      name: 'How do I scan a vCard QR code on Android or iPhone?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Open the phone camera, point it at the QR code, tap the contact prompt, review the details, and choose the option to save the contact. Use a current camera app and shorten optional fields if scanning is difficult.',
      },
    },
  ],
}

const screenshots = [
  {
    title: 'SS 1 · Choose content',
    file: 'ss-content.png',
    alt: 'QR code content modes and the content form',
    caption: 'Select a content mode and enter the information for your QR code.',
  },
  {
    title: 'SS 2 · Frames and CTA',
    file: 'ss-frame-cta.png',
    alt: 'Frame gallery with CTA text and formatting controls',
    caption: 'Choose None, Custom, or a frame preset, then style and position CTA text.',
  },
  {
    title: 'SS 3 · Add a logo',
    file: 'ss-logo.png',
    alt: 'Logo upload area and visual logo preset grid',
    caption: 'Upload a logo or choose a preset; the preview adds a subtle quiet zone.',
  },
  {
    title: 'SS 4 · vCard contacts',
    file: 'ss-vcard.png',
    alt: 'vCard fields for a QR contact card',
    caption: 'Enter a name and contact details, then scan and save the contact on a phone.',
  },
  {
    title: 'SS 5 · Verify and export',
    file: 'ss-export.png',
    alt: 'QR preview, decoded text check, and PNG SVG WebP download buttons',
    caption: 'Check the decoded payload and choose PNG, SVG, or WebP.',
  },
]

function ScreenshotCard({ title, file, alt, caption }: (typeof screenshots)[number]) {
  const [imageState, setImageState] = useState<'loading' | 'loaded' | 'missing'>('loading')

  return (
    <figure className="guide-shot-card">
      <div className="guide-shot-frame">
        {imageState === 'missing' && (
          <div className="guide-shot-placeholder" aria-hidden="true">
            <Image size={24} />
            <span>Screenshot preview unavailable</span>
          </div>
        )}
        {imageState !== 'missing' && (
          <img
            className="guide-shot-image"
            src={`${import.meta.env.BASE_URL}guides/${file}`}
            alt={alt}
            loading="eager"
            onLoad={() => setImageState('loaded')}
            onError={() => setImageState('missing')}
          />
        )}
      </div>
      <figcaption>
        <strong>{title}</strong>
        <span>{caption}</span>
      </figcaption>
    </figure>
  )
}

function updateGuideMetadata() {
  const previousTitle = document.title
  document.title = 'How to Use a Free QR Code Generator | qrmaster'

  const tags = [
    { selector: 'meta[name="description"]', attribute: 'name', key: 'description', content: guideDescription },
    { selector: 'meta[property="og:title"]', attribute: 'property', key: 'og:title', content: document.title },
    { selector: 'meta[property="og:description"]', attribute: 'property', key: 'og:description', content: guideDescription },
    { selector: 'meta[property="og:type"]', attribute: 'property', key: 'og:type', content: 'article' },
    { selector: 'meta[property="og:url"]', attribute: 'property', key: 'og:url', content: guideUrl },
    { selector: 'meta[property="og:site_name"]', attribute: 'property', key: 'og:site_name', content: 'qrmaster' },
    { selector: 'meta[property="og:image"]', attribute: 'property', key: 'og:image', content: guideImageUrl },
    { selector: 'meta[name="twitter:card"]', attribute: 'name', key: 'twitter:card', content: 'summary_large_image' },
    { selector: 'meta[name="twitter:title"]', attribute: 'name', key: 'twitter:title', content: document.title },
    { selector: 'meta[name="twitter:description"]', attribute: 'name', key: 'twitter:description', content: guideDescription },
    { selector: 'meta[name="twitter:image"]', attribute: 'name', key: 'twitter:image', content: guideImageUrl },
    { selector: 'meta[name="twitter:url"]', attribute: 'name', key: 'twitter:url', content: guideUrl },
  ]
  const previousTags = tags.map(({ selector, attribute, key, content }) => {
    let element = document.head.querySelector<HTMLMetaElement>(selector)
    const created = !element
    if (!element) {
      element = document.createElement('meta')
      element.setAttribute(attribute, key)
      document.head.append(element)
    }
    const previousContent = element.getAttribute('content')
    element.setAttribute('content', content)
    return { element, created, previousContent }
  })
  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  const createdCanonical = !canonical
  if (!canonical) {
    canonical = document.createElement('link')
    canonical.rel = 'canonical'
    document.head.append(canonical)
  }
  const previousCanonical = canonical.href
  canonical.href = guideUrl

  return () => {
    document.title = previousTitle
    previousTags.forEach(({ element, created, previousContent }) => {
      if (created) {
        element.remove()
      } else if (previousContent === null) {
        element.removeAttribute('content')
      } else {
        element.setAttribute('content', previousContent)
      }
    })
    if (createdCanonical) canonical?.remove()
    else if (canonical) canonical.href = previousCanonical
  }
}

function GuidePage({ onNavigateToGenerator }: { onNavigateToGenerator: (event: ReactMouseEvent<HTMLAnchorElement>) => void }) {
  useEffect(() => updateGuideMetadata(), [])

  return (
    <main id="how-to-use" className="guide-page" aria-labelledby="guide-title">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema).replace(/</g, '\\u003c') }}
      />

      <div className="guide-hero">
        <div className={adsEnabled ? 'ad-hero-layout' : 'ad-hero-layout ad-hero-layout-no-ads'}>
          <div className="ad-hero-content">
            <span className="guide-eyebrow"><QrCode size={16} /> qrmaster guide · English</span>
            <h1 id="guide-title">How to Use the Free QR Code Generator</h1>
            <p className="guide-lede">
              Create a custom QR code for a website, message, Wi-Fi network, contact, or event. Add a frame or logo,
              verify the content, and download a crisp PNG, SVG, or WebP—without signing up.
            </p>
            <div className="guide-hero-actions">
              <a className="guide-primary-link" href="/#builder" onClick={onNavigateToGenerator}>
                Open the QR generator <ArrowRight size={16} />
              </a>
              <span><LockKeyhole size={14} /> No sign-up · Your data stays on your device</span>
            </div>
          </div>
          <AdSlot slotName="how-to-benefits" className="ad-hero-slot" />
        </div>
      </div>

      <section className="guide-section" aria-labelledby="guide-benefits-title">
        <div className="guide-section-heading">
          <span className="guide-kicker">BENEFITS</span>
          <h2 id="guide-benefits-title">Why use qrmaster?</h2>
          <p>A practical free QR maker with the tools to create, check, and export in one place.</p>
        </div>
        <div className="guide-benefit-grid">
          <article><Check size={18} /><h3>Free forever</h3><p>No sign-up, account, or watermark.</p></article>
          <article><ShieldCheck size={18} /><h3>Private by design</h3><p>QR creation, logo handling, and preview checks run in your browser.</p></article>
          <article><span className="guide-unicode-mark">UTF-8</span><h3>Myanmar Unicode support</h3><p>Encode Myanmar Unicode and other international text.</p></article>
          <article><Download size={18} /><h3>Three export formats</h3><p>Download high-resolution PNG, scalable SVG, or compact WebP.</p></article>
        </div>
        <div className="guide-privacy-callout" role="note">
          <ShieldCheck size={20} />
          <p><strong>Client-side privacy:</strong> your text, contact details, Wi-Fi password, and uploaded logo are processed on this device. They are not uploaded to a qrmaster server.</p>
        </div>
      </section>
      <section className="guide-section" aria-labelledby="guide-content-title">
        <div className="guide-section-heading">
          <span className="guide-kicker">STEP 1 · CONTENT</span>
          <h2 id="guide-content-title">Choose what your QR code should do</h2>
          <p>Select one of the eight content modes in the generator, then fill in its fields.</p>
        </div>
        <div className="guide-card-grid guide-mode-grid">
          <article className="guide-card"><h3>Website</h3><p>Enter a full URL or domain. A domain without a protocol is normalized to HTTPS. Use Paste or Clear to manage the field.</p></article>
          <article className="guide-card"><h3>Text</h3><p>Type a message, instructions, or Myanmar Unicode. The character and UTF-8 byte counts help you keep the payload concise; Copy, Trim, and Clear are available.</p></article>
          <article className="guide-card"><h3>Wi-Fi</h3><p>Enter the network name (SSID), choose WPA/WPA2, WPA3, WEP, or an open network, and add the password. Mark hidden networks when needed. Show and Copy controls help manage the password.</p><p>Scanning phones can offer to join the network. Avoid sharing a QR code for a private network publicly.</p></article>
          <article className="guide-card"><h3>vCard · phone contacts</h3><p>Add a name, phone, and email; expand business details for organization, title, website, address, and note. The contact is formatted as vCard 3.0.</p><p><strong>Android and iPhone:</strong> open the native Camera app, point it at the code, tap the contact prompt, review the details, then choose Save/Add Contact. If a scanner does not recognize it, try the native camera, update the camera app, and shorten optional fields.</p></article>
          <article className="guide-card"><h3>Email</h3><p>Enter the recipient address. Scanning opens a new email draft in the phone's mail app; check the Decoded text check to verify the exact mail link.</p></article>
          <article className="guide-card"><h3>Call</h3><p>Enter a phone number with 3–15 digits and an optional leading plus. Scanning offers to call that number.</p></article>
          <article className="guide-card"><h3>SMS</h3><p>Enter a phone number and, optionally, a prefilled message. Scanning opens the phone's messaging app with the recipient and message ready.</p></article>
          <article className="guide-card"><h3>Event</h3><p>Enter a title, start and end date/time, location, and optional details. Check the date order warning and verify the event payload before sharing.</p></article>
        </div>
      </section>

      <section className="guide-section" aria-labelledby="guide-design-title">
        <div className="guide-section-heading">
          <span className="guide-kicker">STEP 2 · DESIGN</span>
          <h2 id="guide-design-title">Customize the frame, shape, and logo</h2>
          <p>Design changes appear in the live preview. Keep strong contrast and leave the QR modules easy to scan.</p>
        </div>
        <div className="guide-card-grid guide-design-grid">
          <article className="guide-card">
            <h3>Frame gallery and CTA</h3>
            <p>Choose <strong>None</strong> for a clean QR, <strong>Custom</strong> for an adjustable box, or a visual frame preset. In Custom, adjust thickness, corner rounding, frame/text/background colors, and CTA font size from 12–100.</p>
            <p>Type a CTA to show it beneath the QR. Use B/I/U for bold, italic, and underline. Drag the CTA in the preview to reposition it; the preview and PNG/SVG/WebP exports keep the same styling.</p>
          </article>
          <article className="guide-card">
            <h3>Shape and color</h3>
            <p>In Shape, pick a dot pattern and finder-corner styles. Set foreground and background colors or enable a gradient. Use a dark foreground on a light background for reliable scanning.</p>
          </article>
          <article className="guide-card">
            <h3>Logo upload and presets</h3>
            <p>Upload a PNG, JPG, or SVG logo, or choose a visual preset. Presets f33–f60 include social icons. A thin white quiet-zone ring helps separate a preset from the QR modules; keep the logo centered and avoid covering too much of the code.</p>
          </article>
          <article className="guide-card">
            <h3>Error correction level</h3>
            <p>Choose L, M, Q, or H. Higher levels add recovery capacity—approximately 7%, 15%, 25%, and 30% respectively—but can make the QR denser. H is a useful starting point for a logo; test the finished code on a phone.</p>
          </article>
        </div>
      </section>

      <section className="guide-section" aria-labelledby="guide-export-title">
        <div className="guide-section-heading">
          <span className="guide-kicker">STEP 3 · VERIFY & DOWNLOAD</span>
          <h2 id="guide-export-title">Check the payload, then export</h2>
          <p>Compare the generated preview with its decoded UTF-8 payload before you print or share.</p>
        </div>
        <div className="guide-export-grid">
          <article className="guide-card">
            <h3>Decoded text check</h3>
            <p>The panel reports whether the browser can decode the QR preview and whether its payload matches the content. For Wi-Fi, the password can remain hidden. If a code is dense, shorten the content, reduce the logo, or increase error correction and scan it again.</p>
          </article>
          <article className="guide-card">
            <h3>Choose a download format</h3>
            <ul className="guide-format-list">
              <li><strong>PNG:</strong> a convenient raster image for sharing and everyday use.</li>
              <li><strong>SVG:</strong> a scalable vector for layouts and print workflows.</li>
              <li><strong>WebP:</strong> a compact image for web pages and smaller file sizes.</li>
            </ul>
            <p>Each format exports the QR payload and selected design, including the frame, CTA, and logo.</p>
          </article>
        </div>
      </section>

      <section className="guide-section" aria-labelledby="guide-screenshots-title">
        <div className="guide-section-heading">
          <span className="guide-kicker">VISUAL WALKTHROUGH</span>
          <h2 id="guide-screenshots-title">Screenshot (SS) guide</h2>
          <p>Step-by-step visual walkthrough of the QR generator workflow.</p>
        </div>
        <div className="guide-shot-grid">
          {screenshots.map((screenshot) => <ScreenshotCard key={screenshot.file} {...screenshot} />)}
        </div>
      </section>
      <AdSlot slotName="how-to-screenshots" className="in-page-ad-slot" />

      <section className="guide-section" aria-labelledby="guide-faq-title">
        <div className="guide-section-heading">
          <span className="guide-kicker">FAQ</span>
          <h2 id="guide-faq-title">Frequently asked questions</h2>
        </div>
        <div className="guide-faq-list">
          <details><summary>Is this QR code generator free, with no sign-up?</summary><p>Yes. qrmaster is free to use, does not require an account, and does not add a watermark.</p></details>
          <details><summary>Does my data leave my device?</summary><p>No. QR generation, logo handling, and preview decoding run locally in your browser. Your content is not uploaded to a server.</p></details>
          <details><summary>Can I encode Myanmar Unicode text?</summary><p>Yes. Text is encoded as UTF-8. Scan the preview and check the decoded text to confirm the exact characters before sharing.</p></details>
          <details><summary>Which file format should I download?</summary><p>Use PNG for general sharing, SVG when you need a scalable vector, and WebP for a smaller web image.</p></details>
          <details><summary>How do I save a vCard contact on Android or iPhone?</summary><p>Scan with the native camera, tap the contact prompt, review the fields, and choose Save or Add Contact. If it does not appear, try another current QR scanner and shorten optional details.</p></details>
        </div>
      </section>

      <section id="features" className="guide-feature-placeholder" aria-labelledby="guide-features-title">
        <span className="guide-kicker">COMING SOON</span>
        <h2 id="guide-features-title">Features</h2>
        <p>Ten focused QR-code articles are planned. This section is a placeholder; no article series is published yet.</p>
      </section>
    </main>
  )
}

export default GuidePage
