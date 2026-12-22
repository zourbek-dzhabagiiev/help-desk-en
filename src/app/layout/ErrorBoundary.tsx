import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Icon } from '@/shared/ui/Icon';
import { StatePanel } from '@/shared/ui/state-views';

interface ErrorBoundaryProps {
  children: ReactNode;
}
interface ErrorBoundaryState {
  error: Error | null;
}

/* Ошибка на одном экране не должна ронять всю оболочку: меню и шапка остаются рабочими */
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
        title="Что-то пошло не так"
        text={this.state.error.message || 'Попробуйте ещё раз.'}
        alert
      >
        <button type="button" className="btn pri" onClick={() => this.setState({ error: null })}>
          <Icon name="refresh-cw" />
          Повторить
        </button>
      </StatePanel>
    );
  }
}
