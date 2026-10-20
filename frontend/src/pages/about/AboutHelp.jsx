import { Link } from 'react-router-dom'
import Icon from '../../components/ui/Icon'
import { HELP } from './aboutContent'

/**
 * Section 3 — how IsItAScam? helps.
 * The tools grouped by purpose, then the check itself, explained briefly.
 */
export default function AboutHelp() {
  return (
    <section
      id="about-help"
      data-section
      data-label="How it helps"
      className="about-section wrap section"
      aria-labelledby="about-help-title"
    >
      <div className="max-w-3xl">
        <p className="meta">{HELP.eyebrow}</p>
        <h2 id="about-help-title" className="h-section mt-3 text-ink">
          {HELP.title}
        </h2>
        <p className="about-body mt-4">{HELP.intro}</p>
      </div>

      <div className="mt-11">
        {HELP.groups.map((group) => (
          <div key={group.group} className="about-group">
            <div className="about-group__head">
              <h3 className="about-group__name">{group.group}</h3>
            </div>

            <div className="about-items">
              {group.items.map((item) => (
                <Link key={item.to + item.title} to={item.to} className="about-item">
                  <div className="about-item__top">
                    <span className="about-item__icon">
                      <Icon name={item.icon} size={17} />
                    </span>
                    <h4 className="about-item__title">{item.title}</h4>
                    <span className={`about-tag about-tag--${item.status}`}>
                      {HELP.statusLabel[item.status]}
                    </span>
                  </div>

                  <p className="about-item__body">{item.body}</p>

                  <span className="about-item__go">
                    Open
                    <Icon name="arrowRight" size={13} />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* How a safety check works */}
      <div className="mt-16">
        <div className="max-w-2xl">
          <p className="meta">Under the hood</p>
          <h3 className="mt-2 font-display text-2xl text-ink sm:text-3xl">
            {HELP.flow.title}
          </h3>
          <p className="about-body mt-3">{HELP.flow.lede}</p>
        </div>

        <ol className="about-flow mt-10">
          {HELP.flow.steps.map((s) => (
            <li key={s.step} className="about-flow__step">
              <p className="about-flow__num">{s.step}</p>
              <h4 className="about-flow__title">{s.title}</h4>
              <p className="about-flow__body">{s.body}</p>
            </li>
          ))}
        </ol>

        <ul className="about-notes mt-12">
          {HELP.flow.notes.map((n) => (
            <li key={n.title} className="about-note">
              <h4 className="about-note__title">{n.title}</h4>
              <p className="about-note__body">{n.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
