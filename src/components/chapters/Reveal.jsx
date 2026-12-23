import React from 'react';
import { ActionButton, ChapterShell, MaskedLine, Overline, Reveal } from '../ui.jsx';

export default function RevealChapter({ onNext, ...motionProps }) {
  return (
    <ChapterShell index={1} className="chapter-reveal" {...motionProps}>
      <div className="reveal-grid">
        <div className="reveal-figure" aria-hidden="true">
          <div className="orbit-guide orbit-guide-a" />
          <div className="orbit-guide orbit-guide-b" />
          <div className="figure-meta figure-meta-left">
            <span>EDITION 01 / ONE OF ONE</span>
          </div>
        </div>

        <div className="reveal-copy">
          <Reveal>
            <Overline>02 — THE REVEAL</Overline>
          </Reveal>

          <h1 className="display-lg">
            <MaskedLine>Hey, Dad<span className="accent-dot">.</span></MaskedLine>
          </h1>

          <Reveal className="body-block">
            <p className="body-copy">
              Not a product launch. Not a big announcement.<br />
              Just a quiet reminder of how much you matter.
            </p>
          </Reveal>

          <Reveal>
            <div className="spec-line">
              <span className="spec-line-rule" aria-hidden="true" />
              <span>MADE ESPECIALLY FOR YOU</span>
            </div>
          </Reveal>

          <Reveal>
            <ActionButton onClick={onNext}>A few words</ActionButton>
          </Reveal>
        </div>
      </div>
    </ChapterShell>
  );
}
