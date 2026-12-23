import { useCallback, useEffect, useRef, useState } from 'react';

const GESTURE = {
  /** Accumulated wheel distance (px) that commits one chapter change. */
  threshold: 62,
  /** Gap between wheel events that begins a new physical gesture. */
  idleGap: 115,
  /** Lock after a gesture-driven transition — absorbs trackpad inertia. */
  gestureLock: 900,
  /** Short lock for discrete controls (keyboard, buttons). */
  controlLock: 460,
  /** Upper bound on a single normalized wheel delta (mouse-wheel spikes). */
  maxDelta: 90,
};

const IGNORED_SELECTOR =
  'button, a, input, textarea, select, [role="button"], [data-gesture-ignore]';

function normalizeDelta(event, viewportHeight) {
  let value = event.deltaY;
  if (event.deltaMode === 1) value *= 20; // lines
  else if (event.deltaMode === 2) value *= viewportHeight; // pages
  return value;
}

/**
 * Gesture-based chapter navigation.
 * Desktop: fixed deck with a state-machine wheel interpreter (trackpad-first).
 * Touch devices: native document scrolling with scroll-snap and active-section tracking.
 */
export function useChapterNavigation(total) {
  const [chapter, setChapter] = useState(0);
  const [direction, setDirection] = useState(1);
  const [deckMode, setDeckMode] = useState(() =>
    typeof window === 'undefined'
      ? true
      : window.matchMedia('(hover: hover) and (pointer: fine)').matches
  );

  const chapterRef = useRef(0);
  const deckModeRef = useRef(deckMode);
  const lockUntilRef = useRef(0);
  const totalRef = useRef(total);

  chapterRef.current = chapter;
  deckModeRef.current = deckMode;
  totalRef.current = total;

  const goTo = useCallback(
    (index, { lock = GESTURE.controlLock } = {}) => {
      const now = performance.now();
      if (now < lockUntilRef.current) return false;
      const clamped = Math.max(0, Math.min(totalRef.current - 1, index));
      if (clamped === chapterRef.current) return false;

      setDirection(clamped > chapterRef.current ? 1 : -1);
      lockUntilRef.current = now + lock;
      setChapter(clamped);

      if (!deckModeRef.current) {
        const node = document.getElementById(`chapter-${clamped}`);
        if (node) {
          node.scrollIntoView({
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
              ? 'auto'
              : 'smooth',
            block: 'start',
          });
        }
      }
      return true;
    },
    []
  );

  const step = useCallback(
    (delta, options) => goTo(chapterRef.current + delta, options),
    [goTo]
  );

  // Track the input device so touch scrolling is never hijacked.
  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const onChange = () => setDeckMode(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.navMode = deckMode ? 'deck' : 'flow';

    if (deckMode) {
      window.scrollTo(0, 0);
      return undefined;
    }

    // Native touch flow: observe which chapter is in view.
    const sections = Array.from(document.querySelectorAll('[data-chapter-index]'));
    if (!sections.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;
        const index = Number(visible.target.dataset.chapterIndex);
        if (index !== chapterRef.current) {
          setDirection(index > chapterRef.current ? 1 : -1);
          chapterRef.current = index;
          setChapter(index);
        }
      },
      { threshold: [0.45, 0.6, 0.75] }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [deckMode]);

  // Desktop wheel gesture state machine.
  useEffect(() => {
    if (!deckMode) return undefined;

    const g = {
      accumulation: 0,
      direction: 0,
      lastEventAt: 0,
      exhausted: false,
    };

    const resetGesture = () => {
      g.accumulation = 0;
      g.direction = 0;
      g.exhausted = false;
    };

    const onWheel = (event) => {
      // Never interfere with pinch-to-zoom or browser zoom.
      if (event.ctrlKey || event.metaKey) return;

      // Ignore gestures that begin over any interactive control.
      const target = event.target;
      if (target instanceof Element && target.closest(IGNORED_SELECTOR)) {
        event.preventDefault();
        resetGesture();
        return;
      }

      event.preventDefault(); // no native scroll or scroll chaining on desktop

      const now = performance.now();
      const gap = now - g.lastEventAt;
      const raw = normalizeDelta(event, window.innerHeight);
      if (Math.abs(raw) < 0.4) return;

      const dir = Math.sign(raw);
      // Only a genuine pause or a deliberate direction reversal starts a new gesture.
      const isNewGesture = gap > GESTURE.idleGap || dir !== g.direction;
      if (isNewGesture) {
        g.accumulation = 0;
        g.direction = dir;
        g.exhausted = false;
      }
      g.lastEventAt = now;

      // Absorb inertia from the previous transition and never skip chapters.
      if (now < lockUntilRef.current || g.exhausted) {
        g.accumulation = 0;
        return;
      }

      const weighted = dir * Math.min(Math.abs(raw), GESTURE.maxDelta);
      g.accumulation += Math.abs(weighted);

      if (g.accumulation >= GESTURE.threshold) {
        const changed = step(dir, { lock: GESTURE.gestureLock });
        // Mark this physical gesture consumed until the user pauses.
        g.exhausted = true;
        g.accumulation = 0;
        g.direction = dir;
        if (!changed) {
          // At an edge: keep a shorter lock so a reverse swipe feels responsive.
          lockUntilRef.current = now + 260;
        }
      }
    };

    const onVisibility = () => {
      if (document.hidden) resetGesture();
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.removeEventListener('wheel', onWheel);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [deckMode, step]);

  // Keyboard navigation.
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      const key = event.key;
      const active = document.activeElement;
      const onControl = active instanceof Element && active.closest(IGNORED_SELECTOR);

      if (key === 'ArrowDown' || key === 'PageDown') {
        event.preventDefault();
        step(1);
      } else if (key === 'ArrowUp' || key === 'PageUp') {
        event.preventDefault();
        step(-1);
      } else if (key === 'Home') {
        event.preventDefault();
        goTo(0);
      } else if (key === 'End') {
        event.preventDefault();
        goTo(totalRef.current - 1);
      } else if (key === ' ' && !onControl) {
        event.preventDefault();
        step(1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goTo, step]);

  return { chapter, direction, deckMode, goTo, step };
}
