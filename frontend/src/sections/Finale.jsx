import { useRef } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useSimpleMode } from '../context/SimpleModeContext'
import { splitWords } from '../lib/split'
import { EASE } from './data'

/**
 * 06 · FINALE — oversized masked line + the two calls to action.
 * The primary button is magnetic (pulled toward the cursor)
 * on pointer-fine devices; a plain link everywhere else.
 */
export default function Finale() {
  const scope = useRef(null)
  const { simpleMode } = useSimpleMode()

  useGSAP(
    () => {
      if (simpleMode) return undefined
      const q = gsap.utils.selector(scope)

      splitWords(q('.js-final-title')[0])
      gsap.from(q('.js-final-title .word-inner'), {
        yPercent: 118,
        duration: 1,
        stagger: 0.04,
        ease: EASE.out,
        scrollTrigger: { trigger: scope.current, start: 'top 78%' },
      })
      gsap.from(q('.js-final-cta, .js-final-lede'), {
        autoAlpha: 0,
        y: 24,
        duration: 0.7,
        stagger: 0.1,
        ease: EASE.softOut,
        scrollTrigger: { trigger: scope.current, start: 'top 62%' },
      })

      const magnet = q('.js-magnet')[0]
      if (magnet && window.matchMedia('(pointer: fine)').matches) {
        const xTo = gsap.quickTo(magnet, 'x', { duration: 0.32, ease: 'power3.out' })
        const yTo = gsap.quickTo(magnet, 'y', { duration: 0.32, ease: 'power3.out' })
        const onMove = (e) => {
          const r = magnet.getBoundingClientRect()
          xTo((e.clientX - (r.left + r.width / 2)) * 0.18)
          yTo((e.clientY - (r.top + r.height / 2)) * 0.18)
        }
        const onLeave = () => {
          xTo(0)
          yTo(0)
        }
        magnet.addEventListener('pointermove', onMove)
        magnet.addEventListener('pointerleave', onLeave)
        return () => {
          magnet.removeEventListener('pointermove', onMove)
          magnet.removeEventListener('pointerleave', onLeave)
        }
      }
      return undefined
    },
    { scope, dependencies: [simpleMode], revertOnUpdate: true },
  )

  return (
    <section id="finale" ref={scope} data-section data-label="Start here" className="relative">
      <div className="wrap section">
        <div className="finale__rule" />
        <p className="meta mt-8">Ready when you are</p>
        <h2 className="js-final-title display mt-5 max-w-[15ch]">
          Put a suspicious message to the test
        </h2>
        <p className="js-final-lede lede mt-6 max-w-xl">
          Open the Scam Checker and see the verdict, the matched phrases, and clear next steps.
          Nothing you check is stored.
        </p>
        <div className="js-final-cta mt-9 flex flex-wrap items-center gap-4">
          <Link to="/scam-checker" className="js-magnet btn btn-primary btn-lg">
            Open Scam Checker
          </Link>
          <a href="#emergency" className="btn btn-outline btn-lg">
            Emergency help
          </a>
        </div>
      </div>
    </section>
  )
}
