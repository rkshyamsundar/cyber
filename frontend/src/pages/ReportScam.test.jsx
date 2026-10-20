import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import ReportScam from './ReportScam'

function renderWithPrefill(prefill) {
  return render(
    <MemoryRouter initialEntries={[{ pathname: '/report-scam', state: { prefill } }]}>
      <ReportScam />
    </MemoryRouter>,
  )
}

describe('Report a Scam prefill', () => {
  it('prefills verdict and signals without the message by default', () => {
    renderWithPrefill({
      verdict: 'Dangerous',
      score: 100,
      signals: ['Uses digital-arrest scripting', 'Demands money'],
      message: '',
    })
    const box = screen.getByLabelText(/What happened/i)
    expect(box.value).toMatch(/Dangerous/)
    expect(box.value).toMatch(/Uses digital-arrest scripting/)
    expect(box.value).not.toContain('Message:\n')
  })

  it('includes the message only when it was opted in', () => {
    renderWithPrefill({
      verdict: 'Dangerous',
      score: 100,
      signals: ['Uses digital-arrest scripting'],
      message: 'This is CBI. Transfer Rs 50,000.',
    })
    expect(screen.getByLabelText(/What happened/i).value).toContain(
      'This is CBI. Transfer Rs 50,000.',
    )
  })
})
