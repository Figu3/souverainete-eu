import type { ReactNode } from 'react';

interface Props {
  title: string;
  source: string;
  children: ReactNode;
}

export default function ChartWrapper({ title, source, children }: Props) {
  return (
    <div className="bg-navy-800 rounded-xl p-6">
      <h3 className="text-slate-text font-serif text-lg mb-4">{title}</h3>
      {children}
      <p className="text-xs text-slate-muted mt-3">Source: {source}</p>
    </div>
  );
}
