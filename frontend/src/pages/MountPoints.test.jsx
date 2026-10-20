import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Home from './Home'
import ScamChecker from './ScamChecker'

vi.mock('../sections/Hero', () => ({ default: () => <div>Hero</div> }))
vi.mock('../sections/Marquee', () => ({ default: () => <div>Marquee</div> }))
vi.mock('../sections/HowItWorks', () => ({ default: () => <div>How it works</div> }))
vi.mock('../sections/ToolsRail', () => ({ default: () => <div>Tools</div> }))
vi.mock('../sections/Impact', () => ({ default: () => <div>Impact</div> }))
vi.mock('../sections/Emergency', () => ({ default: () => <div>Emergency</div> }))
vi.mock('../sections/Finale', () => ({ default: () => <div>Finale</div> }))

describe('Scam Checker mount point', () => {
  it('keeps Home unchanged: no checker form on the home page', () => {
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>,
    )
    expect(screen.getByText('Hero')).toBeInTheDocument()
    expect(screen.queryByLabelText('Message text')).not.toBeInTheDocument()
    expect(screen.queryByText('Results appear here')).not.toBeInTheDocument()
  })

  it('renders the shared checker on /scam-checker', () => {
    render(
      <MemoryRouter>
        <ScamChecker />
      </MemoryRouter>,
    )
    expect(screen.getByLabelText('Message text')).toBeInTheDocument()
    expect(screen.getByText('Results appear here')).toBeInTheDocument()
  })
})
