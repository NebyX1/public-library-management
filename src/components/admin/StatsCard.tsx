import { AdminStatsCard } from '../ui/AdminStatsCard';

interface StatsCardProps {
  label: string;
  value: number | string;
  hint?: string;
  accent?: 'lime' | 'cyan' | 'magenta' | 'orange' | 'yellow';
  icon?: React.ReactNode;
}

export function StatsCard(props: StatsCardProps) {
  return <AdminStatsCard {...props} />;
}
