/**
 * Discover Yourself: an educational temperament reflection.
 *
 * One statement per screen, a five-point scale, transparent scoring, and a
 * results view with an animated meter list and gentle, non-labelling guidance.
 *
 * Privacy by design: answers live only in React state. Nothing is written to
 * storage, the URL, cookies or analytics, and nothing leaves the browser.
 * Restart or exit clears everything at once.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import {
  statements,
  scale,
  profiles,
  temperamentIds,
  maxPerTemperament,
  blendThreshold,
  type TemperamentId,
} from '@/data/temperament';
import { getLenis } from '@/lib/motion/lenis';
import { prefersReducedMotion } from '@/lib/motion/env';
import './TemperamentJourney.css';

interface Link {
  href: string;
  title: string;
}

interface Props {
  /** Build-time resolved resources for each temperament. */
  resources: Record<TemperamentId, { insights: Link[]; services: Link[] }>;
  contactHref: string;
}

type Stage = 'intro' | 'question' | 'results';
type Answers = (number | null)[];

const blank = (): Answers => statements.map(() => null);
const pad = (n: number) => String(n).padStart(2, '0');

function score(answers: Answers) {
  const totals = Object.fromEntries(temperamentIds.map((id) => [id, 0])) as Record<TemperamentId, number>;
  statements.forEach((s, i) => {
    totals[s.temperament] += answers[i] ?? 0;
  });
  // Ranked largest first; ties keep the classical order so results are stable.
  const ranked = [...temperamentIds]
    .map((id) => ({ id, points: totals[id], pct: Math.round((totals[id] / maxPerTemperament) * 100) }))
    .sort((a, b) => b.points - a.points);
  const top = ranked[0];
  const leading = ranked.filter((r) => top.points - r.points <= blendThreshold).slice(0, 2);
  return { ranked, leading };
}

export default function TemperamentJourney({ resources, contactHref }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const focusRef = useRef<HTMLElement | null>(null);
  const advanceTimer = useRef<number | undefined>(undefined);

  const [stage, setStage] = useState<Stage>('intro');
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answers>(blank);
  const [direction, setDirection] = useState<'forward' | 'back'>('forward');
  const [tab, setTab] = useState<TemperamentId>('sanguine');
  const [drawn, setDrawn] = useState(false);

  const total = statements.length;
  const answered = answers.filter((a) => a !== null).length;
  const current = statements[index];
  const result = useMemo(() => score(answers), [answers]);

  /** Keep the journey in view and move focus to the new screen's heading. */
  const settle = useCallback(() => {
    const root = rootRef.current;
    if (!root) return;
    const top = root.getBoundingClientRect().top;
    // The fixed header is ~6rem tall; keep the card top clear of it.
    if (top < 90 || top > window.innerHeight * 0.5) {
      const lenis = getLenis();
      const offset = -96;
      if (lenis) lenis.scrollTo(root, { offset, immediate: prefersReducedMotion() });
      else window.scrollTo({ top: window.scrollY + top + offset, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    }
    requestAnimationFrame(() => focusRef.current?.focus({ preventScroll: true }));
  }, []);

  useEffect(() => () => window.clearTimeout(advanceTimer.current), []);

  useEffect(() => {
    if (stage === 'intro') return;
    settle();
  }, [stage, index, settle]);

  // Draw the meters after the results paint, so the bars can grow into place.
  useEffect(() => {
    if (stage !== 'results') {
      setDrawn(false);
      return;
    }
    setTab(result.ranked[0].id);
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setDrawn(true)));
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage]);

  const begin = () => {
    setDirection('forward');
    setIndex(0);
    setStage('question');
  };

  const clearAll = () => {
    window.clearTimeout(advanceTimer.current);
    setAnswers(blank());
    setIndex(0);
    setDirection('forward');
    setStage('intro');
    requestAnimationFrame(() => focusRef.current?.focus({ preventScroll: true }));
  };

  const goNext = () => {
    window.clearTimeout(advanceTimer.current);
    if (answers[index] === null) return;
    setDirection('forward');
    if (index < total - 1) setIndex(index + 1);
    else setStage('results');
  };

  const goBack = () => {
    window.clearTimeout(advanceTimer.current);
    setDirection('back');
    if (index > 0) setIndex(index - 1);
    else setStage('intro');
  };

  const choose = (value: number) => {
    const next = [...answers];
    next[index] = value;
    setAnswers(next);
  };

  /**
   * A pointer choice moves on by itself after a breath. Keyboard users stay in
   * control (arrow keys only change the choice) and continue with "Next".
   */
  const advanceSoon = () => {
    window.clearTimeout(advanceTimer.current);
    advanceTimer.current = window.setTimeout(() => {
      setDirection('forward');
      if (index < total - 1) setIndex(index + 1);
      else setStage('results');
    }, prefersReducedMotion() ? 150 : 420);
  };

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const last = temperamentIds.length - 1;
    let target = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') target = i === last ? 0 : i + 1;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') target = i === 0 ? last : i - 1;
    else if (e.key === 'Home') target = 0;
    else if (e.key === 'End') target = last;
    if (target < 0) return;
    e.preventDefault();
    const id = result.ranked[target].id;
    setTab(id);
    document.getElementById(`tj-tab-${id}`)?.focus();
  };

  /* ---------------------------------------------------------------- intro */
  if (stage === 'intro') {
    return (
      <div className="tj" ref={rootRef}>
        <div className="tj__screen tj__screen--intro" data-dir="forward">
          <p className="eyebrow">A reflection in four temperaments</p>
          <h2 className="tj__title" tabIndex={-1} ref={(el) => { focusRef.current = el; }}>
            How do you tend to <em>meet the world?</em>
          </h2>
          <p className="tj__lede">
            Twenty short statements. For each, choose how much it sounds like you. There are no right answers, and nothing you choose
            is saved or shared.
          </p>
          <ul className="tj__facts" role="list">
            <li><span className="tj__fact-num">20</span> statements</li>
            <li><span className="tj__fact-num">3 to 4</span> minutes</li>
            <li><span className="tj__fact-num">0</span> data stored</li>
          </ul>
          <div className="tj__actions">
            <button type="button" className="tj__btn tj__btn--primary" onClick={begin}>
              Begin the reflection
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" /></svg>
            </button>
          </div>
          <p className="tj__fine">
            For education and personal reflection only. This is not a diagnosis or a clinically validated psychological assessment.
          </p>
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------- question */
  if (stage === 'question') {
    const selected = answers[index];
    const progress = (index + (selected !== null ? 1 : 0)) / total;
    return (
      <div className="tj" ref={rootRef}>
        <div className="tj__top">
          <div className="tj__progress">
            <p className="tj__count" aria-hidden="true">
              <span className="tj__count-now">{pad(index + 1)}</span>
              <span className="tj__count-of">/ {total}</span>
            </p>
            <div
              className="tj__track"
              role="progressbar"
              aria-label="Progress"
              aria-valuemin={0}
              aria-valuemax={total}
              aria-valuenow={answered}
              aria-valuetext={`${answered} of ${total} answered`}
            >
              <span className="tj__fill" style={{ transform: `scaleX(${progress})` }} />
            </div>
          </div>
          <button type="button" className="tj__link" onClick={clearAll}>
            Exit &amp; clear
          </button>
        </div>

        <fieldset className="tj__screen tj__question" key={current.id} data-dir={direction}>
          <legend className="tj__statement" tabIndex={-1} ref={(el) => { focusRef.current = el; }}>
            <span className="sr-only">Statement {index + 1} of {total}: </span>
            {current.text}
          </legend>
          <p className="tj__prompt">How much is this like you?</p>
          <div className="tj__scale">
            {scale.map((option) => {
              const id = `tj-${current.id}-${option.value}`;
              return (
                <label
                  key={option.value}
                  className="tj__option"
                  htmlFor={id}
                  data-selected={selected === option.value || undefined}
                  onClick={(e: MouseEvent<HTMLLabelElement>) => {
                    // detail > 0 only for a real pointer click on the label itself.
                    if (e.detail > 0 && e.target === e.currentTarget.querySelector('input')) return;
                    if (e.detail > 0) advanceSoon();
                  }}
                >
                  <input
                    type="radio"
                    id={id}
                    name={`tj-${current.id}`}
                    value={option.value}
                    checked={selected === option.value}
                    onChange={() => choose(option.value)}
                  />
                  <span className="tj__dots" aria-hidden="true">
                    {scale.map((d) => (
                      <span key={d.value} className="tj__dot" data-on={d.value <= option.value || undefined} />
                    ))}
                  </span>
                  <span className="tj__option-label">{option.label}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="tj__nav">
          <button type="button" className="tj__btn tj__btn--ghost" onClick={goBack}>
            <svg viewBox="0 0 24 24" aria-hidden="true" className="tj__flip"><path d="M5 12h13M13 6l6 6-6 6" /></svg>
            Back
          </button>
          <button type="button" className="tj__btn tj__btn--primary" onClick={goNext} disabled={selected === null}>
            {index === total - 1 ? 'See my reflection' : 'Next'}
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" /></svg>
          </button>
        </div>
      </div>
    );
  }

  /* -------------------------------------------------------------- results */
  const { ranked, leading } = result;
  const leadNames = leading.map((l) => profiles[l.id].name);
  const profile = profiles[tab];
  const links = resources[tab];

  return (
    <div className="tj tj--results" ref={rootRef}>
      <div className="tj__screen" data-dir="forward">
        <p className="eyebrow">Your reflection</p>
        <h2 className="tj__title" tabIndex={-1} ref={(el) => { focusRef.current = el; }}>
          {leading.length > 1 ? (
            <>You lean towards <em>{leadNames[0]}</em> and <em>{leadNames[1]}</em></>
          ) : (
            <>Your strongest tendency is <em>{leadNames[0]}</em></>
          )}
        </h2>
        <p className="tj__lede">
          {leading.length > 1
            ? 'Your answers drew almost equally on two temperaments. That blend is part of what makes you, you.'
            : `${profiles[leading[0].id].essence}. Most people recognise something of themselves in more than one temperament, so read all four.`}
        </p>

        <figure className="tj__chart">
          <figcaption className="tj__chart-cap">How strongly each temperament showed up in your answers</figcaption>
          <ol className="tj__meters" role="list">
            {ranked.map((r, i) => (
              <li className="tj__meter" key={r.id} title={`${profiles[r.id].name}: ${r.points} of ${maxPerTemperament} points`}>
                <span className="tj__meter-name">
                  {profiles[r.id].name}
                  {leading.some((l) => l.id === r.id) && <span className="tj__badge">{leading.length > 1 ? 'Leading' : 'Strongest'}</span>}
                </span>
                <span className="tj__meter-bar" aria-hidden="true">
                  <span
                    className="tj__meter-fill"
                    style={{ transform: `scaleX(${drawn ? r.points / maxPerTemperament : 0})`, transitionDelay: `${i * 90}ms` }}
                  />
                </span>
                <span className="tj__meter-value">
                  {r.pct}%<span className="tj__meter-points"> · {r.points}/{maxPerTemperament}</span>
                </span>
              </li>
            ))}
          </ol>
        </figure>

        <details className="tj__how">
          <summary>How these results were calculated</summary>
          <p>
            Each temperament has five statements. Every answer scores from 0 (“Not like me”) to 4 (“Very like me”), so each temperament
            totals between 0 and {maxPerTemperament} points; the percentage is that total out of {maxPerTemperament}. Temperaments
            within {blendThreshold} points of the highest are shown together as a blend. The scores are independent: they describe how
            strongly each pattern appeared, not shares of a whole.
          </p>
        </details>
      </div>

      <section className="tj__explore" aria-labelledby="tj-explore-title">
        <h3 id="tj-explore-title" className="tj__subhead">Explore each temperament</h3>
        <div className="tj__tabs" role="tablist" aria-label="Temperaments">
          {ranked.map((r, i) => (
            <button
              key={r.id}
              type="button"
              role="tab"
              id={`tj-tab-${r.id}`}
              aria-controls="tj-panel"
              aria-selected={tab === r.id}
              tabIndex={tab === r.id ? 0 : -1}
              className="tj__tab"
              onClick={() => setTab(r.id)}
              onKeyDown={(e) => onTabKey(e, i)}
            >
              {profiles[r.id].name}
            </button>
          ))}
        </div>

        <div className="tj__panel" id="tj-panel" role="tabpanel" aria-labelledby={`tj-tab-${tab}`} key={tab} tabIndex={0}>
          <p className="tj__essence">{profile.essence}</p>
          <p className="tj__summary">{profile.summary}</p>

          <div className="tj__cols">
            <div>
              <h4 className="tj__label">Possible strengths</h4>
              <ul className="tj__list" role="list">{profile.strengths.map((s) => <li key={s}>{s}</li>)}</ul>
            </div>
            <div>
              <h4 className="tj__label">Room to grow</h4>
              <ul className="tj__list" role="list">{profile.growth.map((s) => <li key={s}>{s}</li>)}</ul>
            </div>
          </div>

          <div className="tj__cols">
            <div>
              <h4 className="tj__label">Emotions &amp; relationships</h4>
              <p>{profile.emotional}</p>
            </div>
            <div>
              <h4 className="tj__label">Communication style</h4>
              <p>{profile.communication}</p>
            </div>
          </div>

          <div className="tj__reflect">
            <h4 className="tj__label">Questions to sit with</h4>
            <ol className="tj__questions" role="list">{profile.reflections.map((q) => <li key={q}>{q}</li>)}</ol>
          </div>

          <div>
            <h4 className="tj__label">Small practices to try</h4>
            <ul className="tj__list tj__list--practice" role="list">{profile.practices.map((p) => <li key={p}>{p}</li>)}</ul>
          </div>

          <div className="tj__resources">
            <h4 className="tj__label">From Quest Calm</h4>
            <ul role="list">
              {links.insights.map((l) => (
                <li key={l.href}><a href={l.href}><span className="tj__res-kind">Read</span>{l.title}</a></li>
              ))}
              {links.services.map((l) => (
                <li key={l.href}><a href={l.href}><span className="tj__res-kind">Support</span>{l.title}</a></li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <aside className="tj__invite" aria-label="Talk it through">
        <p className="tj__invite-text">
          Curious about what your reflection brings up? Exploring it with a counsellor can turn insight into <em>growth</em>.
        </p>
        <a className="tj__btn tj__btn--primary" href={contactHref}>
          Book a consultation
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" /></svg>
        </a>
      </aside>

      <div className="tj__end">
        <button type="button" className="tj__btn tj__btn--ghost" onClick={clearAll}>
          Restart &amp; clear my answers
        </button>
        <p className="tj__fine">
          Your answers were scored in this browser and have not been saved or sent anywhere. Leaving or restarting clears them.
        </p>
      </div>
    </div>
  );
}
