'use client';

interface PersistentControlsProps {
  soundEnabled: boolean;
  onSoundToggle: () => void;
  onReset: () => void;
  showReset: boolean;
}

export function PersistentControls({
  soundEnabled,
  onSoundToggle,
  onReset,
  showReset,
}: PersistentControlsProps) {
  return (
    <div className="utility-bar" role="navigation" aria-label="Page controls">
      <div className="spacer" />

      <button
        type="button"
        className="utility-icon-btn"
        onClick={onSoundToggle}
        data-sound-toggle="true"
        aria-label={soundEnabled ? 'Disable sound' : 'Enable sound (includes brief horror effects)'}
        aria-pressed={soundEnabled}
        title={soundEnabled ? 'Sound on (click to mute)' : 'Sound off (click to enable)'}
      >
        {soundEnabled ? (
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <line x1="23" y1="9" x2="17" y2="15" />
            <line x1="17" y1="9" x2="23" y2="15" />
          </svg>
        )}
      </button>

      {showReset && (
        <button
          type="button"
          className="utility-icon-btn"
          onClick={onReset}
          aria-label="Reset story and return to start"
          title="Reset story"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="1 4 1 10 7 10" />
            <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
          </svg>
        </button>
      )}
    </div>
  );
}
