import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Icon, StatePanel } from '@/shared/ui';

interface ErrorBoundaryProps {
  children: ReactNode;
}
interface ErrorBoundaryState {
  error: Error | null;
}

/* An error on one screen must not take down the whole shell: the menu and header keep working */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error(error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <StatePanel
        icon="circle-alert"
        title="Something went wrong"
        text={this.state.error.message || 'Try again.'}
        alert
      >
        <button type="button" className="btn pri" onClick={() => this.setState({ error: null })}>
          <Icon name="refresh-cw" />
          Retry
        </button>
      </StatePanel>
    );
  }
}
