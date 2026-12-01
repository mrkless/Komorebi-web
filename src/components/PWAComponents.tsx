import React, { useState } from 'react';
import { Download, PlusSquare, Share, Smartphone, WifiOff } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { ModalContainer } from './ModalContainer';

export const PWAInstallButton: React.FC<{
  variant?: 'compact' | 'card';
}> = ({ variant = 'compact' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (!isInstallable && !isIOS) {
    return null;
  }

  const handleClick = () => {
    if (isInstallable) {
      void install();
    } else if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  return (
    <>
      {variant === 'card' ? (
        <button
          type="button"
          onClick={handleClick}
          className="w-full flex items-center justify-between gap-3 rounded-2xl bg-[var(--primary-container)]/65 border border-[var(--primary)]/40 px-4 py-3 text-left cursor-pointer hover:brightness-95 transition"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Smartphone size={18} className="text-[var(--primary)] shrink-0" />
            <div className="min-w-0">
              <div className="text-sm font-bold text-[var(--ink)]">
                {isIOS ? 'Add Komorebi to iPhone Home Screen' : 'Install Komorebi App'}
              </div>
              <div className="text-xs text-[var(--muted-ink)]">
                {isIOS
                  ? 'Launch full-screen offline from Safari'
                  : 'Save for offline full-screen access'}
              </div>
            </div>
          </div>
          <span className="shrink-0 rounded-full bg-[var(--primary)] text-[var(--on-primary)] px-3 py-1.5 text-xs font-bold whitespace-nowrap">
            {isIOS ? 'How to Add' : 'Install'}
          </span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          aria-label={isIOS ? 'Add to iPhone Home Screen' : 'Install Komorebi app'}
          className="h-9 px-3 rounded-full bg-[var(--primary-container)] border border-[var(--primary)]/40 text-[var(--on-primary-container)] text-xs font-bold inline-flex items-center gap-1.5 hover:brightness-95 active:scale-95 transition cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download size={13} />
          <span>{isIOS ? 'Save App' : 'Install'}</span>
        </button>
      )}

      <ModalContainer
        open={showIOSGuide}
        onClose={() => setShowIOSGuide(false)}
        title="Add to iPhone Home Screen"
        subtitle="Enjoy Komorebi full-screen and offline like a native app"
        maxWidthClass="max-w-md"
      >
        <div className="space-y-3.5 text-sm text-[var(--ink)]">
          <div className="flex items-start gap-3 rounded-2xl bg-[var(--surface-warm)]/70 p-3.5">
            <span className="w-8 h-8 rounded-full bg-[var(--primary-container)] text-[var(--on-primary-container)] flex items-center justify-center shrink-0">
              <Share size={16} />
            </span>
            <div>
              <div className="font-bold text-xs">1. Tap the Share button</div>
              <p className="text-xs text-[var(--muted-ink)] mt-0.5">
                Look for the square-with-arrow icon in Safari’s bottom toolbar.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-2xl bg-[var(--surface-warm)]/70 p-3.5">
            <span className="w-8 h-8 rounded-full bg-[var(--primary-container)] text-[var(--on-primary-container)] flex items-center justify-center shrink-0">
              <PlusSquare size={16} />
            </span>
            <div>
              <div className="font-bold text-xs">2. Tap “Add to Home Screen”</div>
              <p className="text-xs text-[var(--muted-ink)] mt-0.5">
                Scroll down the Share sheet, choose <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowIOSGuide(false)}
            className="w-full h-11 rounded-2xl bg-[var(--primary)] text-[var(--on-primary)] text-xs font-bold cursor-pointer"
          >
            Got It
          </button>
        </div>
      </ModalContainer>
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed top-[calc(4.25rem+env(safe-area-inset-top))] left-1/2 -translate-x-1/2 z-40 rounded-full bg-[var(--tertiary-container)] border border-[var(--tertiary)]/50 text-[var(--on-tertiary-container)] px-3.5 py-1.5 text-xs font-bold shadow-md inline-flex items-center gap-2 whitespace-nowrap"
    >
      <WifiOff size={13} />
      <span>Offline Mode — Saved locally on this device</span>
    </div>
  );
};
