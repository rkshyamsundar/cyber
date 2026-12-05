import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import ScamCheckerTool from './ScamCheckerTool'
import { checkMessage } from '../api'
import { mockCheck } from '../lib/mock'

vi.mock('../api', () => ({
  checkMessage: vi.fn(),
  checkMessageAI: vi.fn().mockResolvedValue(null),
  extractScreenshot: vi.fn(),
  isMockMode: () => true,
}))

function renderTool() {
  return render(
    <MemoryRouter>
      <ScamCheckerTool />
    </MemoryRouter>,
  )
}

beforeEach(() => {
  vi.clearAllMocks()
  vi.stubEnv('VITE_FF_HINDI', 'true')
  vi.stubEnv('VITE_FF_QR', 'true')
})

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('flagged checker features', () => {
  it('switches result copy to Hindi when the flag is on', async () => {
    checkMessage.mockImplementation(async ({ text, url }) => mockCheck({ text, url }))
    renderTool()
    const box = screen.getByLabelText('Message text')
    fireEvent.change(box, { target: { value: 'This is CBI. Transfer Rs 50,000 immediately.' } })
    fireEvent.submit(box.closest('form'))
    await screen.findByRole('heading', { name: 'Dangerous' })

    await userEvent.selectOptions(screen.getByLabelText('Result language'), 'hi')
    expect(screen.getByRole('heading', { name: 'खतरनाक' })).toBeInTheDocument()
    expect(screen.getAllByText(/तुरंत कार्रवाई/).length).toBeGreaterThan(0)
    expect(screen.getByText(/जवाब न दें/)).toBeInTheDocument()
  })

  it('shows a local-only history strip without message bodies', async () => {
    checkMessage.mockImplementation(async ({ text, url }) => mockCheck({ text, url }))
    renderTool()
    const box = screen.getByLabelText('Message text')
    fireEvent.change(box, { target: { value: 'SBI KYC: update now at sbi-kyc.xyz/login' } })
    fireEvent.submit(box.closest('form'))
    await screen.findByRole('heading', { name: 'Dangerous' })
    expect(screen.getByRole('heading', { name: 'Check another' })).toBeInTheDocument()
    expect(screen.getByText(/No message bodies are kept/)).toBeInTheDocument()
  })

  it('opens the QR tab and explains missing browser support', async () => {
    renderTool()
    await userEvent.click(screen.getByRole('tab', { name: 'Scan QR' }))
    expect(screen.getByLabelText('Upload a QR image')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Use camera' })).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Upload a QR image'), {
      target: { files: [new File(['x'], 'qr.png', { type: 'image/png' })] },
    })
    expect(await screen.findByRole('alert')).toHaveTextContent(/not supported/i)
  })
})
