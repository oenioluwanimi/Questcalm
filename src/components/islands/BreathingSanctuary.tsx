/**
 * A Moment of Calm — the signature breathing sanctuary.
 *
 * A full-screen <dialog> in which the living form expands and contracts with a
 * guided breathing rhythm. The atmosphere warms on the in-breath and cools on
 * the out-breath. Three.js loads only when the sanctuary is opened; without
 * WebGL a soft CSS orb breathes instead. Sound is optional and off by default.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { patterns, phaseLabels, sessionLengths, cycleSeconds, frameAt, type PhaseKind } from '@/lib/breath/patterns';
import { createBreathTone, type BreathTone } from '@/lib/breath/tone';
import type { OrganicForm } from '@/lib/three/organicForm';
import { supportsWebGL } from '@/lib/three/capabilities';
import { lockScroll } from '@/lib/motion/lenis';
import { prefersReducedMotion } from '@/lib/motion/env';
import './BreathingSanctuary.css';

type Status = 'setup' | 'running' | 'paused' | 'complete';

interface Props {
  triggerLabel?: string;
  /** 'orb' renders a large breathing trigger; 'button' a compact one. */
  trigger?: 'orb' | 'button';
}

const RING = 2 * Math.PI * 46;

const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(Math.max(0, Math.floor(s % 60))).padStart(2, '0')}`;

export default function BreathingSanctuary({ triggerLabel = 'Begin a moment of calm', trigger = 'orb' }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const orbRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const formRef = useRef<OrganicForm | null>(null);
  const toneRef = useRef<BreathTone | null>(null);
  const rafRef = useRef(0);
  const elapsedRef = useRef(0);
  const lastRef = useRef(0);

  const [isOpen, setIsOpen] = useState(false);
  const [status, setStatus] = useState<Status>('setup');
  const [patternId, setPatternId] = useState(patterns[0].id);
  const [minutes, setMinutes] = useState<number>(sessionLengths[0]);
  const [sound, setSound] = useState(false);
  const [phase, setPhase] = useState<PhaseKind>('in');
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [remaining, setRemaining] = useState(0);
  const [hasWebGL, setHasWebGL] = useState(true);

  const pattern = patterns.find((p) => p.id === patternId) ?? patterns[0];
  // Round the session to whole breathing cycles so it never ends mid-breath.
  const sessionSeconds = Math.max(1, Math.round((minutes * 60) / cycleSeconds(pattern))) * cycleSeconds(pattern);

  /** Apply a fullness value (0..1) to every visual and audio channel. */
  const applyFullness = useCallback((fullness: number) => {
    formRef.current?.setBreath(fullness);
    formRef.current?.setTint(fullness);
    toneRef.current?.setFullness(fullness);
    if (orbRef.current) orbRef.current.style.setProperty('--fullness', fullness.toFixed(3));
  }, []);

  const stopLoop = () => cancelAnimationFrame(rafRef.current);

  const loop = useCallback(
    (now: number) => {
      const dt = Math.min(Math.max((now - lastRef.current) / 1000, 0), 0.1);
      lastRef.current = now;
      elapsedRef.current += dt;
      const elapsed = elapsedRef.current;

      if (elapsed >= sessionSeconds) {
        applyFullness(0.2);
        setStatus('complete');
        return;
      }

      const frame = frameAt(pattern, elapsed);
      applyFullness(frame.fullness);
      setPhase((prev) => (prev === frame.phase.kind ? prev : frame.phase.kind));
      setSecondsLeft((prev) => (prev === frame.secondsLeft ? prev : frame.secondsLeft));
      const left = Math.ceil(sessionSeconds - elapsed);
      setRemaining((prev) => (prev === left ? prev : left));
      if (ringRef.current) ringRef.current.style.strokeDashoffset = String(RING * (1 - elapsed / sessionSeconds));

      rafRef.current = requestAnimationFrame(loop);
    },
    [pattern, sessionSeconds, applyFullness],
  );

  // — Lifecycle of the 3D form: created on open, disposed on close. ---------
  useEffect(() => {
    if (!isOpen) return;
    const container = stageRef.current;
    if (!container || !supportsWebGL()) {
      setHasWebGL(false);
      return;
    }
    let cancelled = false;
    import('@/lib/three/organicForm').then(({ createOrganicForm }) => {
      if (cancelled) return;
      const form = createOrganicForm({
        container,
        palette: 'sanctuary',
        interactive: false,
        motes: true,
        onReady: () => container.classList.add('is-ready'),
      });
      form.setCalm(1);
      form.setPose(0, 0, window.innerWidth < 768 ? 0.78 : 0.95);
      form.setTint(0);
      form.setBreath(0.15);
      formRef.current = form;
    });
    return () => {
      cancelled = true;
      formRef.current?.dispose();
      formRef.current = null;
      container.classList.remove('is-ready');
    };
  }, [isOpen]);

  // — Run / pause the breathing loop ------------------------------------------
  useEffect(() => {
    if (status !== 'running') return;
    lastRef.current = performance.now();
    rafRef.current = requestAnimationFrame(loop);
    return stopLoop;
  }, [status, loop]);

  // — Optional sound (user-initiated only) -------------------------------------
  useEffect(() => {
    if (sound && isOpen && (status === 'running' || status === 'paused')) {
      toneRef.current ??= createBreathTone();
    } else {
      toneRef.current?.close();
      toneRef.current = null;
    }
  }, [sound, isOpen, status]);

  const open = () => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    setStatus('setup');
    setIsOpen(true);
    dialog.showModal();
    lockScroll(true);
  };

  const close = useCallback(() => {
    stopLoop();
    toneRef.current?.close();
    toneRef.current = null;
    dialogRef.current?.close();
    setIsOpen(false);
    setStatus('setup');
    lockScroll(false);
    triggerRef.current?.focus();
  }, []);

  const begin = () => {
    elapsedRef.current = 0;
    setRemaining(sessionSeconds);
    setPhase(pattern.phases[0].kind);
    setSecondsLeft(pattern.phases[0].seconds);
    if (ringRef.current) ringRef.current.style.strokeDashoffset = String(RING);
    setStatus('running');
  };

  // Escape (native "cancel") routes through our close so state stays in sync.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onCancel = (e: Event) => {
      e.preventDefault();
      close();
    };
    dialog.addEventListener('cancel', onCancel);
    return () => dialog.removeEventListener('cancel', onCancel);
  }, [close]);

  useEffect(() => () => {
    stopLoop();
    toneRef.current?.close();
  }, []);

  // Read after mount so the server and first client render match.
  const [reduceMotion, setReduceMotion] = useState(false);
  useEffect(() => setReduceMotion(prefersReducedMotion()), []);
  const breathing = status === 'running' || status === 'paused';

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={`sanctuary-trigger sanctuary-trigger--${trigger}`}
        onClick={open}
        data-cursor="Breathe"
        aria-haspopup="dialog"
      >
        {trigger === 'orb' && <span className="sanctuary-trigger__orb" aria-hidden="true" />}
        <span className="sanctuary-trigger__label">{triggerLabel}</span>
      </button>

      <dialog
        ref={dialogRef}
        className="sanctuary"
        data-phase={breathing ? phase : 'idle'}
        data-status={status}
        aria-labelledby="sanctuary-title"
      >
        <div className="sanctuary__atmosphere" aria-hidden="true" />
        <div ref={stageRef} className="sanctuary__stage" aria-hidden="true" />
        {(!hasWebGL || reduceMotion) && <div ref={orbRef} className="sanctuary__orb" aria-hidden="true" />}

        <header className="sanctuary__top">
          <p className="sanctuary__brand">A moment of calm</p>
          <div className="sanctuary__top-actions">
            <label className="sanctuary__toggle">
              <input type="checkbox" aria-label="Breathing sound" checked={sound} onChange={(e) => setSound(e.target.checked)} />
              <span className="sanctuary__toggle-track" aria-hidden="true" />
              <span>Sound {sound ? 'on' : 'off'}</span>
            </label>
            <button type="button" className="sanctuary__close" onClick={close}>
              <span className="sr-only">Close and return to the website</span>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" /></svg>
            </button>
          </div>
        </header>

        {status === 'setup' && (
          <div className="sanctuary__panel sanctuary__setup">
            <h2 id="sanctuary-title" className="sanctuary__title">
              Pause. <em>Breathe.</em>
            </h2>
            <p className="sanctuary__intro">
              Find a comfortable position. Let your shoulders soften. Follow the form as it slowly expands and settles. There is nothing you need to get right.
            </p>

            <fieldset className="sanctuary__choices">
              <legend>Rhythm</legend>
              {patterns.map((p) => (
                <label key={p.id} className="sanctuary__choice">
                  <input type="radio" name="pattern" value={p.id} checked={patternId === p.id} onChange={() => setPatternId(p.id)} />
                  <span className="sanctuary__choice-name">{p.name}</span>
                  <span className="sanctuary__choice-rhythm">{p.rhythm}</span>
                  <span className="sanctuary__choice-desc">{p.description}</span>
                </label>
              ))}
            </fieldset>

            <fieldset className="sanctuary__lengths">
              <legend>Length</legend>
              {sessionLengths.map((m) => (
                <label key={m} className="sanctuary__length">
                  <input type="radio" name="length" value={m} checked={minutes === m} onChange={() => setMinutes(m)} />
                  <span>
                    {m} min
                  </span>
                </label>
              ))}
            </fieldset>

            <button type="button" className="sanctuary__start" onClick={begin}>
              Begin
            </button>
            <p className="sanctuary__note">
              A gentle relaxation exercise, not a substitute for professional care. Breathe naturally and stop if you feel light-headed or uncomfortable.
            </p>
          </div>
        )}

        {breathing && (
          <div className="sanctuary__panel sanctuary__guide">
            <h2 id="sanctuary-title" className="sr-only">
              Guided breathing
            </h2>
            <p className="sanctuary__phase" aria-live="polite" key={phase}>
              {status === 'paused' ? 'Paused' : phaseLabels[phase]}
            </p>
            <p className="sanctuary__count" aria-hidden="true">
              {status === 'paused' ? '' : secondsLeft}
            </p>
          </div>
        )}

        {status === 'complete' && (
          <div className="sanctuary__panel sanctuary__complete">
            <h2 id="sanctuary-title" className="sanctuary__title">
              Welcome <em>back</em>.
            </h2>
            <p className="sanctuary__intro">
              Take a moment to notice how you feel. If something is weighing on you, you don’t have to carry it alone.
            </p>
            <div className="sanctuary__complete-actions">
              <button type="button" className="sanctuary__start" onClick={begin}>
                Breathe again
              </button>
              <a className="sanctuary__link" href="/contact">
                Talk to someone
              </a>
            </div>
          </div>
        )}

        {breathing && (
          <footer className="sanctuary__controls">
            <div className="sanctuary__progress">
              <svg viewBox="0 0 100 100" aria-hidden="true">
                <circle cx="50" cy="50" r="46" className="sanctuary__ring-bg" />
                <circle ref={ringRef} cx="50" cy="50" r="46" className="sanctuary__ring" strokeDasharray={RING} strokeDashoffset={RING} />
              </svg>
              <span>
                <span className="sr-only">Time remaining: </span>
                {formatTime(remaining)}
              </span>
            </div>
            <button type="button" className="sanctuary__btn" onClick={() => setStatus(status === 'running' ? 'paused' : 'running')}>
              {status === 'running' ? 'Pause' : 'Resume'}
            </button>
            <button
              type="button"
              className="sanctuary__btn sanctuary__btn--quiet"
              onClick={() => {
                applyFullness(0.2);
                setStatus('complete');
              }}
            >
              End
            </button>
          </footer>
        )}
      </dialog>
    </>
  );
}
