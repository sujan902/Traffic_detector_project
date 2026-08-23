import { QueueHealth } from '../types';

export default function QueueHealthBadge({ health }: { health: QueueHealth }) {
  const getBadgeClass = (level: string) => {
    switch (level) {
      case 'LOW':
        return 'badge-low';
      case 'MODERATE':
        return 'badge-moderate';
      case 'HIGH':
        return 'badge-high';
      case 'CRITICAL':
        return 'badge-critical';
      default:
        return 'badge-low';
    }
  };

  return (
    <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold ${getBadgeClass(health.level)}`}>
      <span>{health.icon}</span>
      <span>{health.label}</span>
      <span className="text-[10px] opacity-75">({health.description})</span>
    </div>
  );
}
