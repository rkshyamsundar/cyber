import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/ui/Icon'
import useLearnReveal from './learn/useLearnReveal'
import LearnQuiz from './learn/LearnQuiz'
import { EMERGENCY, HERO, LESSONS, TRAINER } from './learn/learnContent'
import './learn/learn.css'

/* The five stops the index tracks: three lessons, the trainer, the quiz. */
const STOPS = [...LESSONS.map((l) => ({ id: l.id, n: l.cat, title: l.title })), { id: 'trainer', n: 'Practise', title: 'Digital Arrest Trainer' }, { id: 'quiz', n: 'Practice', title: 'The five-question quiz' }]

/**
 * Learn — Module 07.
 *
 * Five areas: a compact hero, the three lessons with a sticky index, the
 * Digital Arrest Trainer, the five-question quiz, and emergency guidance.
 *
 * Scope: this page only. The lesson text, the quiz questions, the answers,
 * the scoring and the trainer route are all unchanged from before.
 */
export default function Learn() {
  const scope = useRef(null)
  useLearnReveal(scope)
  const [active, setActive] = useState(STOPS[0].id)

  // Scroll spy: light up the index entry for the section being read.
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined
    const seen = new Set()
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) seen.add(e.target.id)
          else seen.delete(e.target.id)
        })
        const first = STOPS.map((s) => s.id).find((id) => seen.has(id))
        if (first) setActive(first)
      },
      { rootMargin: '-20% 0px -70% 0px', threshold: 0 },
    )
    STOPS.forEach((s) => {
      const el = document.getElementById(s.id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [])

  return (
    <main ref={scope} className="learn-page">
      {/* A · hero */}
      <section className="learn-hero" aria-labelledby="learn-title">
        <div className="learn-hero__grid" aria-hidden="true" />
        <div className="learn-shell learn-hero__inner">
          <div>
            <p className="meta learn-reveal">{HERO.eyebrow}</p>
            <h1 id="learn-title" className="learn-hero__title mt-4 learn-reveal">
              {HERO.title}
            </h1>
            <p className="learn-hero__lede learn-reveal">{HERO.lede}</p>
          </div>

          <nav aria-label="What this module holds">
            <ul className="learn-outline learn-reveal">
              {HERO.outline.map((o) => (
                <li key={o.n}>
                  <a href={o.to} className="learn-outline__item">
                    <span className="learn-outline__n">{o.n}</span>
                    <span>
                      <span className="learn-outline__kind">{o.kind}</span>
                      <span className="learn-outline__title">{o.title}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>

      {/* B · lessons, with a sticky index */}
      <div className="learn-shell learn-body">
        <div className="learn-layout">
          <nav aria-label="Lessons" className="learn-index">
            <p className="learn-index__label">In this module</p>
            <ul className="learn-index__list">
              {STOPS.map((s, i) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className="learn-index__link"
                    aria-current={active === s.id ? 'true' : undefined}
                  >
                    <span className="learn-index__n">{String(i + 1).padStart(2, '0')}</span>
                    <span className="learn-index__title">{s.title}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="learn-reading">
            {/* Mobile index — one scrollable rail. */}
            <nav aria-label="Lessons" className="learn-chips">
              {STOPS.map((s, i) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  className="learn-chip"
                  aria-current={active === s.id ? 'true' : undefined}
                >
                  <span className="learn-chip__n">{String(i + 1).padStart(2, '0')}</span>
                  {s.n}
                  <span className="sr-only">: {s.title}</span>
                </a>
              ))}
            </nav>

            {LESSONS.map((lesson) => (
              <article key={lesson.id} id={lesson.id} className="learn-lesson learn-reveal">
                <p className="learn-lesson__cat">{lesson.cat}</p>
                <h2 className="learn-lesson__title">{lesson.title}</h2>

                <div className="learn-prose">
                  {lesson.body.map((p) => (
                    <p key={p.slice(0, 24)}>{p}</p>
                  ))}
                </div>

                <figure className="learn-figure">
                  <figcaption className="learn-figure__label">{lesson.diagram.label}</figcaption>

                  {lesson.diagram.type === 'sequence' ? (
                    <ol className="learn-figure__steps">
                      {lesson.diagram.steps.map((s) => (
                        <li key={s.n} className="learn-figure__step">
                          <span className="learn-figure__step-n">{s.n}</span>
                          <span>
                            <span className="learn-figure__step-title">{s.title}</span>
                            <span className="learn-figure__step-body">{s.body}</span>
                          </span>
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <ul className="learn-caps">
                      {lesson.diagram.rows.map((r) => (
                        <li key={r.perm} className="learn-cap">
                          <span className="learn-cap__perm">{r.perm}</span>
                          <span className="learn-cap__what">{r.capability}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </figure>

                <div className="learn-takeaway">
                  <span className="learn-takeaway__label">Takeaway</span>
                  <p className="learn-takeaway__text">{lesson.takeaway}</p>
                </div>
              </article>
            ))}

            {/* C · the trainer */}
            <section id="trainer" className="learn-section learn-reveal" aria-labelledby="trainer-title">
              <p className="learn-section__eyebrow">{TRAINER.eyebrow}</p>
              <h2 id="trainer-title" className="learn-section__title">
                {TRAINER.title}
              </h2>
              <p className="learn-section__lede">{TRAINER.lede}</p>

              <div className="learn-trainer">
                <p className="learn-trainer__badge">
                  <Icon name="info" size={13} />
                  {TRAINER.badge}
                </p>
                <ul className="learn-trainer__points">
                  {TRAINER.points.map((p) => (
                    <li key={p} className="learn-trainer__point">
                      <Icon name="check" size={14} strokeWidth={2.2} />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
                <div className="learn-trainer__cta">
                  <Link to={TRAINER.to} className="btn btn-primary">
                    {TRAINER.cta}
                    <Icon name="arrowRight" size={16} />
                  </Link>
                </div>
              </div>
            </section>

            {/* D · the quiz */}
            <section id="quiz" className="learn-section learn-reveal" aria-labelledby="quiz-title">
              <p className="learn-section__eyebrow">Practice</p>
              <h2 id="quiz-title" className="learn-section__title">
                The five-question quiz
              </h2>
              <p className="learn-section__lede">
                One question at a time. Pick an answer to see why it is the right call, then move
                on — the score is calculated from what you actually chose.
              </p>

              <LearnQuiz />
            </section>

            {/* E · emergency */}
            <section
              id="emergency"
              className="learn-emergency learn-reveal"
              aria-labelledby="learn-emergency-title"
            >
              <p className="learn-section__eyebrow">{EMERGENCY.eyebrow}</p>
              <h2 id="learn-emergency-title" className="learn-section__title">
                {EMERGENCY.title}
              </h2>

              <ul className="learn-emergency__actions">
                {EMERGENCY.actions.map((a) => (
                  <li key={a.title}>
                    {a.href ? (
                      <a
                        className="learn-emergency__link"
                        href={a.href}
                        {...(a.href.startsWith('http')
                          ? { target: '_blank', rel: 'noreferrer' }
                          : {})}
                      >
                        {a.title}
                        <Icon name="arrowUpRight" size={15} />
                      </a>
                    ) : (
                      <p className="learn-emergency__link">{a.title}</p>
                    )}
                    <p className="learn-emergency__body">{a.body}</p>
                  </li>
                ))}
              </ul>

              <p className="learn-emergency__note">{EMERGENCY.note}</p>
            </section>
          </div>
        </div>
      </div>
    </main>
  )
}
