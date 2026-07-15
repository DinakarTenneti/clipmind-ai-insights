import React from "react";

interface Props {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  onRetry?: () => void;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.error("ErrorBoundary caught an error", error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false });
    if (this.props.onRetry) {
      this.props.onRetry();
    }
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }
      return (
        <div className="flex flex-col items-center justify-center p-8 border border-destructive/25 rounded-2xl bg-destructive/5 text-center shadow-lg">
          <div className="font-mono-tech text-xs uppercase tracking-widest text-destructive">Signal Lost</div>
          <h3 className="mt-2 text-sm font-semibold text-foreground">Endpoint Connection Failed</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            We encountered an unexpected server error or connection failure.
          </p>
          <button
            onClick={this.handleRetry}
            className="mt-4 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:scale-[1.02] active:scale-[0.98] transition-transform"
          >
            Retry Connection
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
