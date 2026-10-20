import Icon from '../../components/ui/Icon'
import { TRUST } from './aboutContent'

/**
 * Section 4 — privacy, limitations and who it serves.
 * One transparency block. The privacy facts, the boundaries of the tool and
 * the audience sit side by side rather than stacked, because they are three
 * views of the same honesty.
 */
export default function AboutTrust() {
  return (
    <section
      id="about-trust"
      data-section
      data-label="Transparency"
      className="about-section band-inverse"
      aria-labelledby="about-trust-title"
    >
      <div className="wrap section">
        <div className="max-w-3xl">
          <p className="meta">{TRUST.eyebrow}</p>
          <h2 id="about-trust-title" className="h-section mt-3">
            {TRUST.title}
          </h2>
        </div>

        <div className="mt-12 grid gap-12 lg:grid-cols-2">
          {/* Privacy */}
          <div>
            <h3 className="font-display text-xl text-ink">{TRUST.privacy.title}</h3>
            <p className="about-body mt-2">{TRUST.privacy.lede}</p>

            <ul className="about-rows mt-6">
              {TRUST.privacy.facts.map((f) => (
                <li key={f.title} className="about-row">
                  <span className="about-row__mark" style={{ color: 'var(--ok)' }} aria-hidden="true">
                    <Icon name="check" size={15} strokeWidth={2.4} />
                  </span>
                  <div>
                    <h4 className="about-row__title">{f.title}</h4>
                    <p className="about-row__body">{f.body}</p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="about-caveat mt-5">
              <h4 className="about-caveat__title">{TRUST.privacy.exception.title}</h4>
              <p className="about-caveat__body">{TRUST.privacy.exception.body}</p>
            </div>

            <div className="about-caveat about-caveat--gap mt-3">
              <h4 className="about-caveat__title">{TRUST.privacy.gap.title}</h4>
              <p className="about-caveat__body">{TRUST.privacy.gap.body}</p>
            </div>
          </div>

          {/* Limitations */}
          <div>
            <h3 className="font-display text-xl text-ink">{TRUST.limits.title}</h3>
            <p className="about-body mt-2">{TRUST.limits.lede}</p>

            <ul className="about-rows mt-6">
              {TRUST.limits.items.map((item) => (
                <li key={item.title} className="about-row">
                  <span className="about-row__mark" style={{ color: 'var(--ink-faint)' }} aria-hidden="true">
                    <Icon name="arrowUpRight" size={14} />
                  </span>
                  <div>
                    <h4 className="about-row__title">{item.title}</h4>
                    <p className="about-row__body">{item.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Audience */}
        <div className="mt-14 border-t border-line pt-9">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h3 className="font-display text-xl text-ink">{TRUST.audience.title}</h3>
              <p className="about-body mt-2">{TRUST.audience.lede}</p>
            </div>

            <ul className="about-rows about-rows--split lg:col-span-8">
              {TRUST.audience.groups.map((g) => (
                <li key={g.title} className="about-row">
                  <div>
                    <h4 className="about-row__title">{g.title}</h4>
                    <p className="about-row__body">{g.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <p className="about-body mt-7 max-w-3xl border-l-2 border-[var(--line-strong)] pl-5">
            <strong className="text-ink">Still ahead. </strong>
            {TRUST.audience.future}
          </p>
        </div>
      </div>
    </section>
  )
}
