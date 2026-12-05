import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import ScamCheckerTool from './ScamCheckerTool'
import { checkMessage, extractScreenshot } from '../api'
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

function typeMessage(value) {
  const box = screen.getByLabelText('Message text')
  fireEvent.change(box, { target: { value } })
  return box
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('Scam Checker tabs and upload', () => {
  it('opens on the unchanged Paste Message tab', () => {
    renderTool()
    expect(screen.getByRole('tab', { name: 'Paste Message' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(screen.getByLabelText('Message text')).toHaveValue('')
    expect(screen.getByLabelText('Link (optional)')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Check now' })).toBeInTheDocument()
    expect(screen.getByText('Results appear here')).toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Try an example' })).toBeInTheDocument()
  })

  it('switches tabs with the keyboard and keeps the form state', async () => {
    const user = userEvent.setup()
    renderTool()
    const paste = screen.getByRole('tab', { name: 'Paste Message' })
    paste.focus()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: 'Check Link' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(screen.getByLabelText('Link to check')).toBeInTheDocument()
    await user.click(screen.getByRole('tab', { name: 'Upload Screenshot' }))
    expect(screen.getByRole('group', { name: 'Screenshot upload' })).toBeInTheDocument()
    expect(screen.queryByLabelText('Message text')).not.toBeInTheDocument()
    await user.click(screen.getByRole('tab', { name: 'Paste Message' }))
    expect(screen.getByLabelText('Message text')).toBeInTheDocument()
  })

  it('rejects wrong file types and files over 5 MB', async () => {
    renderTool()
    await userEvent.click(screen.getByRole('tab', { name: 'Upload Screenshot' }))
    const input = screen.getByLabelText('Upload a screenshot')

    fireEvent.change(input, {
      target: { files: [new File(['x'], 'note.gif', { type: 'image/gif' })] },
    })
    expect(await screen.findByRole('alert')).toHaveTextContent(/PNG or JPG/i)

    const tooBig = new File(['x'], 'big.png', { type: 'image/png' })
    Object.defineProperty(tooBig, 'size', { value: 5 * 1024 * 1024 + 1 })
    fireEvent.change(input, { target: { files: [tooBig] } })
    expect(await screen.findByRole('alert')).toHaveTextContent(/over 5 MB/i)
  })

  it('shows friendly copy when OCR finds no text', async () => {
    extractScreenshot.mockRejectedValue(
      Object.assign(new Error('We could not find any text in that image. Please paste the text instead.'), {
        code: 'no_text',
      }),
    )
    renderTool()
    await userEvent.click(screen.getByRole('tab', { name: 'Upload Screenshot' }))
    fireEvent.change(screen.getByLabelText('Upload a screenshot'), {
      target: { files: [new File(['x'], 'blank.png', { type: 'image/png' })] },
    })
    expect(await screen.findByRole('alert')).toHaveTextContent(/paste the text instead/i)
  })

  it('returns extracted text, then a verdict after Check again', async () => {
    extractScreenshot.mockResolvedValue({
      text: 'SBI KYC ALERT: Your account will be blocked. Update KYC immediately at sbi-kyc.xyz/login',
      degraded: false,
      engine: 'mock-ocr',
    })
    checkMessage.mockImplementation(async ({ text, url }) => mockCheck({ text, url }))
    renderTool()
    await userEvent.click(screen.getByRole('tab', { name: 'Upload Screenshot' }))
    fireEvent.change(screen.getByLabelText('Upload a screenshot'), {
      target: { files: [new File(['x'], 'scam.png', { type: 'image/png' })] },
    })
    const box = await screen.findByLabelText('Extracted text (editable)')
    await waitFor(() => expect(box.value).toContain('SBI KYC'))
    expect(screen.getByAltText('Selected screenshot preview')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Check again' }))
    expect(await screen.findByRole('heading', { name: 'Dangerous' })).toBeInTheDocument()
  })
})

describe('Scam Checker result behaviour', () => {
  it('prevents a double submit for the same input', async () => {
    checkMessage.mockImplementation(() => new Promise(() => {}))
    const { container } = renderTool()
    const box = typeMessage('This is CBI. Transfer Rs 50,000 immediately.')
    fireEvent.submit(box.closest('form'))
    fireEvent.submit(container.querySelector('form'))
    expect(checkMessage).toHaveBeenCalledTimes(1)
  })

  it('keeps the text on timeout and lets Retry succeed', async () => {
    checkMessage
      .mockRejectedValueOnce(
        Object.assign(new Error('This is taking longer than usual. Please try again.'), {
          code: 'timeout',
        }),
      )
      .mockImplementation(async ({ text, url }) => mockCheck({ text, url }))
    renderTool()
    const text = 'Chase: Your account is locked. Verify at chase-secure-login.com'
    const box = typeMessage(text)
    fireEvent.submit(box.closest('form'))
    expect(await screen.findByText(/taking longer than usual/i)).toBeInTheDocument()
    expect(box).toHaveValue(text)
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(await screen.findByRole('heading', { name: 'Dangerous' })).toBeInTheDocument()
  })

  it('shows the degraded note and a per-link breakdown', async () => {
    checkMessage.mockImplementation(async ({ text, url }) => ({
      ...mockCheck({ text, url }),
      degraded: true,
    }))
    renderTool()
    const box = typeMessage('SBI KYC: update now at sbi-kyc.xyz/login')
    fireEvent.submit(box.closest('form'))
    expect(
      await screen.findByText(/Some online checks were unavailable/i),
    ).toBeInTheDocument()
    expect(screen.getByText('sbi-kyc.xyz')).toBeInTheDocument()
    expect(screen.getByText('No HTTPS')).toBeInTheDocument()
    expect(screen.getByText('Age unknown')).toBeInTheDocument()
  })

  it('copies a summary without the raw message', async () => {
    const writeText = vi.fn().mockResolvedValue()
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    })
    checkMessage.mockImplementation(async ({ text, url }) => mockCheck({ text, url }))
    renderTool()
    const raw = 'PRIVATE RAW MESSAGE. This is CBI. Transfer Rs 50,000 immediately.'
    const box = typeMessage(raw)
    fireEvent.submit(box.closest('form'))
    await screen.findByRole('heading', { name: 'Dangerous' })
    await userEvent.click(screen.getByRole('button', { name: /Copy summary/i }))
    await waitFor(() => expect(writeText).toHaveBeenCalled())
    const copied = writeText.mock.calls[0][0]
    expect(copied).toMatch(/Dangerous/)
    expect(copied).toMatch(/Reasons:/)
    expect(copied).not.toContain('PRIVATE RAW MESSAGE')
  })

  it('clears the input and result', async () => {
    checkMessage.mockImplementation(async ({ text, url }) => mockCheck({ text, url }))
    renderTool()
    const box = typeMessage('This is CBI. Transfer Rs 50,000 immediately.')
    fireEvent.submit(box.closest('form'))
    await screen.findByRole('heading', { name: 'Dangerous' })
    await userEvent.click(screen.getByRole('button', { name: 'Clear' }))
    expect(screen.getByLabelText('Message text')).toHaveValue('')
    expect(screen.getByText('Results appear here')).toBeInTheDocument()
  })

  it('announces the result in a live region and highlights the message', async () => {
    checkMessage.mockImplementation(async ({ text, url }) => mockCheck({ text, url }))
    renderTool()
    const box = typeMessage('This is CBI. Transfer Rs 50,000 immediately.')
    fireEvent.submit(box.closest('form'))
    await screen.findByRole('heading', { name: 'Dangerous' })
    const statuses = screen.getAllByRole('status').map((node) => node.textContent)
    expect(statuses.some((text) => /Dangerous/.test(text) && /score/i.test(text))).toBe(true)
    expect(screen.getByText('What stood out in your message')).toBeInTheDocument()
    expect(document.querySelectorAll('mark').length).toBeGreaterThan(0)
  })
})
