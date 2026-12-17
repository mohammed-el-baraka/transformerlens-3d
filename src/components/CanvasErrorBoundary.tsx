import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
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
        <div className="flex h-full w-full items-center justify-center bg-[#05070c] p-6 text-center">
          <div className="max-w-md rounded-2xl p-6 glass-panel">
            <h2 className="font-display text-lg font-bold text-white">
              WebGL Renderer Unavailable
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              TransformerLens 3D requires WebGL hardware acceleration. Try reloading the
              page or enabling hardware acceleration in your browser settings.
            </p>
            {this.state.message && (
              <pre className="mt-3 rounded-lg bg-slate-950 p-2 font-mono text-[10px] text-rose-300 overflow-x-auto">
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
