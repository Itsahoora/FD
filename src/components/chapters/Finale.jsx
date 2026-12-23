import React from 'react';
import { RotateCcw } from 'lucide-react';
import { ActionButton, ChapterShell, MaskedLine, Overline, Reveal } from '../ui.jsx';

export default function Finale({ onRestart, ...motionProps }) {
  return (
    <ChapterShell index={4} className="chapter-finale" {...motionProps}>
      <div className="finale-aura" aria-hidden="true" />
      <div className="finale-inner">
        <Reveal>
          <Overline>05 — THE FINALE</Overline>
        </Reveal>

        <Reveal className="body-block">
          <p className="finale-kicker">IN EVERY VERSION OF LIFE, ONE THING I&apos;M SURE OF.</p>
        </Reveal>

        <h1 className="finale-title">
          <MaskedLine>BEST DAD<span className="accent-dot">.</span></MaskedLine>
          <MaskedLine><em className="serif-accent">NO DEBATE.</em></MaskedLine>
        </h1>

        <Reveal className="finale-divider" distance={12}>
          <span className="finale-rule" aria-hidden="true" />
          <span className="finale-heart" aria-hidden="true">♥</span>
          <span className="finale-rule" aria-hidden="true" />
        </Reveal>

        <Reveal>
          <p className="finale-caption">Made with love, by your kid.</p>
        </Reveal>

        <Reveal>
          <ActionButton
            onClick={onRestart}
            icon={<RotateCcw size={14} strokeWidth={1.6} />}
            className="finale-restart"
          >
            Experience it again
          </ActionButton>
        </Reveal>
      </div>
    </ChapterShell>
  );
}
