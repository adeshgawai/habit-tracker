import { Completion } from '@/types';
import { formatDate } from './date';

export const calculateStreaks = (habitId: string, completions: Completion[], relativeTo: Date = new Date()) => {
  const habitCompletions = new Set(
    completions
      .filter((c) => c.habitId === habitId)
      .map((c) => c.date)
  );

  if (habitCompletions.size === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  // Calculate current streak relative to the provided date
  let currentStreak = 0;
  const refDate = new Date(relativeTo);
  const refStr = formatDate(refDate);
  
  const dayBeforeRef = new Date(refDate);
  dayBeforeRef.setDate(dayBeforeRef.getDate() - 1);
  const dayBeforeRefStr = formatDate(dayBeforeRef);

  // If the reference date or the day before is completed, start counting backwards
  const startFromRef = habitCompletions.has(refStr);
  const startFromDayBefore = habitCompletions.has(dayBeforeRefStr);

  if (startFromRef || startFromDayBefore) {
    const checkDate = startFromRef ? new Date(refDate) : dayBeforeRef;
    while (habitCompletions.has(formatDate(checkDate))) {
      currentStreak++;
      checkDate.setDate(checkDate.getDate() - 1);
    }
  }

  // Calculate longest streak
  const sortedDates = Array.from(habitCompletions).sort();
  let longestStreak = 0;
  let tempStreak = 0;

  if (sortedDates.length > 0) {
    tempStreak = 1;
    longestStreak = 1;
    for (let i = 1; i < sortedDates.length; i++) {
      const prevDate = new Date(sortedDates[i - 1]);
      const currDate = new Date(sortedDates[i]);
      // Use time difference to calculate days accurately
      const diff = Math.round((currDate.getTime() - prevDate.getTime()) / (1000 * 3600 * 24));
      
      if (diff === 1) {
        tempStreak++;
      } else {
        tempStreak = 1;
      }
      longestStreak = Math.max(longestStreak, tempStreak);
    }
  }

  return { currentStreak, longestStreak };
};
