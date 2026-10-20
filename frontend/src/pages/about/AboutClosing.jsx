import { useState, useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useSimpleMode } from '../../context/SimpleModeContext'
import { prefersReducedMotion } from '../../hooks/useReveal'
import Icon from '../../components/ui/Icon'
import { Button } from '../../components/ui/kit'
import { CLOSING } from './aboutContent'

/**
 * Section 5 — closing call to action, with the feedback block folded in.
 * Understated, distinct from the global footer, and it never pretends to
 * file anything.
 */
export default function AboutClosing() {
  const scope = useRef(null)
  const { simpleMode } = useSimpleMode()

  const [what, setWhat] = useState('')
  const [improve, setImprove] = useState('')
  const [copied, setCopied] = useState('')

  useGSAP(
    () => {
      if (simpleMode || prefersReducedMotion()) return undefined

      const q = gsap.utils.selector(scope)
      const tl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        scrollTrigger: { trigger: scope.current, start: 'top 74%' },
      })

      tl.from(q('.about-closing__title'), { opacity: 0, y: 24, duration: 0.8 })
        .from(q('.about-closing__body'), { opacity: 0, y: 16, duration: 0.7 }, 0.12)
        .from(q('.about-closing__actions'), { opacity: 0, y: 12, duration: 0.6 }, 0.24)
        .from(q('.about-closing__foot'), { opacity: 0, duration: 0.6 }, 0.36)

      return () => tl.kill()
    },
    { scope, dependencies: [simpleMode] },
  )

  async function copyFeedback() {
    const fb = CLOSING.feedback
    if (!what.trim() && !improve.trim()) {
      setCopied(fb.empty)
      return
    }
    const text = [
      'IsItAScam? — feedback',
      `Worked well: ${what.trim() || '(not given)'}`,
      `Could be better: ${improve.trim() || '(not given)'}`,
    ].join('\n')
    try {
      await navigator.clipboard.writeText(text)
      setCopied(fb.done)
    } catch {
      setCopied(fb.failed)
    }
  }

  const fb = CLOSING.feedback

  return (
    <section
      id="about-closing"
      data-section
      data-label="Check it"
      className="about-closing band-inverse"
      aria-labelledby="about-closing-title"
      ref={scope}
    >
      <div className="about-closing__aura" aria-hidden="true" />

      <div className="wrap section relative">
        <div className="text-center">
          <p className="meta">{CLOSING.eyebrow}</p>
          <h2 id="about-closing-title" className="about-closing__title mx-auto mt-4 max-w-4xl">
            {CLOSING.title}
          </h2>
          <p className="about-lede about-closing__body mx-auto mt-5">
            {CLOSING.body}
          </p>

          <div className="about-closing__actions mt-8 flex flex-wrap items-center justify-center gap-3">
            {CLOSING.actions.map((a) => (
              <Button
                key={a.to}
                to={a.to}
                variant={a.variant === 'primary' ? 'primary' : 'secondary'}
                size="lg"
              >
                {a.label}
                {a.variant === 'primary' ? <Icon name="arrowRight" size={16} /> : null}
              </Button>
            ))}
          </div>

          <p className="about-closing__foot mt-7 font-mono text-xs leading-relaxed text-ink-faint">
            {CLOSING.footnote}
          </p>
        </div>

        {/* Feedback — the site footer links to /about#feedback */}
        <div
          id="feedback"
          className="about-feedback mt-14 scroll-mt-24"
          aria-labelledby="about-feedback-title"
        >
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h3 id="about-feedback-title" className="font-display text-lg text-ink">
                {fb.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{fb.body}</p>
            </div>

            <div className="lg:col-span-8">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="fb-good" className="label">
                    {fb.goodLabel}
                  </label>
                  <textarea
                    id="fb-good"
                    rows={2}
                    value={what}
                    onChange={(e) => setWhat(e.target.value)}
                    placeholder={fb.goodPlaceholder}
                    className="field mt-1.5"
                  />
                </div>
                <div>
                  <label htmlFor="fb-better" className="label">
                    {fb.betterLabel}
                  </label>
                  <textarea
                    id="fb-better"
                    rows={2}
                    value={improve}
                    onChange={(e) => setImprove(e.target.value)}
                    placeholder={fb.betterPlaceholder}
                    className="field mt-1.5"
                  />
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-4">
                <Button type="button" size="sm" onClick={copyFeedback}>
                  <Icon name="copy" size={15} />
                  {fb.button}
                </Button>
                {copied ? (
                  <p role="status" className="text-sm text-ink-soft">
                    {copied}
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
