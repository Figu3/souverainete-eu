import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import ChartWrapper from './ChartWrapper';

interface Props {
  current: number;
  projected2030: number;
  projected2050: number;
  unit: string;
  source: string;
}

function formatValue(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(0)}K`;
  return value.toString();
}

export default function DemandProjection({ current, projected2030, projected2050, unit, source }: Props) {
  const data = [
    { label: 'Current', value: current },
    { label: '2030', value: projected2030 },
    { label: '2050', value: projected2050 },
  ];

  return (
    <ChartWrapper title="Demand Projection" source={source}>
      <ResponsiveContainer width="100%" height={200}>
        <AreaChart data={data} margin={{ left: 10, right: 20, top: 10, bottom: 0 }}>
          <defs>
            <linearGradient id="goldGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ecc94b" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#ecc94b" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="label"
            tick={{ fill: '#a0c4e8', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tickFormatter={formatValue}
            tick={{ fill: '#a0c4e8', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            width={60}
          />
          <Tooltip
            contentStyle={{
              background: '#1e3a5f',
              border: '1px solid #2c5282',
              borderRadius: 8,
              color: '#e2e8f0',
            }}
            formatter={(value: number) => [`${formatValue(value)} ${unit}`, 'Demand']}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke="#ecc94b"
            strokeWidth={2}
            fill="url(#goldGradient)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartWrapper>
  );
}
