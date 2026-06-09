# Chronos Vision

AI-powered face recognition attendance system built with Vite + React, running fully offline.

## Features

- 📷 Register people with live webcam face capture (5 samples per person)
- 🔍 Automatic face recognition attendance marking
- 📊 Attendance records with Excel/CSV export
- 💾 All data stored locally via IndexedDB (Dexie)
- 📱 PWA + Capacitor ready for mobile

## Tech Stack

- **Frontend**: React 18, Vite 6, Tailwind CSS v4, Framer Motion
- **Face AI**: @vladmandic/face-api (SSD MobileNet v1)
- **Storage**: Dexie (IndexedDB)
- **Export**: SheetJS (xlsx)
- **Mobile**: Capacitor

## Setup

```bash
npm install
```

### Face API Models (required)

Download the face-api.js model weights and place them in `public/models/`:

```bash
# From the @vladmandic/face-api package
cp node_modules/@vladmandic/face-api/model/* public/models/
```

Required model files:
- `ssd_mobilenetv1_model-weights_manifest.json` + shard files
- `face_landmark_68_model-weights_manifest.json` + shard files
- `face_recognition_model-weights_manifest.json` + shard files

### Development

```bash
npm run dev
```

### Build

```bash
npm run build
npm run preview
```

## Deployment

The app is a static SPA. After `npm run build`, serve the `dist/` directory with any static file server.

> **Note**: The `public/models/` directory must contain the face-api model weights for face recognition to work. These are not committed to the repository due to their size (~6 MB). Copy them from `node_modules/@vladmandic/face-api/model/` as shown above.
