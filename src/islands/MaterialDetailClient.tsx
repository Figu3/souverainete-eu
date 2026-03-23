import { ModeProvider, useMode } from './ModeContext';
import ProductionChart from './ProductionChart';
import DependencyDonut from './DependencyDonut';
import UsesBreakdown from './UsesBreakdown';
import DemandProjection from './DemandProjection';
import type { MaterialData } from '../lib/data';

interface Props {
  material: MaterialData;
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

function FranceSection({ material }: { material: MaterialData }) {
  const fr = material.france;
  return (
    <div className="border border-gold/20 rounded-xl p-6 mt-6">
      <h3 className="text-gold font-serif text-lg mb-4">France</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <p className="text-slate-muted text-xs uppercase tracking-wide mb-1">Domestic Production</p>
          <p className="text-slate-text font-medium">{fr.domestic_production ? 'Yes' : 'No'}</p>
        </div>
        <div>
          <p className="text-slate-muted text-xs uppercase tracking-wide mb-1">Known Deposits</p>
          <ul className="space-y-1">
            {fr.known_deposits.length > 0 ? (
              fr.known_deposits.map((d, i) => (
                <li key={i} className="text-slate-text text-sm">{d}</li>
              ))
            ) : (
              <li className="text-slate-muted text-sm italic">None documented</li>
            )}
          </ul>
        </div>
        <div>
          <p className="text-slate-muted text-xs uppercase tracking-wide mb-1">Main Consumers</p>
          <ul className="space-y-1">
            {fr.main_consumers.length > 0 ? (
              fr.main_consumers.map((c, i) => (
                <li key={i} className="text-slate-text text-sm">{c}</li>
              ))
            ) : (
              <li className="text-slate-muted text-sm italic">N/A</li>
            )}
          </ul>
        </div>
      </div>
      <p className="text-xs text-slate-muted mt-4">Source: {fr.source}</p>
    </div>
  );
}

function MaterialDetailInner({ material }: Props) {
  const { mode } = useMode();

  return (
    <div>
      <div className="flex justify-end mb-6">
        <ModeToggleInline />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ProductionChart
          countries={material.production.countries}
          source={material.production.source}
          unit={material.production.unit}
        />
        <DependencyDonut
          importReliance={material.eu_dependency.import_reliance_pct}
          source={material.eu_dependency.source}
          mode={mode}
        />
        <UsesBreakdown uses={material.uses} />
        <DemandProjection
          current={material.demand_projections.current_tonnes}
          projected2030={material.demand_projections.projected_2030_tonnes}
          projected2050={material.demand_projections.projected_2050_tonnes}
          unit={material.production.unit}
          source={material.demand_projections.source}
        />
      </div>

      {mode === 'fr' && <FranceSection material={material} />}
    </div>
  );
}

export default function MaterialDetailClient({ material }: Props) {
  return (
    <ModeProvider>
      <MaterialDetailInner material={material} />
    </ModeProvider>
  );
}
