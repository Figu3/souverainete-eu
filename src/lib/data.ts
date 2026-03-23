import fs from 'node:fs';
import path from 'node:path';

export interface MaterialSupplier {
  country: string;
  share_pct: number;
  name?: string;
}

export interface MaterialProducerCountry {
  country: string;
  name: string;
  tonnes: number;
  share_pct: number;
}

export interface MaterialData {
  id: string;
  name: string;
  symbol: string;
  category: string;
  criticality: {
    eu_strategic: boolean;
    supply_risk: number;
    economic_importance: number;
  };
  uses: Array<{ sector: string; share_pct: number }>;
  production: {
    year: number;
    total_tonnes: number;
    unit: string;
    countries: MaterialProducerCountry[];
    hhi: number;
    source: string;
  };
  eu_dependency: {
    import_reliance_pct: number;
    main_suppliers: MaterialSupplier[];
    source: string;
  };
  france: {
    domestic_production: boolean;
    known_deposits: string[];
    main_consumers: string[];
    source: string;
  };
  demand_projections: {
    current_tonnes: number;
    projected_2030_tonnes: number;
    projected_2050_tonnes: number;
    growth_factor: number;
    driver: string;
    source: string;
  };
}

const DATA_DIR = path.resolve(process.cwd(), 'data/processed');

export function loadAllMaterials(): MaterialData[] {
  const files = fs.readdirSync(DATA_DIR).filter((f) => f.endsWith('.json'));
  return files.map((file) => {
    const raw = fs.readFileSync(path.join(DATA_DIR, file), 'utf-8');
    return JSON.parse(raw) as MaterialData;
  });
}

export function loadMaterial(id: string): MaterialData {
  const filePath = path.join(DATA_DIR, `${id}.json`);
  const raw = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(raw) as MaterialData;
}
