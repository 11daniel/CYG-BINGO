# Human Bingo! — CYG Fellowship Christmas

An interactive, Christmas-themed Human Bingo web application built for CYG Fellowship. Players mingle, find people who match each prompt on a 5×5 bingo board, and record their name along with a photo or video proof.

## Features

- **5×5 Interactive Bingo Board**: Randomized prompts with a center free space, tracked in `localStorage` (`cyg-human-bingo-v1`) so progress persists across reloads.
- **Photo & Video Proof**: Capture or upload photo/video proof and enter a person's name for each square, with a lightbox viewer to inspect completed squares.
- **Bingo & Blackout Detection**: Automatically detects winning lines (rows, columns, diagonals) and full-board blackout, triggering a celebratory modal and confetti animation.
- **Board Controls**: Shuffle the board, reset progress, or populate demo entries for testing.
- **Single-File Production Build**: Uses `vite-plugin-singlefile` to bundle the app into a standalone HTML file in `dist/`.

## Tech Stack

- **Framework**: React 19 + TypeScript
- **Build Tool**: Vite 6 (`vite-plugin-singlefile`)
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **Icons**: `lucide-react`

## Getting Started

### Prerequisites

- Node.js (v18+ recommended)
- npm

### Installation

```bash
npm install
```

### Development

Start the local development server:

```bash
npm run dev
```

### Build

Build the production bundle (outputs a single-file bundle to `dist/`):

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## Project Structure

```text
src/
├── App.tsx                  # Main application state, board layout, and controls
├── main.tsx                 # React entry point
├── index.css                # Global styles and Tailwind CSS setup
├── types.ts                 # TypeScript interfaces for board squares and entries
├── components/
│   ├── BingoSquare.tsx      # Individual bingo tile component
│   ├── BingoWinModal.tsx    # Celebration modal for Bingo / Blackout
│   ├── FestiveDecorations.tsx # Confetti, snowflakes, holly corners, and watermark
│   ├── LightboxModal.tsx    # Media preview modal for photo/video proof
│   ├── NativeDialog.tsx     # Accessible dialog wrapper
│   └── ProofModal.tsx       # Modal for adding/editing name and photo/video proof
├── data/
│   └── prompts.ts           # Bingo prompts and board generator
└── utils/
    ├── bingo.ts             # Win/line/blackout evaluation logic
    └── demoAssets.ts        # Generated demo photo/video assets for testing
```
