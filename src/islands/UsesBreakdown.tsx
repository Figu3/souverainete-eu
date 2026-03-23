import { BarChart, Bar, XAxis, YAxis, Tooltip, Cell, ResponsiveContainer } from 'recharts';
import ChartWrapper from './ChartWrapper';

const SECTOR_COLORS = ['#ecc94b', '#3182ce', '#38a169', '#805ad5', '#dd6b20', '#718096'];

interface UseData {
  sector: string;
  share_pct: number;
}

interface Props {
  uses: UseData[];
}

export default function UsesBreakdown({ uses }: Props) {
  return (
    <ChartWrapper title="End-Use Sectors" source="USGS / Industry reports">
      <ResponsiveContainer width="100%" height={uses.length * 36 + 30}>
        <BarChart layout="vertical" data={uses} margin={{ left: 10, right: 20, top: 0, bottom: 0 }}>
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
            dataKey="sector"
            width={160}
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
            formatter={(value: number) => [`${value}%`, 'Share']}
            cursor={{ fill: 'rgba(255,255,255,0.05)' }}
          />
          <Bar dataKey="share_pct" radius={[0, 4, 4, 0]}>
            {uses.map((_entry, idx) => (
              <Cell key={idx} fill={SECTOR_COLORS[idx % SECTOR_COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartWrapper>
  );
}
