# Electron Music Player (Desktop Widget)

A compact music player built with React + Vite and packaged with Electron. 

## Features
- Frameless, transparent desktop widget
- Draggable window 
- Local audio upload and playback
- Minimal footprint focused on the player UI

## Run Locally

Install dependencies:
```bash
npm install
```

Start the Electron app (dev):
```bash
npm run electron:dev
```

Build assets:
```bash
npm run electron:build
```

Run Electron against the build:
```bash
npm run electron:preview
```

## Tech Stack
- React 18
- Vite 6
- Electron 41
- Tailwind CSS

## Notes
- This project is intended to run as a desktop app. There is no `npm run dev` web-only script.
- The window size is fixed to a compact widget footprint.
