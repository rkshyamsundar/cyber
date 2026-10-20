import { useRef } from 'react'

export default function Tabs({
  tabs,
  active,
  onChange,
  label = 'Checker input',
  idPrefix = 'checker',
}) {
  const refs = useRef([])

  function onKeyDown(event, index) {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
    event.preventDefault()
    let next = index
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length
    if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length
    if (event.key === 'Home') next = 0
    if (event.key === 'End') next = tabs.length - 1
    onChange(tabs[next].id)
    refs.current[next]?.focus()
  }

  return (
    <div
      role="tablist"
      aria-label={label}
      className="inline-flex flex-wrap gap-1 rounded-xl border border-line-strong p-1"
    >
      {tabs.map((tab, index) => {
        const selected = tab.id === active
        return (
          <button
            key={tab.id}
            ref={(node) => {
              refs.current[index] = node
            }}
            type="button"
            role="tab"
            id={`${idPrefix}-tab-${tab.id}`}
            aria-controls={`${idPrefix}-panel-${tab.id}`}
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={`inline-flex min-h-11 items-center rounded-lg px-3.5 text-sm font-semibold transition-colors ${
              selected
                ? 'bg-[var(--ink)] text-[var(--bg)]'
                : 'text-ink-soft hover:bg-[color-mix(in_srgb,var(--ink)_8%,transparent)]'
            }`}
          >
            {tab.label}
            {tab.labelHi ? (
              <span lang="hi" className="ml-1.5 font-normal opacity-80">
                · {tab.labelHi}
              </span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
