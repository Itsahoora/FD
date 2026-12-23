import React from 'react';
import { ActionButton, ChapterShell, MaskedLine, Overline, Reveal } from '../ui.jsx';

const LINES = ['Your support.', 'Your patience.', 'Your love.'];

export default function Appreciation({ onNext, ...motionProps }) {
  return (
    <ChapterShell index={3} className="chapter-appreciation" {...motionProps}>
      <div className="appreciation-inner">
        <Reveal>
          <Overline>04 — APPRECIATION</Overline>
        </Reveal>

        <Reveal className="body-block">
          <p className="appreciation-lead">If I had to put it simply...</p>
        </Reveal>

        <div className="big-words">
          {LINES.map((line, i) => {
            const Tag = i === 0 ? 'h1' : 'div';
            return (
              <div className="big-words-row" key={line}>
                <span className="big-words-index" aria-hidden="true">0{i + 1}</span>
                <Tag className={`big-words-line tone-${i + 1}`}>
                  <MaskedLine>{line}</MaskedLine>
                </Tag>
              </div>
            );
          })}
        </div>

        <div className="appreciation-bottom">
          <Reveal>
            <span className="micro-caption">THE LITTLE THINGS THAT MEAN EVERYTHING</span>
          </Reveal>
          <Reveal>
            <ActionButton onClick={onNext}>The final moment</ActionButton>
          </Reveal>
        </div>
      </div>
    </ChapterShell>
  );
}
