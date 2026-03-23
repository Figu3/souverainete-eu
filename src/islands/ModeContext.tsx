import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';

type Mode = 'eu' | 'fr';

interface ModeContextValue {
  mode: Mode;
  setMode: (mode: Mode) => void;
}

const ModeContext = createContext<ModeContextValue | undefined>(undefined);

function getInitialMode(): Mode {
  if (typeof window === 'undefined') return 'eu';

  const params = new URLSearchParams(window.location.search);
  const urlMode = params.get('mode');
  if (urlMode === 'fr' || urlMode === 'eu') return urlMode;

  const stored = localStorage.getItem('souverainete-mode');
  if (stored === 'fr' || stored === 'eu') return stored;

  return 'eu';
}

export function ModeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<Mode>('eu');

  useEffect(() => {
    setModeState(getInitialMode());
  }, []);

  const setMode = (newMode: Mode) => {
    setModeState(newMode);
    localStorage.setItem('souverainete-mode', newMode);

    const url = new URL(window.location.href);
    if (newMode === 'eu') {
      url.searchParams.delete('mode');
    } else {
      url.searchParams.set('mode', newMode);
    }
    window.history.replaceState({}, '', url.toString());
  };

  return (
    <ModeContext.Provider value={{ mode, setMode }}>
      {children}
    </ModeContext.Provider>
  );
}

export function useMode(): ModeContextValue {
  const context = useContext(ModeContext);
  if (!context) {
    throw new Error('useMode must be used within a ModeProvider');
  }
  return context;
}
