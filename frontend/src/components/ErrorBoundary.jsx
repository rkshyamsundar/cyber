import { Component } from 'react'

/**
 * Real error boundary: a class component is required to catch errors thrown
 * by descendants (function components cannot). Renders `fellBack` when a
 * child throws, so one broken tool never takes down the whole site.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    // Kept for debugging; never logs report content.
    if (import.meta.env?.DEV) {
      console.error('Report page error:', error, info?.componentStack)
    }
  }

  render() {
    if (this.state.hasError) {
      return this.props.fellBack ?? null
    }
    return this.props.children ?? null
  }
}
