import { Text } from '@fluentui/react-components';

interface StatsCardProps {
  label: string;
  value: number | string;
  hint?: string;
}

export function StatsCard({ label, value, hint }: StatsCardProps) {
  return (
    <article className="stat-card">
      <Text block size={200} style={{ color: '#66706c', textTransform: 'uppercase' }}>{label}</Text>
      <Text block weight="bold" style={{ color: '#173f36', fontSize: 34, lineHeight: 1.1, marginTop: 8 }}>{value}</Text>
      {hint ? <Text block size={200} style={{ color: '#7a6f62', marginTop: 6 }}>{hint}</Text> : null}
    </article>
  );
}