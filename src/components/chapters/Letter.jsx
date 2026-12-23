import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { EASE_OUT } from '../../lib/motion.js';
import { ActionButton, ChapterShell, MaskedLine, Overline, Reveal } from '../ui.jsx';

export default function Letter({ expanded, onExpand, onNext, ...motionProps }) {
  const reduced = Boolean(useReducedMotion());

  return (
    <ChapterShell index={2} className="chapter-letter" {...motionProps}>
      <div className="letter-grid">
        <div className="letter-intro">
          <Reveal>
            <Overline>03 — THE LETTER</Overline>
          </Reveal>
          <h1 className="display-md">
            <MaskedLine>Some words</MaskedLine>
            <MaskedLine><em className="serif-accent">from me to you.</em></MaskedLine>
          </h1>
          <Reveal className="body-block">
            <p className="body-copy">Take a moment. This part is yours.</p>
          </Reveal>
        </div>

        <div className="letter-column">
          <Reveal>
            <article className="letter-panel">
              <div className="letter-sheen" aria-hidden="true" />
              <div className="letter-head">
                <span>AN OPEN LETTER</span>
                <span>NO. 001 — ALWAYS</span>
              </div>
              <div className="letter-rule" />
              <h3 className="letter-salutation">Dear Dad,</h3>

              <div className="letter-body">
                <AnimatePresence mode="wait" initial={false}>
                  {!expanded ? (
                    <motion.div
                      key="tease"
                      initial={{ opacity: 0, y: reduced ? 0 : 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: reduced ? 0 : -8 }}
                      transition={{ duration: reduced ? 0.14 : 0.45, ease: EASE_OUT }}
                    >
                      <p className="letter-tease">
                        There are things I probably don&apos;t say often enough.
                      </p>
                      <button
                        type="button"
                        className="letter-open"
                        onClick={onExpand}
                        data-gesture-ignore
                      >
                        <span>Open the letter</span>
                        <ArrowRight size={15} strokeWidth={1.6} aria-hidden="true" />
                      </button>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="full"
                      initial={{ opacity: 0, y: reduced ? 0 : 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: reduced ? 0.14 : 0.7, ease: EASE_OUT }}
                    >
                      <p>I know I don&apos;t always say it, but I appreciate everything you do.</p>
                      <p>
                        Thank you for your support, your patience, and for being someone I can
                        always count on.
                      </p>
                      <p>I&apos;m proud to be your kid. I hope you know how much you mean to me.</p>
                      <p>I made this myself, just to remind you.</p>
                      <p className="letter-signoff">
                        Happy Father&apos;s Day.
                        <br />
                        <span>With love,</span>
                        <br />
                        Your kid.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="letter-foot">
                <span>MADE ESPECIALLY FOR YOU</span>
                <span className="letter-heart" aria-hidden="true">♥</span>
              </div>
            </article>
          </Reveal>

          <Reveal className="letter-cta">
            <ActionButton onClick={onNext}>One more thing</ActionButton>
          </Reveal>
        </div>
      </div>
    </ChapterShell>
  );
}
