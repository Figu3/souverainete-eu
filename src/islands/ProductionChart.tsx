import { BarChart, Bar, XAxis, YAxis, Tooltip, Cell, ResponsiveContainer } from 'recharts';
import ChartWrapper from './ChartWrapper';

const COUNTRY_COLORS: Record<string, string> = {
  CN: '#e53e3e',
  AU: '#d69e2e',
  CL: '#3182ce',
  ZA: '#38a169',
  RU: '#805ad5',
  CD: '#dd6b20',
  AR: '#319795',
  BR: '#00b5d8',
  OTHER: '#718096',
};

interface CountryData {
  country: string;
  name: string;
  tonnes: number;
  share_pct: number;
}

interface Props {
  countries: CountryData[];
  source: string;
  unit: string;
}

export default function ProductionChart({ countries, source, unit }: Props) {
  return (
    <ChartWrapper title="Production by Country" source={source}>
      <ResponsiveContainer width="100%" height={countries.length * 36 + 30}>
        <BarChart layout="vertical" data={countries} margin={{ left: 10, right: 20, top: 0, bottom: 0 }}>
          <XAxis
            type="number"
            domain={[0, 100]}
            tickFormatter={(v: number) => `${v}%`}
            tick={{ fill: '#a0c4e8', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="name"
            width={90}
            tick={{ fill: '#e2e8f0', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              background: '#1e3a5f',
              border: '1px solid #2c5282',
              borderRadius: 8,
              color: '#e2e8f0',
            }}
            formatter={(value: number, _name: string, entry: { payload: CountryData }) => [
              `${value}% (${entry.payload.tonnes.toLocaleString()} ${unit})`,
              'Share',
            ]}
            cursor={{ fill: 'rgba(255,255,255,0.05)' }}
          />
          <Bar dataKey="share_pct" radius={[0, 4, 4, 0]}>
            {countries.map((entry) => (
              <Cell
                key={entry.country}
                fill={COUNTRY_COLORS[entry.country] ?? COUNTRY_COLORS.OTHER}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartWrapper>
  );
}
