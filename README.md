# SmartTerminal Web

A browser front end for a self-service kiosk terminal, with an in-browser document scanner that crops, straightens and cleans up camera captures and exports them as a multi-page PDF.

SmartTerminal Web talks to the kiosk's peripherals (cameras, ID card and passport readers, fingerprint scanner, signature pad) through a small local hardware bridge over WebSocket, and does all image processing client side with OpenCV.js. It is the web successor to the [SmartTerminal](https://github.com/ryanputraa/SmartTerminal) desktop prototype.

## Features

### Document scanner (`/scanner`)

Turns a photo from the terminal's high-speed document camera, or any uploaded image, into a clean scan:

- **Auto crop and perspective correction:** finds the page outline with thresholding, morphology and contour approximation, then warps it flat with a four-point perspective transform and trims the leftover border.
- **Auto rotation:** compares horizontal and vertical Sobel gradient energy to pick the upright orientation.
- **Shadow correction:** divides the brightness channel by a heavily blurred estimate of the background lighting, which evens out shadows and hotspots.
- **Color correction:** a custom tone curve, applied through a lookup table, that brightens paper without washing out ink.
- **Grayscale mode** for text-only documents.
- **Multi-page sessions:** capture or upload page after page, reorder or delete pages, then download the whole set as one PDF (or the latest page as a JPEG).

Each processing step can be switched on or off with a checkbox, and pages are processed in idle time so the UI stays responsive.

### Camera (`/camera`)

Live preview from the terminal's front camera, with face detection and photo capture handled by the hardware bridge.

### Device bridge hook

`hooks/use-hardware-ws.tsx` is a React hook that keeps one WebSocket open to the bridge and sends device commands. Incoming frames are turned into screen state by `lib/hardware-messages.ts`, which has no React in it and is covered by tests. Supported devices:

| Device | Commands |
| --- | --- |
| `camera` | `open`, `faceDetection`, `takePhoto`, `close` |
| `highCamera` | `open`, `takePhoto`, `close` |
| `idCard` | `startRead`, `stopRead` |
| `passport` | `startRead`, `stopRead` (photo, color, IR and UV page images) |
| `finger` | `startScan`, `stopScan` |
| `sign` | `startSign`, `stopSign` |

Commands go out as JSON:

```json
{ "deviceType": "highCamera", "deviceMethods": "takePhoto", "uuid": "48213" }
```

and the bridge answers with `{ "func": "<device>-<method>...", "data": { ... } }`, where images arrive as base64 JPEG.

## Stack

- [Next.js 15](https://nextjs.org/) (App Router) with React 19 and TypeScript
- [Tailwind CSS 4](https://tailwindcss.com/) and [shadcn/ui](https://ui.shadcn.com/) components on Radix UI
- [OpenCV.js](https://docs.opencv.org/4.x/opencv.js) for image processing, loaded at runtime
- [jsPDF](https://github.com/parallax/jsPDF) for PDF export

## Running locally

Requires Node.js 18 or newer.

```bash
npm install --legacy-peer-deps
npm run dev
```

`--legacy-peer-deps` is needed because one UI dependency (`vaul`) still lists React 18 as a peer.

Then open <http://localhost:3000>.

The device pages expect the hardware bridge to be listening on `ws://127.0.0.1:8909`. Without it, the pages show as disconnected, but the scanner still works on uploaded photos, so you can try the whole processing pipeline on any picture of a document.

For a production build:

```bash
npm run build
npm start
```

## Checks

```bash
npm run typecheck   # TypeScript
npm test            # tests for the hardware message handling
```

GitHub Actions runs both, plus the production build, on every push and pull request.

## Project layout

```
app/
  page.tsx            Home screen
  camera/page.tsx     Camera preview and face detection
  scanner/page.tsx    Document scanner and image pipeline
components/
  aires/              Header and device panels
  ui/                 shadcn/ui components
hooks/
  use-hardware-ws.tsx WebSocket hook for the hardware bridge
lib/
  hardware-messages.ts  Turns bridge messages into screen state
tests/                Node test runner tests
```

## Status

Working prototype, developed in late 2025. The scanner pipeline is the most complete part; the ID card, passport, fingerprint and signature flows are wired up in the hook and panels but not yet exposed as their own pages.
