import '@testing-library/jest-dom/vitest'

// Tests run deterministically against the sample mock. Live lookup is the
// production default; individual tests opt in by stubbing VITE_USE_MOCK=false.
import.meta.env.VITE_USE_MOCK = 'true'

if (!window.matchMedia) {
  window.matchMedia = (query) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
    dispatchEvent() {
      return false
    },
  })
}

if (!window.HTMLElement.prototype.scrollIntoView) {
  window.HTMLElement.prototype.scrollIntoView = () => {}
}

if (!URL.createObjectURL) {
  URL.createObjectURL = () => 'blob:preview'
}
if (!URL.revokeObjectURL) {
  URL.revokeObjectURL = () => {}
}
