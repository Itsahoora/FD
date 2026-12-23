# FOR DAD — A Personal Edition

A cinematic, trackpad-first Father's Day experience built with React, Vite, Framer Motion, Three.js, React Three Fiber, Drei, and Lucide React.

## Run

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

## Customize the letter

Edit `src/components/chapters/Letter.jsx`. The writing is intentionally warm and general — no invented family stories.

## Navigation

- **Trackpad / mouse wheel (desktop):** one deliberate swipe advances one chapter. Small accidental movements are ignored, and a short lock absorbs trackpad inertia so a single gesture never skips chapters. Scrolling over interactive controls is ignored.
- **Keyboard:** `ArrowDown` / `ArrowUp`, `PageDown` / `PageUp`, `Space`, `Home`, `End`.
- **On-screen:** chapter indicators, previous/next controls, brand mark to restart, and the finale restart button.
- **Touch devices:** native document scrolling with scroll-snap; no scroll hijacking. Chapter indicators and keyboard keys scroll smoothly between sections.

## Sound

Optional ambient soundscape synthesized in real time with the Web Audio API (`src/hooks/useAmbientAudio.js`). Silent by default; starts only on an explicit toggle and includes a subtle tone on chapter changes. No audio assets required.

## Structure

- `src/App.jsx` — orchestration, loading veil, chapter presentation
- `src/hooks/useChapterNavigation.js` — gesture state machine, keyboard nav, touch flow mode
- `src/hooks/useAmbientAudio.js` — optional Web Audio ambient pad and chapter tones
- `src/components/Stage.jsx` — persistent 3D glass-and-titanium sculpture, studio lighting, chapter choreography
- `src/components/Navigation.jsx` — brand mark, progress bar, chapter indicators, sound toggle
- `src/components/chapters/` — the five chapters
- `src/components/ui.jsx`, `src/lib/motion.js` — shared typography/motion primitives and timing
- `src/styles.css` — visual identity, glass materials, responsive layouts
