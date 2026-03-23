import { useMode, ModeProvider } from './ModeContext';

function ModeToggleInner() {
  const { mode, setMode } = useMode();

  return (
    <div className="bg-navy-800 rounded-lg p-1 flex">
      <button
        onClick={() => setMode('eu')}
        className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
          mode === 'eu'
            ? 'bg-gold text-navy-900'
            : 'text-slate-muted hover:text-slate-text'
        }`}
      >
        EU
      </button>
      <button
        onClick={() => setMode('fr')}
        className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
          mode === 'fr'
            ? 'bg-gold text-navy-900'
            : 'text-slate-muted hover:text-slate-text'
        }`}
      >
        France
      </button>
    </div>
  );
}

export default function ModeToggle() {
  return (
    <ModeProvider>
      <ModeToggleInner />
    </ModeProvider>
  );
}
