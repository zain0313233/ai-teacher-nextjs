'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { Shield, Maximize, AlertTriangle, X } from 'lucide-react';

interface QuizProctorGuardProps {
  enabled: boolean;
  children: React.ReactNode;
}

export default function QuizProctorGuard({ enabled, children }: QuizProctorGuardProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(!enabled);
  const [fullscreenSkipped, setFullscreenSkipped] = useState(false);
  const [tabSwitchCount, setTabSwitchCount] = useState(0);
  const [showTabWarning, setShowTabWarning] = useState(false);

  const enterFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      setFullscreenSkipped(true);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!enabled || !ready) return;

    const onVisibility = () => {
      if (document.hidden) {
        setTabSwitchCount((count) => count + 1);
        setShowTabWarning(true);
      }
    };

    const blockClipboard = (e: Event) => {
      e.preventDefault();
    };

    const node = containerRef.current;
    document.addEventListener('visibilitychange', onVisibility);
    node?.addEventListener('copy', blockClipboard);
    node?.addEventListener('cut', blockClipboard);
    node?.addEventListener('paste', blockClipboard);
    node?.addEventListener('contextmenu', blockClipboard);

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      node?.removeEventListener('copy', blockClipboard);
      node?.removeEventListener('cut', blockClipboard);
      node?.removeEventListener('paste', blockClipboard);
      node?.removeEventListener('contextmenu', blockClipboard);
    };
  }, [enabled, ready]);

  useEffect(() => {
    if (!enabled) return;
    return () => {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
    };
  }, [enabled]);

  if (enabled && !ready) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80">
        <div className="w-full max-w-md rounded-2xl bg-white border border-gray-200 p-8 shadow-xl">
          <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-4">
            <Shield className="w-6 h-6 text-amber-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 text-center mb-2">Proctored assessment</h2>
          <p className="text-sm text-gray-600 text-center mb-6">
            Your teacher enabled integrity checks for this timed quiz. Please stay on this tab,
            avoid copy-paste, and use fullscreen if possible. You get one attempt only.
          </p>
          <ul className="text-xs text-gray-500 space-y-2 mb-6">
            <li>• Switching tabs will be recorded and shown as a warning</li>
            <li>• Copy, cut, and paste are disabled during the quiz</li>
            <li>• The timer is already running — begin when ready</li>
          </ul>
          <button
            type="button"
            onClick={enterFullscreen}
            className="w-full flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-700 text-white py-3 rounded-xl font-semibold mb-3"
          >
            <Maximize className="w-4 h-4" />
            Enter fullscreen &amp; start
          </button>
          <button
            type="button"
            onClick={() => {
              setFullscreenSkipped(true);
              setReady(true);
            }}
            className="w-full text-sm text-gray-500 hover:text-gray-700 py-2"
          >
            Continue without fullscreen
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      {enabled && showTabWarning && (
        <div className="sticky top-16 z-40 mb-4 flex items-start gap-3 px-4 py-3 rounded-xl border border-amber-500/50 bg-amber-900/30">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-amber-100">You left the quiz window</p>
            <p className="text-xs text-amber-200/80 mt-0.5">
              Tab switches recorded: {tabSwitchCount}. Stay on this page until you submit.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowTabWarning(false)}
            className="text-amber-300/80 hover:text-amber-100 p-1"
            aria-label="Dismiss warning"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      {enabled && fullscreenSkipped && ready && (
        <p className="text-xs text-amber-400/90 mb-3 flex items-center gap-1">
          <Shield className="w-3.5 h-3.5" />
          Proctoring active — copy/paste disabled{tabSwitchCount > 0 ? ` · ${tabSwitchCount} tab switch(es)` : ''}
        </p>
      )}
      <div ref={containerRef}>{children}</div>
    </>
  );
}
