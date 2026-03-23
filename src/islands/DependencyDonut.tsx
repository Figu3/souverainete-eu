import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import ChartWrapper from './ChartWrapper';

interface Props {
  importReliance: number;
  source: string;
  mode: 'eu' | 'fr';
}

function relianceColor(pct: number): string {
  if (pct >= 80) return '#fc8181';
  if (pct >= 40) return '#f6ad55';
  return '#6ee7b7';
}

export default function DependencyDonut({ importReliance, source, mode }: Props) {
  const color = relianceColor(importReliance);
  const data = [
    { name: 'Imported', value: importReliance },
    { name: 'Domestic', value: 100 - importReliance },
  ];
  const title = mode === 'fr' ? 'Import Reliance (France)' : 'Import Reliance (EU)';

  return (
    <ChartWrapper title={title} source={source}>
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            cx="50%"
            cy="50%"
            innerRadius={55}
            outerRadius={80}
            startAngle={90}
            endAngle={-270}
            stroke="none"
          >
            <Cell fill={color} />
            <Cell fill="#1e3a5f" />
          </Pie>
          <text
            x="50%"
            y="50%"
            textAnchor="middle"
            dominantBaseline="central"
            fill={color}
            fontFamily="Georgia, serif"
            fontWeight="bold"
            fontSize={28}
          >
            {importReliance}%
          </text>
        </PieChart>
      </ResponsiveContainer>
    </ChartWrapper>
  );
}
