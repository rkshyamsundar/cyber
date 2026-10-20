import { useState, useRef } from 'react'
import { useSimpleMode } from '../context/SimpleModeContext'
import Icon from '../components/ui/Icon'

function useSafeSimpleMode() {
  const ctx = useSimpleMode()
  return ctx?.simpleMode ?? false
}

/**
 * Bank helpline combobox: type-ahead with fuzzy matching on bank name and
 * aliases, keyboard + screen-reader support, and a manual-entry option that
 * lives inside the listbox so exactly one selected state is ever visible.
 */
export default function BankHelplineSearch({
  banks = [],
  onSelect,
  showCallButton = true,
}) {
  const [query, setQuery] = useState('')
  const [selectedBank, setSelectedBank] = useState(null)
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef(null)
  const simpleMode = useSafeSimpleMode()

  // Derived during render - no effect, no debounce timer.
  const needle = query.trim().toLowerCase()
  const filteredBanks = banks.filter((bank) => {
    if (!needle) return true
    const nameMatch = bank.name.toLowerCase().includes(needle)
    const aliasMatch = bank.aliases?.some((alias) =>
      alias.toLowerCase().includes(needle),
    )
    return nameMatch || aliasMatch
  })

  const showFriendlyState =
    Boolean(selectedBank) && !selectedBank.helpline_247
  const callNumber = selectedBank?.helpline_247 || null

  function handleInputChange(e) {
    const value = e.target.value
    setQuery(value)
    setIsOpen(true)
    setActiveIndex(0)
  }

  function commit(bank) {
    setSelectedBank(bank)
    setIsOpen(false)
    setQuery(bank ? bank.name : '')
    onSelect?.(bank)
  }

  function handleKeyDown(e) {
    if (e.key === 'Escape') {
      setIsOpen(false)
      setQuery('')
      inputRef.current?.focus()
      e.preventDefault()
      return
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      if (!filteredBanks.length) return
      const delta = e.key === 'ArrowDown' ? 1 : -1
      const next = (activeIndex + delta + filteredBanks.length) % filteredBanks.length
      setActiveIndex(next)
      setSelectedBank(filteredBanks[next])
      return
    }
    if (e.key === 'Enter') {
      e.preventDefault()
      if (selectedBank) commit(selectedBank)
      else setIsOpen(false)
    }
  }

  return (
    <div className="relative w-full">
      <div
        role="combobox"
        aria-expanded={isOpen}
        aria-autocomplete="list"
        aria-controls="bank-helpline-list"
        aria-haspopup="listbox"
        className="relative w-full rounded-md border border-line-strong bg-[var(--bg-deep)] px-3 py-2 focus-within:border-[var(--emphasis)] focus-within:ring-1 focus-within:ring-[var(--emphasis)]"
      >
        <input
          type="text"
          role="searchbox"
          aria-label="Search bank by name or alias"
          placeholder="Type bank name (e.g. SBI, HDFC, ICICI)..."
          value={query}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsOpen(true)}
          disabled={simpleMode}
          className="w-full bg-transparent py-1 pr-8 text-sm text-ink shadow-none"
          autoComplete="off"
        />
        <Icon
          name="chevronDown"
          size={14}
          className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-0.5 text-ink-soft"
        />

        {isOpen && (
          <div
            id="bank-helpline-list"
            role="listbox"
            aria-label="Bank helpline results"
            className="absolute left-0 top-full z-30 mt-1 max-h-64 w-full overflow-y-auto rounded-md border border-line-strong bg-[var(--bg-deep)] shadow-lg"
          >
            {filteredBanks.map((bank, i) => {
              const isSelected = selectedBank?.id === bank.id
              return (
                <div
                  key={bank.id}
                  role="option"
                  aria-selected={isSelected}
                  tabIndex={-1}
                  onMouseEnter={() => setActiveIndex(i)}
                  onClick={() => commit(bank)}
                  className={`cursor-pointer select-none px-3 py-2 text-sm ${
                    i === activeIndex
                      ? 'bg-[var(--emphasis)] text-ink'
                      : 'text-ink-soft'
                  }`}
                >
                  <span className="font-medium">{bank.name}</span>
                  {bank.aliases?.length > 0 ? (
                    <span className="ml-2 text-xs opacity-70">
                      ({bank.aliases.join(', ')})
                    </span>
                  ) : null}
                </div>
              )
            })}
            {filteredBanks.length === 0 ? (
              <p className="px-3 py-2 text-sm text-ink-soft">No banks found</p>
            ) : null}
            {/* Manual entry is an option inside the listbox, never a separate
                panel, so the combobox shows exactly one selected state. */}
            <div
              role="option"
              aria-selected={false}
              tabIndex={-1}
              onClick={() => commit(null)}
              className="cursor-pointer select-none border-t border-line-strong px-3 py-2 text-sm text-ink-soft hover:bg-[color-mix(in_srgb,var(--emphasis)_8%,transparent)]"
            >
              My bank isn&rsquo;t listed
            </div>
          </div>
        )}
      </div>

      {/* Friendly state when the dataset has no number for this bank */}
      {showFriendlyState ? (
        <p role="status" className="mt-2 text-sm text-ink-soft">
          The helpline number for this bank will appear here once the data is
          connected. For now, call the number on the back of your debit/credit card or
          on your bank&rsquo;s official website.
        </p>
      ) : null}

      {/* Call button: only active when the data actually has a number */}
      {showCallButton && selectedBank ? (
        <div className="mt-3">
          {callNumber ? (
            <a
              href={`tel:${callNumber.replace(/[^\d+]/g, '')}`}
              className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[var(--emphasis)] px-4 py-2 text-sm font-semibold text-ink hover:opacity-90"
            >
              Call {callNumber}
            </a>
          ) : (
            <button
              type="button"
              disabled
              aria-disabled="true"
              className="inline-flex min-h-[44px] cursor-not-allowed items-center justify-center rounded-md bg-[color-mix(in_srgb,var(--ink)_12%,transparent)] px-4 py-2 text-sm font-semibold text-ink-soft opacity-60"
            >
              Call helpline
            </button>
          )}
        </div>
      ) : null}
    </div>
  )
}
