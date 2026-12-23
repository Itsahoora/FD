import React from 'react';
import { ArrowDown } from 'lucide-react';
import { ActionButton, ChapterShell, MaskedLine, Overline, Reveal } from '../ui.jsx';

export default function Introduction({ onNext, ...motionProps }) {
  return (
    <ChapterShell index={0} className="chapter-intro" {...motionProps}>
      <div className="intro-grid">
        <div className="intro-copy">
          <Reveal>
            <Overline>A PERSONAL EDITION · 2026</Overline>
          </Reveal>

          <h1 className="display-xl">
            <MaskedLine>For the man</MaskedLine>
            <MaskedLine>who <em className="serif-accent">means</em></MaskedLine>
            <MaskedLine>the world<span className="accent-dot">.</span></MaskedLine>
          </h1>

          <Reveal className="body-block">
            <p className="body-copy">
              Some things deserve more than a message.<br />
              This one is made just for you, Dad.
            </p>
          </Reveal>

          <Reveal>
            <ActionButton onClick={onNext}>Begin</ActionButton>
          </Reveal>
        </div>

        <div className="intro-figure" aria-hidden="true">
          <div className="figure-crosshair figure-crosshair-tl" />
          <div className="figure-crosshair figure-crosshair-br" />
          <div className="figure-meta">
            <span>FIG. 01</span>
            <span>A STUDY IN LIGHT</span>
          </div>
        </div>
      </div>

      <Reveal className="scroll-hint" distance={10}>
        <ArrowDown size={13} strokeWidth={1.4} aria-hidden="true" />
        <span>SCROLL OR SWIPE TO CONTINUE</span>
        <span className="scroll-hint-line" aria-hidden="true" />
      </Reveal>

      <div className="side-marker" aria-hidden="true">A NOTE TO DAD / EDITION 01</div>
    </ChapterShell>
  );
}
