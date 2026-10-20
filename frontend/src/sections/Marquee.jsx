import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { useSimpleMode } from '../context/SimpleModeContext'

/**
 * Velocity-reactive marquee: a constant loop whose speed and skew
 * react to how fast the page is scrolling. Decorative, so aria-hidden.
 */
export default function Marquee() {
  const scope = useRef(null)
  const { simpleMode } = useSimpleMode()

  useGSAP(
    () => {
      if (simpleMode) return undefined
      const track = scope.current.querySelector('.marquee__track')
      const loop = gsap.to(track, { xPercent: -50, duration: 26, ease: 'none', repeat: -1 })
      const skewSetter = gsap.quickSetter(track, 'skewX', 'deg')
      const proxy = { skew: 0 }

      const trigger = ScrollTrigger.create({
        onUpdate: (self) => {
          const skew = gsap.utils.clamp(-14, 14, self.getVelocity() / -55)
          if (Math.abs(skew) > Math.abs(proxy.skew)) {
            proxy.skew = skew
            gsap.to(proxy, {
              skew: 0,
              duration: 0.8,
              ease: 'power3',
              overwrite: true,
              onUpdate: () => skewSetter(proxy.skew),
            })
          }
          loop.timeScale(1 + gsap.utils.clamp(0, 5, Math.abs(self.getVelocity()) / 900))
        },
      })

      return () => {
        loop.kill()
        trigger.kill()
      }
    },
    { scope, dependencies: [simpleMode] },
  )

  return (
    <div ref={scope} className="marquee border-y border-line py-6" aria-hidden="true">
      <div className="marquee__track">
        {[0, 1].map((k) => (
          <div key={k} className="marquee__item">
            <span>Trust Nothing. Verify Everything.</span>
            <span className="marquee__star">✳</span>
            <span>Trust Nothing. Verify Everything.</span>
            <span className="marquee__star">✳</span>
          </div>
        ))}
      </div>
    </div>
  )
}
