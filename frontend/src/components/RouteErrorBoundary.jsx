import { Component } from 'react'

/**
 * Per-route error boundary. A broken redesigned scene must never blank
 * the site or take the navbar / emergency path with it.
 */
export default class RouteErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { failed: false }
  }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error, info) {
    if (import.meta.env.DEV) {
      console.error('RouteErrorBoundary:', error, info?.componentStack)
    }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <main className="wrap section" role="alert">
        <p className="meta">Something went wrong</p>
        <h1 className="h-section mt-3">This page could not render</h1>
        <p className="lede mt-4">
          The rest of the site still works. Reload this page, or use the tools from the navigation.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
            Reload
          </button>
          <a className="btn btn-outline" href="/">
            Go home
          </a>
        </div>
      </main>
    )
  }
}
