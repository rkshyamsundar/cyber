import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import AppScanner from './AppScanner'

describe('App Scanner tabs', () => {
  it('opens on Check permissions and keeps its result across tab switches', async () => {
    const user = userEvent.setup()
    render(<AppScanner />)

    expect(screen.getByRole('tab', { name: /Check permissions/ })).toHaveAttribute(
      'aria-selected',
      'true',
    )

    await user.type(screen.getByLabelText(/App name \(optional\)/), 'Test App')
    await user.click(screen.getByRole('button', { name: /READ_SMS/ }))
    await user.click(screen.getByRole('button', { name: 'Analyse permissions' }))
    expect(screen.getByRole('heading', { name: 'Test App' })).toBeVisible()

    await user.click(screen.getByRole('tab', { name: /Upload APK/ }))
    expect(document.getElementById('app-scanner-panel-permissions')).not.toBeVisible()

    await user.click(screen.getByRole('tab', { name: /Check permissions/ }))
    expect(screen.getByRole('heading', { name: 'Test App' })).toBeVisible()
    expect(screen.getByRole('button', { name: /READ_SMS/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('moves between tabs with the arrow keys', async () => {
    const user = userEvent.setup()
    render(<AppScanner />)

    const first = screen.getByRole('tab', { name: /Check permissions/ })
    first.focus()
    await user.keyboard('{ArrowRight}')

    const upload = screen.getByRole('tab', { name: /Upload APK/ })
    expect(upload).toHaveAttribute('aria-selected', 'true')
    expect(upload).toHaveFocus()
  })
})
