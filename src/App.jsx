import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CHAPTERS, chapterVariants } from './lib/motion.js';
import { useChapterNavigation } from './hooks/useChapterNavigation.js';
import { useAmbientAudio } from './hooks/useAmbientAudio.js';

const Stage = lazy(() => import('./components/Stage.jsx'));
import Navigation from './components/Navigation.jsx';
import Introduction from './components/chapters/Introduction.jsx';
import RevealChapter from './components/chapters/Reveal.jsx';
import Letter from './components/chapters/Letter.jsx';
import Appreciation from './components/chapters/Appreciation.jsx';
import Finale from './components/chapters/Finale.jsx';

function Atmosphere({ chapter }) {
  return (
    <div className="atmosphere" aria-hidden="true" data-chapter={chapter}>
      <div className="atmosphere-light atmosphere-light-primary" />
      <div className="atmosphere-light atmosphere-light-warm" />
      <div className="atmosphere-vignette" />
      <div className="grain" />
    </div>
  );
}

function LoadingVeil({ reduced }) {
  return (
    <motion.div
      className="veil"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduced ? 0.1 : 0.7, ease: [0.22, 1, 0.36, 1] }}
      aria-hidden="true"
    >
      <div className="veil-inner">
        <span className="veil-mark">FD</span>
        <span className="veil-line" />
        <span className="veil-label">A PERSONAL EDITION</span>
      </div>
    </motion.div>
  );
}

export default function App() {
  const { chapter, direction, deckMode, goTo, step } = useChapterNavigation(CHAPTERS.length);
  const { soundOn, toggleSound, supported: soundSupported } = useAmbientAudio(chapter);
  const reduced = Boolean(useReducedMotion());
  const [expanded, setExpanded] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const finish = () => {
      if (!cancelled) setReady(true);
    };
    const delay = window.setTimeout(() => {
      if (document.fonts?.ready) document.fonts.ready.then(finish, finish);
      else finish();
    }, reduced ? 0 : 380);
    const cap = window.setTimeout(finish, 1300);
    return () => {
      cancelled = true;
      window.clearTimeout(delay);
      window.clearTimeout(cap);
    };
  }, [reduced]);

  const restart = useCallback(() => {
    setExpanded(false);
    goTo(0);
  }, [goTo]);

  const onNext = useCallback(() => step(1), [step]);
  const onExpand = useCallback(() => setExpanded(true), []);

  const variants = chapterVariants(direction, reduced);
  const motionProps = deckMode
    ? { variants, initial: 'initial', animate: 'animate', exit: 'exit' }
    : {};

  const renderChapter = (index) => {
    const props = deckMode ? motionProps : {};
    switch (index) {
      case 0:
        return <Introduction key="0" onNext={onNext} {...props} />;
      case 1:
        return <RevealChapter key="1" onNext={onNext} {...props} />;
      case 2:
        return (
          <Letter
            key="2"
            expanded={expanded}
            onExpand={onExpand}
            onNext={onNext}
            {...props}
          />
        );
      case 3:
        return <Appreciation key="3" onNext={onNext} {...props} />;
      case 4:
        return <Finale key="4" onRestart={restart} {...props} />;
      default:
        return null;
    }
  };

  return (
    <div className={`site ${deckMode ? 'is-deck' : 'is-flow'}`}>
      <Atmosphere chapter={chapter} />
      <Suspense fallback={<div className="stage-fallback" aria-hidden="true"><span /></div>}>
        <Stage chapter={chapter} deckMode={deckMode} />
      </Suspense>

      <Navigation
        chapter={chapter}
        direction={direction}
        onGoTo={goTo}
        onStep={step}
        onRestart={restart}
        soundOn={soundOn}
        onToggleSound={toggleSound}
        soundSupported={soundSupported}
      />

      <main className="chapters">
        {deckMode ? (
          <AnimatePresence initial={false} mode="sync">
            {renderChapter(chapter)}
          </AnimatePresence>
        ) : (
          CHAPTERS.map((_, index) => renderChapter(index))
        )}
      </main>

      <footer className="footer" aria-hidden="true">
        <span>FOR DAD — A PERSONAL EDITION</span>
        <span>MADE WITH LOVE <b>♥</b></span>
      </footer>

      <AnimatePresence>{!ready && <LoadingVeil reduced={reduced} />}</AnimatePresence>
    </div>
  );
}
