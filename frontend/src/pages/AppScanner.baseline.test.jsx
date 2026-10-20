import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import AppScanner from './AppScanner'

function renderScanner() {
  return render(<AppScanner />)
}

describe('App Scanner baseline', () => {
  it('keeps the empty state unchanged', () => {
    renderScanner()
    expect(screen.getByText('No analysis yet').parentElement).toMatchSnapshot('empty state')
  })

  it('keeps the Super Flashlight result unchanged', async () => {
    const user = userEvent.setup()
    renderScanner()

    await user.click(screen.getByRole('button', { name: 'Try the Super Flashlight sample' }))

    expect(screen.getByRole('heading', { name: 'Super Flashlight' }).closest('.card')).toMatchSnapshot(
      'Super Flashlight result',
    )
  })
})
