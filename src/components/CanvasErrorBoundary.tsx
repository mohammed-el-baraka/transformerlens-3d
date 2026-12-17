import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  title?: string;
  description?: string;
}

interface State {
  hasError: boolean;
  message: string;
}

export class CanvasErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('3D Canvas error:', error, info);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full items-center justify-center bg-[var(--bg-canvas)] p-6 text-center">
          <div className="max-w-md rounded-2xl p-6 lens-surface-strong">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              {this.props.title ?? 'WebGL Renderer Unavailable'}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
              {this.props.description ??
                'TransformerLens 3D requires WebGL hardware acceleration. Try reloading the page or enabling hardware acceleration in your browser settings.'}
            </p>
            {this.state.message && (
              <pre
                dir="ltr"
                className="mt-3 rounded-lg p-2 font-mono text-[10px] text-rose-500 overflow-x-auto lens-subpanel"
              >
                {this.state.message}
              </pre>
            )}
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
