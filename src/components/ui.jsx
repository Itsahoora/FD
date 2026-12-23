import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { itemVariants, maskedVariants } from '../lib/motion.js';

export function MaskedLine({ children, className = '', style }) {
  const reduced = Boolean(useReducedMotion());
  return (
    <span className={`mask-line ${className}`} style={style}>
      <motion.span className="mask-line-inner" variants={maskedVariants(reduced)}>
        {children}
      </motion.span>
    </span>
  );
}

export function Reveal({ children, className = '', distance = 26, style }) {
  const reduced = Boolean(useReducedMotion());
  return (
    <motion.div
      className={className}
      style={style}
      variants={itemVariants(reduced, distance)}
    >
      {children}
    </motion.div>
  );
}

export function Overline({ children, className = '' }) {
  return (
    <div className={`overline ${className}`}>
      <span className="overline-rule" aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
}

export function ActionButton({ children, onClick, icon = <ArrowRight size={15} strokeWidth={1.6} />, className = '' }) {
  return (
    <button
      type="button"
      className={`action-button ${className}`}
      onClick={onClick}
      data-gesture-ignore
    >
      <span className="action-button-sweep" aria-hidden="true" />
      <span className="action-button-label">{children}</span>
      <span className="action-button-icon" aria-hidden="true">{icon}</span>
    </button>
  );
}

export function ChapterShell({ index, className = '', children, ...props }) {
  return (
    <motion.section
      id={`chapter-${index}`}
      data-chapter-index={index}
      className={`chapter ${className}`}
      aria-label={`Chapter ${index + 1}`}
      {...props}
    >
      {children}
    </motion.section>
  );
}
