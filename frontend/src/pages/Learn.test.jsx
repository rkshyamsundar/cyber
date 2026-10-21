import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import Learn from './Learn'
import { SimpleModeProvider } from '../context/SimpleModeContext'
import { ThemeProvider } from '../context/ThemeContext'
import { LESSONS, QUIZ } from './learn/learnContent'

function renderLearn() {
  return render(
    <MemoryRouter initialEntries={[{ pathname: '/learn' }]}>
      <ThemeProvider>
        <SimpleModeProvider>
          <Learn />
        </SimpleModeProvider>
      </ThemeProvider>
    </MemoryRouter>,
  )
}

/** Match a literal option string, with regex characters escaped. */
function optionPattern(text) {
  return new RegExp(text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
}

function counterText(container) {
  return container.querySelector('.learn-quiz__count')?.textContent ?? ''
}

describe('Learn page structure', () => {
  it('keeps the five areas in order', () => {
    renderLearn()
    expect(document.getElementById('learn-title')).toBeTruthy()
    for (const id of ['phishing', 'arrest', 'apps', 'trainer', 'quiz', 'emergency']) {
      expect(document.getElementById(id)).toBeTruthy()
    }
  })

  it('keeps one h1 and a heading per lesson', () => {
    renderLearn()
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    for (const lesson of LESSONS) {
      expect(screen.getByRole('heading', { level: 2, name: lesson.title })).toBeTruthy()
    }
  })

  it('links the index to real anchors', () => {
    renderLearn()
    const hrefs = Array.from(document.querySelectorAll('.learn-index__link')).map((a) =>
      a.getAttribute('href'),
    )
    expect(hrefs).toEqual(['#phishing', '#arrest', '#apps', '#trainer', '#quiz'])
  })

  it('keeps the lesson text intact', () => {
    renderLearn()
    expect(
      screen.getByText(/Real institutions work in business days and written notices/i),
    ).toBeTruthy()
    expect(screen.getByText(/Arrests happen with warrants and local officers/i)).toBeTruthy()
    expect(screen.getAllByText(/uninstall rather than investigate/i).length).toBeGreaterThan(0)
  })

  it('points the trainer at its real route', () => {
    renderLearn()
    const link = screen.getByRole('link', { name: /Open the trainer/i })
    expect(link.getAttribute('href')).toBe('/digital-arrest-trainer')
  })

  it('links the official emergency destinations', () => {
    renderLearn()
    const section = document.getElementById('emergency')
    const hrefs = within(section)
      .getAllByRole('link')
      .map((a) => a.getAttribute('href'))
    expect(hrefs).toContain('tel:1930')
    expect(hrefs).toContain('https://cybercrime.gov.in')
  })
})

describe('Learn quiz', () => {
  it('shows the question counter and scores a correct answer', async () => {
    const user = userEvent.setup()
    const { container } = renderLearn()
    expect(counterText(container)).toMatch(/Question 1 of 5/i)

    await user.click(screen.getByRole('button', { name: optionPattern(QUIZ[0].options[1]) }))

    expect(screen.getByText(/Correct\./i)).toBeTruthy()
    expect(screen.getByText(QUIZ[0].why)).toBeTruthy()

    await user.click(screen.getByRole('button', { name: /Next question/i }))
    expect(counterText(container)).toMatch(/Question 2 of 5/i)
  })

  it('marks a wrong answer and explains it', async () => {
    const user = userEvent.setup()
    renderLearn()
    await user.click(screen.getByRole('button', { name: optionPattern(QUIZ[0].options[0]) }))
    expect(screen.getByText(/Not quite\./i)).toBeTruthy()
    expect(screen.getByText(QUIZ[0].why)).toBeTruthy()
  })

  it('finishes with the real score', async () => {
    const user = userEvent.setup()
    renderLearn()
    for (const step of QUIZ) {
      await user.click(screen.getByRole('button', { name: optionPattern(step.options[step.answer]) }))
      await user.click(screen.getByRole('button', { name: /Next question|See result/i }))
    }
    expect(screen.getByText('5')).toBeTruthy()
    expect(screen.getByText(/\/5/)).toBeTruthy()
    expect(screen.getByText(/Pattern spotter/i)).toBeTruthy()
  })
})
