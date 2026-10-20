import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import ScamCheckerTool from './ScamCheckerTool'

function renderTool() {
  return render(
    <MemoryRouter>
      <ScamCheckerTool />
    </MemoryRouter>,
  )
}

describe('Scam Checker baseline', () => {
  it('keeps the default form and empty state unchanged', () => {
    const { container } = renderTool()
    expect(container.querySelector('form')).toMatchSnapshot('default form')
    expect(screen.getByText('Results appear here').parentElement).toMatchSnapshot(
      'empty result panel',
    )
    expect(container.querySelector('[aria-label="Try an example"]')).toMatchSnapshot(
      'example chips',
    )
  })
})
