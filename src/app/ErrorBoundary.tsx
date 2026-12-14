import { Component, type ReactNode } from 'react';

/** Catches crashes so a broken page shows a way out instead of a blank screen. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: unknown) { console.error(error); }
  render() {
    if (!this.state.failed) return this.props.children;
    // A new deploy can remove old page files; reloading picks up the new ones.
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
        <img src="/brand-art-192.webp" alt="" width="88" height="88" className="rounded-3xl bg-white shadow-lg" />
        <h1 className="text-xl font-bold">Something went wrong</h1>
        <p className="max-w-sm text-sm text-muted-foreground">Reload the page to continue. If it keeps happening, tell the Shram Setu team.</p>
        <button onClick={() => window.location.reload()} className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white">Reload</button>
      </div>
    );
  }
}
