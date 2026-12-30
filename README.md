# qrmaster — Private QR Code Generator

A fully client-side QR code generator built with Vite, React, TypeScript, Tailwind CSS, and `qr-code-styling`. QR content and uploaded logos are kept in browser memory only; there is no login, backend, database, or server-side storage.

## Develop

```sh
npm install
npm run dev
```

## Build and preview

```sh
npm run build
npm run preview
```

The production site is the static `dist/` directory. Cloudflare Pages uses Node.js 22 (pinned in `.nvmrc`) and the output directory declared in `wrangler.toml`; configure its Git build command as `npm run build`. For Firebase Hosting, deploy the same `dist/` directory.

## Features

- Eight client-side content types: Website, Text, Wi-Fi, vCard, Email, Call, SMS, and Event
- vCards support optional company, role, website, address, and short-note fields with scan-size guidance
- Email QR codes contain only the trimmed To address and include a parsed preview with Copy email
- Call QR codes use `tel:` payloads with a trimmed, normalized phone number
- SMS QR codes use `sms:` payloads with an optional percent-encoded UTF-8 message
- Event QR codes contain readable event details with locally formatted start/end times and Unicode text
- UTF-8 byte-mode QR encoding with a local decoded-payload check for Unicode text
- Website URL normalization and safety warnings, text character/byte counters, and escaped Wi-Fi payloads with password privacy controls
- Live preview with color, gradient, module shape, independent corner border/center styles and colors, and a gallery of deduplicated SVG-asset frames with derived multi-tone shading, white QR cards, and customizable text/frame/background colors
- Thirteen module styles, including custom bar/diamond SVG rendering and experimental star, heart, plus, and sparkle shapes with scan-safety guidance
- Optional client-side logo and customizable frame text
- PNG, SVG, and WebP exports generated in the browser
- Responsive, reserved advertisement slots that never block downloads; live Adsterra units mount directly into their slot containers

Ad slots show labeled placeholders by default. To enable the configured Adsterra units, set `VITE_ENABLE_LIVE_ADS=true` in the production build environment; it defaults to `false` when unset. Cloudflare Pages can set this as a build environment variable without changing the Worker configuration. Each unit's GET CODE is kept in `src/config/adSlots.ts` and mounts directly into its reserved DOM slot. Banner scripts are serialized so each `atOptions` configuration is read before the next one is set; duplicate unit IDs are mounted only once per page, and injected scripts are removed when their slot unmounts. No auto-refresh is used.
