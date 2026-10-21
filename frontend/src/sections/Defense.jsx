import { Link } from 'react-router-dom'
import UploadPanel from '../components/appScanner/UploadPanel'
import Icon from '../components/ui/Icon'
import { MODULES } from './data'

/**
 * 04 · THE DEFENSE — the working scanner, placed where the fear was.
 *
 * The upload panel is the real component: the same check that runs on
 * /app-scanner, wired to the same endpoint. The left column doubles as
 * the index of every tool on the site.
 */

export default function Defense() {
  return (
    <section id="tools" data-section data-label="Defense" className="section defense">
      <div className="wrap defense__stage">
        <div className="defense__intro">
          <p className="meta">The defense</p>
          <h2 className="display">Check the file before it checks you.</h2>
          <p className="lede mt-5">
            A signature, a permission list and a hash — read before anything is installed. Drop an
            APK on the right and you get a plain verdict, not a dashboard of scary numbers.
          </p>

          <ul className="defense__list mt-10">
            {MODULES.map((module) => (
              <li key={module.to}>
                <Link to={module.to} className="defense__row">
                  <span className="defense__name">
                    <Icon name={module.icon} size={17} />
                    {module.title}
                  </span>
                  <span className="defense__desc">{module.desc}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="defense__scanner">
          <UploadPanel />
        </div>
      </div>
    </section>
  )
}
