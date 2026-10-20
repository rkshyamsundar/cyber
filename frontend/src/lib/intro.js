/**
 * Tiny one-shot bus so the hero knows when the preloader curtain is gone.
 * If there is no preloader (Simple Mode), the layout marks it done at once.
 */
let done = false
const subscribers = new Set()

export function markIntroDone() {
  if (done) return
  done = true
  subscribers.forEach((fn) => fn())
  subscribers.clear()
}

export function whenIntroDone(cb) {
  if (done) {
    cb()
    return () => {}
  }
  subscribers.add(cb)
  return () => subscribers.delete(cb)
}

export function isIntroDone() {
  return done
}
