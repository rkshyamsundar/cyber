import { describe, expect, it } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import ReportScam from './ReportScam'

function renderPage() {
  return render(
    <MemoryRouter initialEntries={[{ pathname: '/report-scam' }]}>
      <ReportScam />
    </MemoryRouter>,
  )
}

describe('Report a Scam tab bar', () => {
  it('renders the three tabs with a tablist', () => {
    renderPage()
    expect(screen.getByRole('tablist', { name: /report sections/i })).toBeTruthy()
    expect(screen.getAllByRole('tab')).toHaveLength(3)
  })

  it('shows Emergency Helplines first with the 1930 call link', () => {
    renderPage()
    const [first] = screen.getAllByRole('tab')
    expect(first.getAttribute('aria-selected')).toBe('true')
    expect(first.textContent).toMatch(/Emergency Helplines/i)
    const call = screen.getByRole('link', { name: /call 1930 now/i })
    expect(call.getAttribute('href')).toBe('tel:1930')
  })

  it('switches panels on click', () => {
    renderPage()
    fireEvent.click(screen.getByRole('tab', { name: /step-by-step guide/i }))
    expect(screen.getByText(/golden hour protocol/i)).toBeTruthy()
    expect(
      screen.getByRole('tab', { name: /step-by-step guide/i }).getAttribute('aria-selected'),
    ).toBe('true')
  })

  it('switches panels with arrow keys', () => {
    renderPage()
    const first = screen.getAllByRole('tab')[0]
    first.focus()
    fireEvent.keyDown(screen.getByRole('tablist'), { key: 'ArrowRight' })
    expect(
      screen.getByRole('tab', { name: /step-by-step guide/i }).getAttribute('aria-selected'),
    ).toBe('true')
  })

  it('links every tab to a panel', () => {
    renderPage()
    screen.getAllByRole('tab').forEach((tab) => {
      const panelId = tab.getAttribute('aria-controls')
      expect(panelId).toBeTruthy()
      expect(document.getElementById(panelId)).toBeTruthy()
    })
  })

  it('reaches the incident form on the third tab', () => {
    renderPage()
    fireEvent.click(screen.getByRole('tab', { name: /file incident & download/i }))
    expect(screen.getByLabelText(/What happened/i)).toBeTruthy()
    expect(screen.getByLabelText(/NCRP Acknowledgement Number/i)).toBeTruthy()
    expect(screen.getByLabelText(/Amount lost/i)).toBeTruthy()
  })
})

describe('Report a Scam exports', () => {
  it('offers a bank and a police download', () => {
    renderPage()
    fireEvent.click(screen.getByRole('tab', { name: /file incident & download/i }))
    expect(screen.getByText(/Download Report for Bank/i)).toBeTruthy()
    expect(screen.getByText(/Download Report for Police Station/i)).toBeTruthy()
  })
})

describe('Report a Scam safety copy', () => {
  it('keeps the "never call a number from a message" warning', () => {
    renderPage()
    expect(
      screen.getByText(/Never call a number from a message or an ad/i),
    ).toBeTruthy()
  })

  it('keeps the "does not submit" notice', () => {
    renderPage()
    expect(
      screen.getByText(/Preparing a report here does not submit it/i),
    ).toBeTruthy()
  })
})
