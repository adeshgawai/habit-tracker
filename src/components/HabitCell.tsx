'use client';

import { formatDate } from '@/utils/date';

interface HabitCellProps {
  date: Date;
  isCompleted: boolean;
  onToggle: (dateStr: string) => void;
  color: string;
}

export default function HabitCell({ date, isCompleted, onToggle, color }: HabitCellProps) {
  const dateStr = formatDate(date);
  const todayStr = formatDate(new Date());
  const isToday = dateStr === todayStr;
  const isFuture = dateStr > todayStr;

  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!isFuture) {
          onToggle(dateStr);
        }
      }}
      disabled={isFuture}
      className={`
        w-6 h-6 border transition-all duration-500 flex items-center justify-center rounded-lg
        ${isFuture ? 'opacity-20 cursor-not-allowed' : 'cursor-pointer'}
        ${isCompleted 
          ? 'shadow-md shadow-current animate-pop' 
          : 'bg-white/40 dark:bg-black/40 border-gray-200 dark:border-gray-800'
        }
        ${!isFuture && !isCompleted ? 'hover:border-gray-300 dark:hover:border-gray-700' : ''}
        ${isToday && !isCompleted ? 'ring-2 ring-rose-500/30' : ''}
      `}
      style={{ 
        backgroundColor: isCompleted ? color : undefined,
        borderColor: isCompleted ? color : undefined,
        color: color // used for shadow color if needed
      }}
      title={isFuture ? undefined : dateStr}
      aria-label={`Toggle habit for ${dateStr}`}
    >
      {isCompleted && (
        <div className="w-1.5 h-1.5 bg-white rounded-full shadow-sm" />
      )}
    </button>
  );
}