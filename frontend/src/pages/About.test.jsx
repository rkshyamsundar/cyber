import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import About from './About'
import { SimpleModeProvider } from '../context/SimpleModeContext'
import { ThemeProvider } from '../context/ThemeContext'

function renderAbout() {
  return render(
    <MemoryRouter initialEntries={[{ pathname: '/about' }]}>
      <ThemeProvider>
        <SimpleModeProvider>
          <About />
        </SimpleModeProvider>
      </ThemeProvider>
    </MemoryRouter>,
  )
}

describe('About page structure', () => {
  it('renders the mission hero with the agreed headline', () => {
    renderAbout()
    const h1 = screen.getByRole('heading', { level: 1 })
    expect(h1.textContent).toMatch(/Trust should be earned/i)
    expect(h1.textContent).toMatch(/Safety should be accessible/i)
  })

  it('has exactly one h1 and a sensible heading order', () => {
    renderAbout()
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getAllByRole('heading', { level: 2 }).length).toBeGreaterThanOrEqual(4)
  })

  it('is built from five sections', () => {
    renderAbout()
    for (const id of [
      'about-hero',
      'about-problem',
      'about-help',
      'about-trust',
      'about-closing',
    ]) {
      expect(document.getElementById(id)).toBeTruthy()
    }
    expect(document.querySelectorAll('[data-section]')).toHaveLength(5)
  })

  it('keeps the feedback anchor the footer links to', () => {
    renderAbout()
    expect(document.getElementById('feedback')).toBeTruthy()
    expect(screen.getByLabelText(/What worked/i)).toBeTruthy()
    expect(screen.getByLabelText(/What could be better/i)).toBeTruthy()
  })
})

describe('About page calls to action', () => {
  it('links the hero to the Scam Checker and the guides', () => {
    renderAbout()
    const hero = document.getElementById('about-hero')
    const hrefs = within(hero)
      .getAllByRole('link')
      .map((l) => l.getAttribute('href'))
    expect(hrefs).toContain('/scam-checker')
    expect(hrefs).toContain('/learn')
  })

  it('links every capability to a real route', () => {
    renderAbout()
    const section = document.getElementById('about-help')
    const links = within(section).getAllByRole('link')
    expect(links.length).toBeGreaterThanOrEqual(7)
    links.forEach((l) => {
      expect(l.getAttribute('href')).toMatch(/^\//)
    })
  })

  it('links the closing section to the checker, guides and report builder', () => {
    renderAbout()
    const closing = document.getElementById('about-closing')
    const hrefs = within(closing)
      .getAllByRole('link')
      .map((l) => l.getAttribute('href'))
    expect(hrefs).toContain('/scam-checker')
    expect(hrefs).toContain('/learn')
    expect(hrefs).toContain('/report-scam')
  })
})

describe('About page claims stay honest', () => {
  it('does not claim machine learning or AI detection', () => {
    renderAbout()
    const text = document.body.textContent
    expect(text).not.toMatch(/machine learning/i)
    expect(text).not.toMatch(/\bAI[- ]powered\b/i)
    expect(text).not.toMatch(/artificial intelligence/i)
  })

  it('does not claim the scanner inspects installed apps', () => {
    renderAbout()
    const text = document.body.textContent
    expect(text).not.toMatch(/inspects? (the )?installed app/i)
    expect(text).not.toMatch(/detects every/i)
  })

  it('does not claim a complaint is filed automatically', () => {
    renderAbout()
    const text = document.body.textContent
    expect(text).not.toMatch(/files (a|the) complaint for you/i)
    expect(text).not.toMatch(/automatically (files|reports|submits)/i)
  })

  it('states that nothing is stored and flags the one exception', () => {
    renderAbout()
    const text = document.body.textContent
    expect(text).toMatch(/never written to disk/i)
    expect(text).toMatch(/sent to Google/i)
  })

  it('keeps the privacy gap and the limitations visible', () => {
    renderAbout()
    const section = document.getElementById('about-trust')
    expect(section.textContent).toMatch(/no published privacy policy/i)
    expect(section.textContent).toMatch(/not proof/i)
    expect(section.textContent).toMatch(/not a guarantee/i)
  })

  it('carries the PO5 / PO6 / SDG16 mapping', () => {
    renderAbout()
    const text = document.body.textContent
    expect(text).toMatch(/PO5/)
    expect(text).toMatch(/PO6/)
    expect(text).toMatch(/SDG 16/)
  })
})

describe('About page accessibility', () => {
  it('labels the hero visual as an image', () => {
    renderAbout()
    expect(screen.getByRole('img', { name: /resolving into/i })).toBeTruthy()
  })

  it('exposes every section as a labelled region', () => {
    renderAbout()
    expect(screen.getAllByRole('region', { name: /./ }).length).toBeGreaterThanOrEqual(4)
  })
})
