import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, vi } from 'vitest'
import AppScanner from '../../pages/AppScanner'
import UploadPanel from './UploadPanel'

const APK_TYPE = 'application/vnd.android.package-archive'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

function apk(name) {
  return new File(['apk'], name, { type: APK_TYPE })
}

describe('UploadPanel', () => {
  it('rejects a bundle before checking it', async () => {
    const user = userEvent.setup()
    render(<UploadPanel />)

    await user.upload(screen.getByLabelText('Upload an APK'), apk('bundle.xapk'), {
      applyAccept: false,
    })

    expect(screen.getByRole('alert')).toHaveTextContent('XAPK and split APK bundles')
    expect(screen.getByRole('button', { name: 'Analyse APK' })).toBeDisabled()
  })

  it('shows a sample result and can start over', async () => {
    const user = userEvent.setup()
    render(<UploadPanel />)

    await user.upload(screen.getByLabelText('Upload an APK'), apk('clean.apk'))
    expect(screen.getByText('clean.apk')).toBeVisible()

    await user.click(screen.getByRole('button', { name: 'Analyse APK' }))

    expect(
      await screen.findByRole('heading', { name: 'Official Flashlight (sample)' }),
    ).toBeVisible()
    expect(screen.getByText('Safe')).toBeVisible()
    expect(screen.getByText('Score 10/100')).toBeVisible()
    expect(screen.getByText('Sample data')).toBeVisible()

    await user.click(screen.getByRole('button', { name: 'Start over' }))
    expect(
      screen.queryByRole('heading', { name: 'Official Flashlight (sample)' }),
    ).not.toBeInTheDocument()
    expect(screen.getByText('No APK checked yet')).toBeVisible()
  })

  it('shows an error and retries a failed request', async () => {
    vi.stubEnv('VITE_USE_MOCK', 'false')
    const fetchMock = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'))
    vi.stubGlobal('fetch', fetchMock)
    const user = userEvent.setup()
    render(<UploadPanel />)

    await user.upload(screen.getByLabelText('Upload an APK'), apk('clean.apk'))
    await user.click(screen.getByRole('button', { name: 'Analyse APK' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('could not reach the checker')
    const retry = screen.getByRole('button', { name: 'Try again' })
    expect(retry).toBeEnabled()

    await user.click(retry)
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2))
    expect(await screen.findByRole('alert')).toHaveTextContent('could not reach the checker')
  })

  it('keeps the selected file and result across tab switches', async () => {
    const user = userEvent.setup()
    render(<AppScanner />)

    await user.click(screen.getByRole('tab', { name: 'Upload APK' }))
    await user.upload(screen.getByLabelText('Upload an APK'), apk('danger.apk'))
    await user.click(screen.getByRole('button', { name: 'Analyse APK' }))
    expect(
      await screen.findByRole('heading', { name: 'Super Flashlight (sample)' }),
    ).toBeVisible()

    await user.click(screen.getByRole('tab', { name: 'Check permissions' }))
    await user.click(screen.getByRole('tab', { name: 'Upload APK' }))

    expect(screen.getByText('danger.apk')).toBeVisible()
    expect(screen.getByRole('heading', { name: 'Super Flashlight (sample)' })).toBeVisible()
  })
})
