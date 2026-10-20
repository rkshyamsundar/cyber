import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import AppScanner from '../../pages/AppScanner'
import LookupPanel from './LookupPanel'

describe('LookupPanel', () => {
  it('requires a name or package', async () => {
    const user = userEvent.setup()
    render(<LookupPanel />)

    await user.click(screen.getByRole('button', { name: 'Check app' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Enter an app name or package name.')
  })

  it('says the app was not found when the catalogue has no match', async () => {
    const user = userEvent.setup()
    render(<LookupPanel />)

    await user.type(screen.getByLabelText(/App name or package/), 'Some Random App')
    await user.click(screen.getByRole('button', { name: 'Check app' }))

    expect(await screen.findByText(/App not found or not installed/)).toBeVisible()
  })

  it('loads the official sample and warns that the installed copy is unverified', async () => {
    const user = userEvent.setup()
    render(<LookupPanel />)

    await user.click(screen.getByRole('button', { name: 'Try Super Flashlight' }))

    expect(
      await screen.findByRole('heading', { name: 'Super Flashlight (sample official)' }),
    ).toBeVisible()
    expect(screen.getByText(/^Safe/)).toBeVisible()
    expect(screen.getByText(/10\/100/)).toBeVisible()
    expect(screen.getByText(/Installed copy not verified/)).toBeVisible()
  })

  it('flags a lookalike package as a mismatch', async () => {
    const user = userEvent.setup()
    render(<LookupPanel />)

    await user.type(screen.getByLabelText(/App name or package/), 'com.example.superflashlight')
    await user.click(screen.getByRole('button', { name: 'Check app' }))

    expect(
      await screen.findByRole('heading', { name: 'Super Flashlight (lookalike sample)' }),
    ).toBeVisible()
    expect(screen.getByText(/^Dangerous/)).toBeVisible()
    expect(screen.getByText(/This app does not match the official listing/)).toBeVisible()
  })

  it('keeps the lookup result across tab switches', async () => {
    const user = userEvent.setup()
    render(<AppScanner />)

    await user.click(screen.getByRole('tab', { name: /Check by name\/package/ }))
    await user.click(screen.getByRole('button', { name: 'Try Super Flashlight' }))
    expect(
      await screen.findByRole('heading', { name: 'Super Flashlight (sample official)' }),
    ).toBeVisible()

    await user.click(screen.getByRole('tab', { name: /Check permissions/ }))
    await user.click(screen.getByRole('tab', { name: /Check by name\/package/ }))

    expect(
      screen.getByRole('heading', { name: 'Super Flashlight (sample official)' }),
    ).toBeVisible()
    expect(screen.getByLabelText(/App name or package/)).toHaveValue('Super Flashlight')
  })
})
