import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronDown, ChevronUp, Volume2, VolumeX } from 'lucide-react';
import { CHAPTERS, EASE_OUT, TOTAL } from '../lib/motion.js';

function Monogram() {
  return (
    <svg className="brand-mark" viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <circle cx="18" cy="18" r="16.5" stroke="currentColor" strokeOpacity="0.42" strokeWidth="1" />
      <path d="M14 11.5H19.2C22.9 11.5 25.2 14 25.2 18C25.2 22 22.9 24.5 19.2 24.5H14V11.5Z" stroke="currentColor" strokeWidth="1.3" />
      <circle cx="18" cy="18" r="1.3" fill="#d8c2a4" />
    </svg>
  );
}

export default function Navigation({
  chapter,
  direction,
  onGoTo,
  onStep,
  onRestart,
  soundOn,
  onToggleSound,
  soundSupported,
}) {
  const reduced = Boolean(useReducedMotion());
  const current = CHAPTERS[chapter];

  return (
    <>
      <header className="topbar">
        <button
          type="button"
          className="brand"
          onClick={onRestart}
          aria-label="For Dad — return to the beginning"
          data-gesture-ignore
        >
          <Monogram />
          <span className="brand-word">FOR DAD</span>
          <span className="brand-edition">EDITION 01</span>
        </button>

        <div className="topbar-center" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={current.id}
              className="topbar-chapter-label"
              initial={{ opacity: 0, y: reduced ? 0 : direction >= 0 ? 8 : -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduced ? 0 : direction >= 0 ? -8 : 8 }}
              transition={{ duration: reduced ? 0.1 : 0.45, ease: EASE_OUT }}
            >
              <span className="topbar-chapter-num">{current.number}</span>
              <span className="topbar-chapter-sep">/</span>
              {current.label}
            </motion.span>
          </AnimatePresence>
        </div>

        <div className="topbar-right">
          {soundSupported && (
            <button
              type="button"
              className={`sound-toggle ${soundOn ? 'is-on' : ''}`}
              onClick={onToggleSound}
              aria-label={soundOn ? 'Turn ambient sound off' : 'Turn ambient sound on'}
              aria-pressed={soundOn}
              title={soundOn ? 'Ambient sound on' : 'Ambient sound off'}
              data-gesture-ignore
            >
              {soundOn ? <Volume2 size={14} strokeWidth={1.6} /> : <VolumeX size={14} strokeWidth={1.6} />}
              <span className="sound-label">{soundOn ? 'SOUND ON' : 'SOUND OFF'}</span>
            </button>
          )}
          <div className="chapter-counter" aria-label={`Chapter ${chapter + 1} of ${TOTAL}`}>
            <span className="chapter-counter-current">{current.number}</span>
            <span className="chapter-counter-total"> / 0{TOTAL}</span>
          </div>
        </div>
      </header>

      <div className="progress-track" aria-hidden="true">
        <motion.div
          className="progress-fill"
          initial={false}
          animate={{ scaleX: (chapter + 1) / TOTAL }}
          transition={{ duration: reduced ? 0.1 : 0.85, ease: EASE_OUT }}
        >
          <span className="progress-glint" />
        </motion.div>
      </div>

      <nav className="dock" aria-label="Chapter navigation" data-gesture-ignore>
        <button
          type="button"
          className="dock-arrow"
          onClick={() => onStep(-1)}
          disabled={chapter === 0}
          aria-label="Previous chapter"
        >
          <ChevronUp size={16} strokeWidth={1.5} />
        </button>

        <div className="dock-indicators">
          {CHAPTERS.map((item, index) => {
            const active = index === chapter;
            return (
              <button
                type="button"
                key={item.id}
                className={`dock-indicator ${active ? 'is-active' : ''}`}
                onClick={() => onGoTo(index)}
                aria-label={`Go to chapter ${item.number}: ${item.label}`}
                aria-current={active ? 'step' : undefined}
              >
                <span className="dock-indicator-tooltip">
                  <span>{item.number}</span> {item.label}
                </span>
                <span className="dock-indicator-line" aria-hidden="true" />
                <span className="dock-indicator-num" aria-hidden="true">{item.number}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="dock-arrow"
          onClick={() => onStep(1)}
          disabled={chapter === TOTAL - 1}
          aria-label="Next chapter"
        >
          <ChevronDown size={16} strokeWidth={1.5} />
        </button>
      </nav>
    </>
  );
}
