import { Component, type ReactNode } from "react";
import { ErrorState } from "./ErrorState";
import { isChunkError } from "@/utils/lazyPage";

interface Props { children: ReactNode; /** Boundary clears itself when this changes (pass the pathname) */ resetKey?: string }
interface State { error: Error | null }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };
  static getDerivedStateFromError(error: Error): State { return { error }; }
  componentDidUpdate(prev: Props) {
    if (prev.resetKey !== this.props.resetKey && this.state.error) this.setState({ error: null });
  }
  render() {
    if (this.state.error) {
      // React.lazy remembers a failed page load, so only a real reload can recover from one.
      const outdated = isChunkError(this.state.error);
      return (
        <div className="px-5 py-24">
          <ErrorState
            message={outdated ? undefined : this.state.error.message}
            onRetry={() => (outdated ? window.location.reload() : this.setState({ error: null }))}
          />
        </div>
      );
    }
    return this.props.children;
  }
}
