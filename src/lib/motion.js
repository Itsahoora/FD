export const EASE_OUT = [0.22, 1, 0.36, 1];
export const EASE_IN_OUT = [0.65, 0, 0.35, 1];
export const EASE_SOFT = [0.16, 1, 0.3, 1];

export const DURATION = {
  enter: 0.82,
  exit: 0.42,
  stagger: 0.075,
  ui: 0.5,
};

export const CHAPTERS = [
  { id: 'introduction', number: '01', label: 'The Introduction' },
  { id: 'reveal', number: '02', label: 'The Reveal' },
  { id: 'letter', number: '03', label: 'The Letter' },
  { id: 'appreciation', number: '04', label: 'Appreciation' },
  { id: 'finale', number: '05', label: 'The Finale' },
];

export const TOTAL = CHAPTERS.length;

/** Depth-aware chapter transition variants. Direction: 1 forward, -1 backward. */
export function chapterVariants(direction = 1, reduced = false) {
  const sign = direction >= 0 ? 1 : -1;
  if (reduced) {
    return {
      initial: { opacity: 0 },
      animate: {
        opacity: 1,
        pointerEvents: 'auto',
        transition: { duration: 0.18, ease: 'linear', staggerChildren: 0 },
      },
      exit: {
        opacity: 0,
        pointerEvents: 'none',
        transition: { duration: 0.14, ease: 'linear' },
      },
    };
  }
  return {
    initial: {
      opacity: 0,
      y: sign * 46,
      scale: 0.975,
      filter: 'blur(6px)',
    },
    animate: {
      opacity: 1,
      y: 0,
      scale: 1,
      filter: 'blur(0px)',
      pointerEvents: 'auto',
      transition: {
        duration: DURATION.enter,
        ease: EASE_OUT,
        staggerChildren: DURATION.stagger,
        delayChildren: 0.08,
      },
    },
    exit: {
      opacity: 0,
      y: -sign * 34,
      scale: 1.018,
      filter: 'blur(6px)',
      pointerEvents: 'none',
      transition: { duration: DURATION.exit, ease: EASE_IN_OUT },
    },
  };
}

/** Child reveal variants that inherit the parent's stagger. */
export function itemVariants(reduced = false, distance = 26) {
  if (reduced) {
    return {
      initial: { opacity: 0 },
      animate: { opacity: 1, transition: { duration: 0.16 } },
    };
  }
  return {
    initial: { opacity: 0, y: distance },
    animate: {
      opacity: 1,
      y: 0,
      transition: { duration: DURATION.enter, ease: EASE_OUT },
    },
  };
}

/** Masked line reveal: inner element rises from below an overflow-hidden clip. */
export function maskedVariants(reduced = false) {
  if (reduced) {
    return {
      initial: { opacity: 0 },
      animate: { opacity: 1, transition: { duration: 0.18 } },
    };
  }
  return {
    initial: { y: '108%' },
    animate: { y: '0%', transition: { duration: 0.96, ease: EASE_OUT } },
  };
}
