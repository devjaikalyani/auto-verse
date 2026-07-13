import React from 'react';

interface StageBoundaryProps {
  children: React.ReactNode;
  /** Optional image shown as a fallback backdrop when the 3D stage fails. */
  fallbackImage?: string;
}

interface StageBoundaryState {
  failed: boolean;
}

/**
 * Error boundary around every 3D stage. A bad model or WebGL failure
 * degrades to a static backdrop instead of taking the whole app down.
 */
class StageBoundary extends React.Component<StageBoundaryProps, StageBoundaryState> {
  state: StageBoundaryState = { failed: false };

  static getDerivedStateFromError(): StageBoundaryState {
    return { failed: true };
  }

  componentDidCatch(error: Error) {
    console.error('[AutoVerse] 3D stage failed:', error);
  }

  render() {
    if (!this.state.failed) return this.props.children;

    return (
      <div className="absolute inset-0 bg-carbon-950">
        {this.props.fallbackImage && (
          <img
            src={this.props.fallbackImage}
            alt=""
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-carbon-950 via-transparent to-carbon-950/60" />
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
          <span className="tele-label">3D stage unavailable</span>
          <span className="text-xs text-[color:var(--text-lo)]">
            This machine could not be staged on this device
          </span>
        </div>
      </div>
    );
  }
}

export default StageBoundary;
