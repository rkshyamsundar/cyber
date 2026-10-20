/**
 * Minimal word splitter — the lazy stand-in for GSAP SplitText.
 * Wraps each word in `.word` (overflow:hidden mask) > `.word-inner`
 * (the element GSAP animates). Preserves <br> and nested elements.
 * Text stays fully visible until GSAP moves it, so nothing is hidden
 * if JS never runs.
 */
export function splitWords(root, { className = 'word' } = {}) {
  if (!root || root.dataset.split === 'done') {
    return root ? Array.from(root.querySelectorAll('.word-inner')) : []
  }

  const inners = []

  const walk = (node) => {
    const children = Array.from(node.childNodes)
    children.forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const value = child.textContent
        if (!value || !value.trim()) return
        const frag = document.createDocumentFragment()
        value.split(/(\s+)/).forEach((part) => {
          if (part === '') return
          if (/^\s+$/.test(part)) {
            frag.appendChild(document.createTextNode(' '))
            return
          }
          const outer = document.createElement('span')
          outer.className = className
          const inner = document.createElement('span')
          inner.className = 'word-inner'
          inner.textContent = part
          outer.appendChild(inner)
          frag.appendChild(outer)
          inners.push(inner)
        })
        node.replaceChild(frag, child)
      } else if (child.nodeType === Node.ELEMENT_NODE && child.tagName !== 'BR') {
        walk(child)
      }
    })
  }

  walk(root)
  root.dataset.split = 'done'
  return inners
}
