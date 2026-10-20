import { describe, expect, it } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Navbar from './Navbar'
import { SimpleModeProvider } from '../context/SimpleModeContext'
import { ThemeProvider } from '../context/ThemeContext'

gsap.registerPlugin(ScrollTrigger)

function renderNav() {
  return render(
    <MemoryRouter initialEntries={[{ pathname: '/' }]}>
      <ThemeProvider>
        <SimpleModeProvider>
          <Navbar />
        </SimpleModeProvider>
      </ThemeProvider>
    </MemoryRouter>,
  )
}

function openTools() {
  fireEvent.click(screen.getByRole('button', { name: /^tools$/i }))
}

describe('Navbar tools dropdown', () => {
  it('drops Awareness and About from the Tools dropdown', () => {
    renderNav()
    openTools()
    const panel = screen.getByRole('button', { name: /^tools$/i }).parentElement
    expect(panel.textContent).not.toMatch(/Awareness Hub/i)
    expect(panel.textContent).not.toMatch(/About IsItAScam/i)
  })

  it('drops Scam Radar from the Tools dropdown', () => {
    renderNav()
    openTools()
    const panel = screen.getByRole('button', { name: /^tools$/i }).parentElement
    expect(panel.textContent).not.toMatch(/Scam Radar/i)
  })

  it('keeps the safety modules in the Tools dropdown', () => {
    renderNav()
    openTools()
    const panel = screen.getByRole('button', { name: /^tools$/i }).parentElement
    expect(panel.textContent).toMatch(/Scam Checker/i)
    expect(panel.textContent).toMatch(/App Safety Scanner/i)
    expect(panel.textContent).toMatch(/Digital Arrest Trainer/i)
    expect(panel.textContent).toMatch(/Pause & Protect/i)
    expect(panel.textContent).toMatch(/Report a Scam/i)
  })
})

describe('Navbar top level', () => {
  it('shows Scam Radar, Learn and About as top-level items', () => {
    renderNav()
    const nav = screen.getByRole('navigation', { name: /main/i })
    expect(nav.textContent).toMatch(/Scam Radar/i)
    expect(nav.textContent).toMatch(/Learn/i)
    expect(nav.textContent).toMatch(/About/i)
  })

  it('links About to the about page', () => {
    renderNav()
    const about = screen.getAllByRole('link', { name: /^About$/i })[0]
    expect(about.getAttribute('href')).toBe('/about')
  })
})
