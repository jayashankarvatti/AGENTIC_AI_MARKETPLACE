import { Star } from 'lucide-react';

interface ReputationBadgeProps {
  score: number;
  reviewCount: number;
  size?: 'sm' | 'md' | 'lg';
}

export default function ReputationBadge({
  score,
  reviewCount,
  size = 'md',
}: ReputationBadgeProps) {
  const sizeClasses = {
    sm: 'text-xs px-2 py-1',
    md: 'text-sm px-3 py-2',
    lg: 'text-base px-4 py-3',
  };

  const barWidth = (score / 5) * 100;

  return (
    <div className={`bg-dark-light border border-gray-700 rounded-lg ${sizeClasses[size]}`}>
      <div className="flex items-center space-x-2 mb-2">
        <div className="flex items-center space-x-1">
          <Star size={16} className="text-algo-teal fill-algo-teal" />
          <span className="text-white font-semibold">{score.toFixed(1)}</span>
        </div>
        <span className="text-gray-500">({reviewCount} reviews)</span>
      </div>
      <div className="w-full bg-gray-800 rounded-full h-2">
        <div
          className="bg-gradient-to-r from-algo-teal to-algo-green h-2 rounded-full transition-all"
          style={{ width: `${barWidth}%` }}
        />
      </div>
    </div>
  );
}
