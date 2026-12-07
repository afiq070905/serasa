import { Component } from "react";

export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error(error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div style={{ padding: 24, fontFamily: "monospace" }}>
        <h1>Terjadi error</h1>
        <pre style={{ whiteSpace: "pre-wrap", color: "#b91c1c" }}>
          {String(this.state.error?.stack || this.state.error)}
        </pre>
        <button
          onClick={() => {
            localStorage.clear();
            window.location.href = "/";
          }}
        >
          Hapus data tersimpan dan ke beranda
        </button>
      </div>
    );
  }
}