import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * A genuinely functional, asset-free ambient soundscape built with Web Audio.
 * Silent by default; starts only after an explicit user gesture.
 */
export function useAmbientAudio(chapter) {
  const [soundOn, setSoundOn] = useState(false);
  const supported =
    typeof window !== 'undefined' &&
    Boolean(window.AudioContext || window.webkitAudioContext);

  const ctxRef = useRef(null);
  const masterRef = useRef(null);
  const sourcesRef = useRef([]);
  const suspendTimerRef = useRef(null);
  const enabledRef = useRef(false);
  const chapterRef = useRef(chapter);

  enabledRef.current = soundOn;

  const buildPad = useCallback((ctx, master) => {
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    filter.Q.value = 0.6;

    const padGain = ctx.createGain();
    padGain.gain.value = 0.34;
    filter.connect(padGain).connect(master);

    // A quiet, open D-major-9 voicing.
    const voices = [
      { freq: 73.42, gain: 0.26, type: 'sine' },
      { freq: 110.0, gain: 0.18, type: 'sine' },
      { freq: 164.81, gain: 0.12, type: 'triangle' },
      { freq: 185.0, gain: 0.07, type: 'sine' },
    ];

    const oscillators = voices.map(({ freq, gain, type }) => {
      const osc = ctx.createOscillator();
      const level = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      level.gain.value = gain;
      osc.connect(level).connect(filter);
      osc.start();
      return osc;
    });

    // Slow breathing modulation on the filter and pad level.
    const lfo = ctx.createOscillator();
    const lfoDepth = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.value = 0.055;
    lfoDepth.gain.value = 110;
    lfo.connect(lfoDepth).connect(filter.frequency);
    lfo.start();

    sourcesRef.current = [...oscillators, lfo];
  }, []);

  const chime = useCallback((index) => {
    const ctx = ctxRef.current;
    const master = masterRef.current;
    if (!enabledRef.current || !ctx || !master || ctx.state !== 'running') return;

    // Ascending, restrained pentatonic intervals per chapter.
    const notes = [293.66, 329.63, 369.99, 440.0, 587.33];
    const base = notes[Math.max(0, Math.min(notes.length - 1, index))];
    const now = ctx.currentTime;

    [base, base * 1.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const peak = i === 0 ? 0.09 : 0.035;
      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(peak, now + 0.025 + i * 0.04);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 1.5 + i * 0.3);
      osc.connect(env).connect(master);
      osc.start(now);
      osc.stop(now + 1.9);
      osc.onended = () => {
        osc.disconnect();
        env.disconnect();
      };
    });
  }, []);

  const toggleSound = useCallback(async () => {
    if (!supported) return;

    if (suspendTimerRef.current) {
      clearTimeout(suspendTimerRef.current);
      suspendTimerRef.current = null;
    }

    if (enabledRef.current) {
      enabledRef.current = false;
      setSoundOn(false);
      const ctx = ctxRef.current;
      const master = masterRef.current;
      if (ctx && master) {
        const now = ctx.currentTime;
        master.gain.cancelScheduledValues(now);
        master.gain.setValueAtTime(master.gain.value, now);
        master.gain.linearRampToValueAtTime(0.0001, now + 0.4);
        suspendTimerRef.current = window.setTimeout(() => {
          if (!enabledRef.current && ctx.state === 'running') ctx.suspend();
        }, 460);
      }
      return;
    }

    try {
      if (!ctxRef.current) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        const ctx = new AudioContextClass();
        const master = ctx.createGain();
        master.gain.value = 0.0001;
        master.connect(ctx.destination);
        ctxRef.current = ctx;
        masterRef.current = master;
        buildPad(ctx, master);
      }
      const ctx = ctxRef.current;
      const master = masterRef.current;
      await ctx.resume();
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(0.055, now + 1.1);
      enabledRef.current = true;
      setSoundOn(true);
      chime(chapterRef.current);
    } catch {
      // AudioContext unavailable or blocked — leave the control off.
      enabledRef.current = false;
      setSoundOn(false);
    }
  }, [buildPad, chime, supported]);

  const lastChapterRef = useRef(chapter);
  useEffect(() => {
    chapterRef.current = chapter;
    if (chapter !== lastChapterRef.current) {
      lastChapterRef.current = chapter;
      chime(chapter);
    }
  }, [chapter, chime]);

  useEffect(
    () => () => {
      if (suspendTimerRef.current) clearTimeout(suspendTimerRef.current);
      sourcesRef.current.forEach((source) => {
        try {
          source.stop();
          source.disconnect();
        } catch {
          // already stopped
        }
      });
      sourcesRef.current = [];
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => {});
        ctxRef.current = null;
      }
    },
    []
  );

  return { soundOn, toggleSound, supported };
}
