import { Component } from "react";
import { AlertTriangle } from "lucide-react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error(error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="grid min-h-screen place-items-center bg-luxury-radial px-4">
          <div className="glass-panel max-w-xl rounded-lg p-8 text-center">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-rose-400/35 bg-rose-400/10 text-rose-200">
              <AlertTriangle />
            </div>
            <h1 className="mt-5 font-display text-4xl font-bold text-white">Service interruption</h1>
            <p className="mt-3 text-sm leading-6 text-white/60">Something went wrong in the client. Refresh the page to recover the session.</p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

