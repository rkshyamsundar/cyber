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

const SECTIONS = [
  'about-intro',
  'about-why',
  'about-tools',
  'about-limits',
  'about-privacy',
  'about-sources',
  'about-emergency',
  'about-contact',
]

describe('About page structure', () => {
  it('renders exactly the eight sections, in order', () => {
    renderAbout()
    const ids = Array.from(document.querySelectorAll('[data-section]')).map((el) => el.id)
    expect(ids).toEqual(SECTIONS)
  })

  it('has one h1 and a heading for every section', () => {
    renderAbout()
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1 }).textContent).toMatch(/About IsItAScam\?/i)
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(SECTIONS.length - 1)
  })
})

describe('About page tools', () => {
  it('links all seven tools to real routes', () => {
    renderAbout()
    const section = document.getElementById('about-tools')
    const links = within(section).getAllByRole('link')
    expect(links.map((l) => l.getAttribute('href'))).toEqual([
      '/scam-checker',
      '/digital-arrest-trainer',
      '/app-scanner',
      '/pause-protect',
      '/report-scam',
      '/scam-radar',
      '/learn',
    ])
  })
})

describe('About page emergency destinations', () => {
  it('links to the real official helpline and portal', () => {
    renderAbout()
    const section = document.getElementById('about-emergency')
    const hrefs = within(section)
      .getAllByRole('link')
      .map((l) => l.getAttribute('href'))
    expect(hrefs).toContain('tel:1930')
    expect(hrefs).toContain('https://cybercrime.gov.in/')
  })

  it('makes the email links usable', () => {
    renderAbout()
    const section = document.getElementById('about-contact')
    const hrefs = within(section)
      .getAllByRole('link')
      .map((l) => l.getAttribute('href'))
    expect(hrefs.length).toBeGreaterThanOrEqual(3)
    hrefs.forEach((h) => {
      expect(h.startsWith('mailto:')).toBe(true)
      expect(h).toMatch(/subject=/)
    })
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
    expect(text).not.toMatch(/complaint (was|has been) (filed|submitted)/i)
  })

  it('states the privacy position and the Google Play exception', () => {
    renderAbout()
    const section = document.getElementById('about-privacy')
    expect(section.textContent).toMatch(/nothing you type is stored/i)
    expect(section.textContent).toMatch(/sent to Google/i)
    expect(section.textContent).toMatch(/no published privacy policy/i)
  })

  it('keeps the limitations visible', () => {
    renderAbout()
    const section = document.getElementById('about-limits')
    expect(section.textContent).toMatch(/not an official government/i)
    expect(section.textContent).toMatch(/indicators, not guarantees/i)
    expect(section.textContent).toMatch(/1930/)
  })

  it('distinguishes guidance from demonstrations', () => {
    renderAbout()
    const section = document.getElementById('about-sources')
    expect(section.textContent).toMatch(/Official guidance/)
    expect(section.textContent).toMatch(/Demonstration · unverified/)
    expect(section.textContent).toMatch(/Community submissions/)
    expect(section.textContent).toMatch(/Always verify current information through official sources/i)
  })

  it('shows the trust promise', () => {
    renderAbout()
    expect(
      screen.getByText(/We will never ask you to send money, OTPs, PINs, or personal documents\./i),
    ).toBeTruthy()
  })
})

describe('About page accessibility', () => {
  it('exposes every section as a labelled region', () => {
    renderAbout()
    expect(screen.getAllByRole('region', { name: /./ }).length).toBe(SECTIONS.length)
  })
})
