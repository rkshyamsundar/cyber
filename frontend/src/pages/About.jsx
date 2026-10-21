import { Link } from 'react-router-dom'
import Icon from '../components/ui/Icon'
import { StatusPill } from '../components/ui/kit'
import {
  CONTACT,
  EMERGENCY,
  INTRO,
  LIMITS,
  PRIVACY,
  SOURCES,
  TEAM_EMAIL,
  TOOLS,
  WHY,
} from './about/aboutContent'
import './about/about.css'

/**
 * About — the project information page for IsItAScam?.
 *
 * Eight sections, in this order: what this is, why we built it, the seven
 * tools, what it does not do, privacy, where the information comes from, the
 * emergency strip, contact.
 *
 * Scope: this page only. It reads the shared tokens and components so it
 * belongs to the same product, but it changes no shared component, token or
 * route. Nothing is hidden behind a scroll animation: every heading is
 * readable the moment the page loads.
 */
export default function About() {
  return (
    <main className="about-page">
      {/* 1 · What this is */}
      <section
        id="about-intro"
        data-section
        data-label="What this is"
        className="about-section"
        aria-labelledby="about-intro-title"
      >
        <div className="wrap about-band">
          <p className="meta">{INTRO.eyebrow}</p>
          <h1 id="about-intro-title" className="about-h1 mt-3">
            {INTRO.title}
          </h1>
          <p className="about-lede mt-4">{INTRO.lede}</p>
          <ul className="about-facts mt-6">
            {INTRO.facts.map((f) => (
              <li key={f} className="about-fact">
                {f}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 2 · Why we built it */}
      <section
        id="about-why"
        data-section
        data-label="Why we built it"
        className="about-section"
        aria-labelledby="about-why-title"
      >
        <div className="wrap about-band">
          <div className="about-col">
            <p className="meta">{WHY.eyebrow}</p>
            <h2 id="about-why-title" className="about-h2 mt-3">
              {WHY.title}
            </h2>
            <p className="about-body mt-4">{WHY.body}</p>
          </div>
        </div>
      </section>

      {/* 3 · The seven tools */}
      <section
        id="about-tools"
        data-section
        data-label="The seven tools"
        className="about-section"
        aria-labelledby="about-tools-title"
      >
        <div className="wrap about-band">
          <div className="about-col">
            <p className="meta">{TOOLS.eyebrow}</p>
            <h2 id="about-tools-title" className="about-h2 mt-3">
              {TOOLS.title}
            </h2>
            <p className="about-body mt-3">{TOOLS.lede}</p>
          </div>

          <ul className="about-tools mt-8">
            {TOOLS.items.map((tool, i) => (
              <li
                key={tool.to}
                className={`about-tool${i === TOOLS.items.length - 1 ? ' about-tool--wide' : ''}`}
              >
                <div className="about-tool__top">
                  <span className="about-tool__icon" aria-hidden="true">
                    <Icon name={tool.icon} size={17} />
                  </span>
                  <h3 className="about-tool__title">
                    <Link to={tool.to} className="about-tool__link">
                      {tool.title}
                    </Link>
                  </h3>
                  <StatusPill tone={tool.status === 'live' ? 'ok' : tool.status === 'limited' ? 'warn' : 'neutral'}>
                    {TOOLS.statusLabel[tool.status]}
                  </StatusPill>
                </div>
                <p className="about-tool__body">{tool.body}</p>
                <p className="about-tool__note">{tool.note}</p>
                <span className="about-tool__go" aria-hidden="true">
                  Open
                  <Icon name="arrowRight" size={13} />
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 4 · What it does NOT do */}
      <section
        id="about-limits"
        data-section
        data-label="What it does not do"
        className="about-section"
        aria-labelledby="about-limits-title"
      >
        <div className="wrap about-band">
          <div className="about-col">
            <p className="meta">{LIMITS.eyebrow}</p>
            <h2 id="about-limits-title" className="about-h2 mt-3">
              {LIMITS.title}
            </h2>
          </div>

          <ul className="about-limits mt-6">
            {LIMITS.items.map((item) => (
              <li key={item} className="about-limit">
                <span className="about-limit__mark" aria-hidden="true">
                  <Icon name="alert" size={15} strokeWidth={2} />
                </span>
                <p>{item}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 5 · Privacy */}
      <section
        id="about-privacy"
        data-section
        data-label="Privacy"
        className="about-section"
        aria-labelledby="about-privacy-title"
      >
        <div className="wrap about-band">
          <div className="about-col">
            <p className="meta">{PRIVACY.eyebrow}</p>
            <h2 id="about-privacy-title" className="about-h2 mt-3">
              {PRIVACY.title}
            </h2>
            <p className="about-body mt-3">{PRIVACY.lede}</p>
          </div>

          <ul className="about-rows mt-7">
            {PRIVACY.facts.map((f) => (
              <li key={f.title} className="about-row">
                <span className="about-row__mark" aria-hidden="true">
                  <Icon name="check" size={15} strokeWidth={2.4} />
                </span>
                <div>
                  <h3 className="about-row__title">{f.title}</h3>
                  <p className="about-row__body">{f.body}</p>
                </div>
              </li>
            ))}
          </ul>

          <p className="about-gap mt-6">{PRIVACY.gap}</p>
        </div>
      </section>

      {/* 6 · Where our information comes from */}
      <section
        id="about-sources"
        data-section
        data-label="Where our information comes from"
        className="about-section"
        aria-labelledby="about-sources-title"
      >
        <div className="wrap about-band">
          <div className="about-col">
            <p className="meta">{SOURCES.eyebrow}</p>
            <h2 id="about-sources-title" className="about-h2 mt-3">
              {SOURCES.title}
            </h2>
            <p className="about-body mt-3">{SOURCES.lede}</p>
          </div>

          <ul className="about-sources mt-7">
            {SOURCES.kinds.map((k) => (
              <li key={k.label} className="about-source">
                <StatusPill tone={k.tone}>{k.label}</StatusPill>
                <p className="about-source__body">{k.body}</p>
              </li>
            ))}
          </ul>

          <div className="about-notice mt-6">
            <p>{SOURCES.notice}</p>
            <p className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
              <a
                className="tlink font-semibold"
                href="https://cybercrime.gov.in/"
                target="_blank"
                rel="noreferrer"
              >
                cybercrime.gov.in
                <Icon name="external" size={13} className="ml-1 inline-block" />
              </a>
              <a className="tlink font-semibold" href="tel:1930">
                Call 1930
              </a>
            </p>
          </div>
        </div>
      </section>

      {/* 7 · Emergency strip */}
      <section
        id="about-emergency"
        data-section
        data-label="If money has already moved"
        className="about-section band-inverse"
        aria-labelledby="about-emergency-title"
      >
        <div className="wrap about-band">
          <div className="about-col">
            <p className="meta">{EMERGENCY.eyebrow}</p>
            <h2 id="about-emergency-title" className="about-h2 mt-3">
              {EMERGENCY.title}
            </h2>
            <p className="about-body mt-3">{EMERGENCY.note}</p>
          </div>

          <ul className="about-emergency mt-8">
            {EMERGENCY.actions.map((a) => (
              <li key={a.title} className="about-emergency__item">
                {a.href ? (
                  <a
                    className="about-emergency__link"
                    href={a.href}
                    {...(a.href.startsWith('http')
                      ? { target: '_blank', rel: 'noreferrer' }
                      : {})}
                  >
                    {a.title}
                    <Icon name="arrowUpRight" size={14} />
                  </a>
                ) : (
                  <p className="about-emergency__link about-emergency__link--static">
                    {a.title}
                  </p>
                )}
                <p className="about-emergency__body">{a.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 8 · Contact and feedback */}
      <section
        id="about-contact"
        data-section
        data-label="Contact and feedback"
        className="about-section scroll-mt-24"
        aria-labelledby="about-contact-title"
      >
        <div className="wrap about-band">
          <div className="about-col">
            <p className="meta">{CONTACT.eyebrow}</p>
            <h2 id="about-contact-title" className="about-h2 mt-3">
              {CONTACT.title}
            </h2>
          </div>

          <ul className="about-contact mt-7">
            {CONTACT.items.map((c) => (
              <li key={c.label} className="about-contact__item">
                <h3 className="about-row__title">{c.label}</h3>
                <p className="about-row__body">{c.body}</p>
                <a className="about-contact__link" href={c.href}>
                  {c.cta}
                  <Icon name="arrowUpRight" size={14} />
                </a>
              </li>
            ))}
          </ul>

          <div className="about-trust mt-8">
            <span className="about-trust__mark" aria-hidden="true">
              <Icon name="lock" size={18} />
            </span>
            <p className="about-trust__text">{CONTACT.trust}</p>
          </div>

          <p className="about-row__body mt-5">
            Shared team mailbox: <span className="about-todo">{TEAM_EMAIL}</span>
          </p>
        </div>
      </section>

    </main>
  )
}
