import { Component, type ReactNode } from 'react'

interface Props { readonly world: string; readonly onFail: () => void; readonly children: ReactNode }

/** A world that fails to draw must not take the page down with it. Choosing another world tries again. */
export class WorldBoundary extends Component<Props, { readonly failed: boolean }> {
  override state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  override componentDidCatch() { this.props.onFail() }
  override componentDidUpdate(before: Props) {
    if (this.state.failed && before.world !== this.props.world) this.setState({ failed: false })
  }
  override render() { return this.state.failed ? null : this.props.children }
}
