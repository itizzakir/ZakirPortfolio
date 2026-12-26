import { Component } from "react";

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("Portfolio render error", error, info);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <main className="notfound">
        <h2>Something could not load.</h2>
        <p>Reload the page to try again.</p>
        <button type="button" className="btn btn-solid" onClick={() => window.location.reload()}>Reload page</button>
      </main>
    );
  }
}
