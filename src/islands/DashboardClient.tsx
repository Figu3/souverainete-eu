import { useMemo, useState } from 'react';
import { ModeProvider, useMode } from './ModeContext';
import type { MaterialData } from '../lib/data';

interface Props {
  materials: MaterialData[];
}

const CATEGORIES: Record<string, string> = {
  all: 'All',
  battery_materials: 'Battery',
  rare_earths: 'Rare Earths',
  electronics: 'Electronics',
  industrial: 'Industrial',
  pgm: 'PGM',
  other_strategic: 'Other',
};

function relianceColor(pct: number): string {
  if (pct >= 80) return '#fc8181';
  if (pct >= 40) return '#f6ad55';
  return '#6ee7b7';
}

function ModeToggleInline() {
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

function HeroStats({ materials }: { materials: MaterialData[] }) {
  const { mode } = useMode();
  const label = mode === 'eu' ? '(EU)' : '(France)';

  const avgImportReliance = useMemo(() => {
    const sum = materials.reduce((acc, m) => acc + m.eu_dependency.import_reliance_pct, 0);
    return Math.round(sum / materials.length);
  }, [materials]);

  const chinaTopCount = useMemo(() => {
    return materials.filter((m) => {
      const top = m.production.countries[0];
      return top && top.country === 'CN';
    }).length;
  }, [materials]);

  const avgGrowthFactor = useMemo(() => {
    const sum = materials.reduce((acc, m) => acc + m.demand_projections.growth_factor, 0);
    return (sum / materials.length).toFixed(1);
  }, [materials]);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
      <div className="bg-navy-800 rounded-xl p-5 text-center">
        <p className="text-risk-high text-4xl font-serif font-bold">{avgImportReliance}%</p>
        <p className="text-slate-muted text-sm mt-1">Avg. Import Reliance {label}</p>
      </div>
      <div className="bg-navy-800 rounded-xl p-5 text-center">
        <p className="text-gold text-4xl font-serif font-bold">
          {chinaTopCount}/{materials.length}
        </p>
        <p className="text-slate-muted text-sm mt-1">China #1 Producer {label}</p>
      </div>
      <div className="bg-navy-800 rounded-xl p-5 text-center">
        <p className="text-risk-low text-4xl font-serif font-bold">{avgGrowthFactor}x</p>
        <p className="text-slate-muted text-sm mt-1">Avg. Demand Growth to 2050 {label}</p>
      </div>
    </div>
  );
}

function CategoryFilter({
  active,
  onSelect,
}: {
  active: string;
  onSelect: (cat: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2 mb-6">
      {Object.entries(CATEGORIES).map(([key, label]) => (
        <button
          key={key}
          onClick={() => onSelect(key)}
          className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
            active === key
              ? 'bg-gold text-navy-900'
              : 'bg-navy-800 text-slate-muted hover:text-slate-text'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function MaterialCard({ material }: { material: MaterialData }) {
  const pct = material.eu_dependency.import_reliance_pct;
  const color = relianceColor(pct);
  const topProducer = material.production.countries[0];

  return (
    <a
      href={`/material/${material.id}`}
      className="bg-navy-800 rounded-xl p-5 block hover:ring-1 hover:ring-gold/30 transition-all"
    >
      <div className="flex items-baseline justify-between mb-3">
        <h3 className="text-slate-text font-semibold">{material.name}</h3>
        <span className="text-slate-muted text-xs font-mono">{material.symbol}</span>
      </div>
      <div className="flex items-center gap-3 mb-2">
        <span className="text-2xl font-serif font-bold" style={{ color }}>
          {pct}%
        </span>
        <span className="text-slate-muted text-xs">import reliance</span>
      </div>
      <div className="w-full bg-navy-900 rounded-full h-1.5 mb-3">
        <div
          className="h-1.5 rounded-full transition-all"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
      <p className="text-slate-muted text-xs">
        Top producer: <span className="text-slate-text">{topProducer?.name ?? 'N/A'}</span>
      </p>
    </a>
  );
}

function DashboardInner({ materials }: Props) {
  const [activeCategory, setActiveCategory] = useState('all');

  const filtered = useMemo(() => {
    const list =
      activeCategory === 'all'
        ? materials
        : materials.filter((m) => m.category === activeCategory);
    return [...list].sort(
      (a, b) => b.eu_dependency.import_reliance_pct - a.eu_dependency.import_reliance_pct
    );
  }, [materials, activeCategory]);

  return (
    <div>
      <div className="flex justify-end mb-6">
        <ModeToggleInline />
      </div>

      <HeroStats materials={materials} />

      <CategoryFilter active={activeCategory} onSelect={setActiveCategory} />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {filtered.map((m) => (
          <MaterialCard key={m.id} material={m} />
        ))}
      </div>
    </div>
  );
}

export default function DashboardClient({ materials }: Props) {
  return (
    <ModeProvider>
      <DashboardInner materials={materials} />
    </ModeProvider>
  );
}
