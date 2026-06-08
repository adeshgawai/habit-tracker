'use client';

import { useState, useEffect } from 'react';
import { Habit } from '@/types';
import HabitCell from './HabitCell';
import { getDaysInMonth, formatDate } from '@/utils/date';

interface HabitGridProps {
  habits: Habit[];
  onDeleteHabit: (habitId: string) => void;
  toggleCompletion: (habitId: string, date: string) => void;
  isCompleted: (habitId: string, date: string) => boolean;
  getStreaks: (habitId: string, relativeTo?: Date) => { currentStreak: number; longestStreak: number };
  getMomentum: (habitId: string, relativeTo?: Date) => number;
  onMenuToggle?: () => void;
}

export default function HabitGrid({ habits, onDeleteHabit, toggleCompletion, isCompleted, getStreaks, getMomentum, onMenuToggle }: HabitGridProps) {
  const [mounted, setMounted] = useState(false);
  const [viewDate, setViewDate] = useState(new Date());
  
  useEffect(() => {
    const handle = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(handle);
  }, []);

  if (!mounted) return null;

  const currentYear = viewDate.getFullYear();
  const currentMonth = viewDate.getMonth();
  const days = getDaysInMonth(currentYear, currentMonth);
  const currentMonthName = new Intl.DateTimeFormat('en-US', { month: 'long' }).format(viewDate);

  const goToPreviousMonth = () => {
    setViewDate(new Date(currentYear, currentMonth - 1, 1));
  };

  const goToNextMonth = () => {
    setViewDate(new Date(currentYear, currentMonth + 1, 1));
  };

  const goToCurrentMonth = () => {
    setViewDate(new Date());
  };

  return (
    <div className="flex-1 flex flex-col min-w-0 pixel-grid transition-all duration-500 relative">
      <div className="p-4 md:p-8 pb-4 flex items-center">
        <div className="flex items-center gap-3 md:gap-6 flex-wrap">
          <button 
            onClick={onMenuToggle}
            className="md:hidden shrink-0 w-10 h-10 flex items-center justify-center rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800 text-gray-500"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
          </button>

          <div className="flex flex-col">
            <h2 className="text-2xl md:text-3xl font-black tracking-tight text-gray-900 dark:text-white">
              {currentMonthName}
            </h2>
            <span className="text-xs font-bold text-rose-500 uppercase tracking-[0.3em]">
              {currentYear}
            </span>
          </div>
          
          <div className="flex items-center bg-white/50 dark:bg-black/50 p-1 md:p-1.5 rounded-xl md:rounded-2xl border border-gray-100 dark:border-gray-900 shadow-sm backdrop-blur-md ml-1 md:ml-0">
            <button
              onClick={goToPreviousMonth}
              className="p-1.5 md:p-2 rounded-lg md:rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-rose-500 transition-all active:scale-90"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" className="md:w-[18px] md:h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
            </button>
            <button
              onClick={goToCurrentMonth}
              className="block px-3 md:px-4 py-1.5 text-[10px] md:text-[11px] font-black uppercase tracking-tighter text-gray-500 hover:text-rose-500 transition-colors"
            >
              Today
            </button>
            <button
              onClick={goToNextMonth}
              className="p-1.5 md:p-2 rounded-lg md:rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-rose-500 transition-all active:scale-90"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" className="md:w-[18px] md:h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto relative">
        <div className="inline-block min-w-full p-4 md:p-8 pt-0 pb-12">
          <table className="border-separate border-spacing-x-1 border-spacing-y-4">
            <thead>
              <tr className="sticky top-0 z-20">
                <th className="sticky left-0 top-0 z-30 bg-white dark:bg-[#050505] w-36 min-w-[144px] text-left px-2 py-3 text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100 dark:border-gray-900 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.07)] dark:shadow-[0_2px_10px_-3px_rgba(0,0,0,0.3)]">
                  Habit
                </th>
                {days.map((day) => {
                  const isSunday = day.getDay() === 0;
                  return (
                    <th 
                      key={day.toISOString()} 
                      className={`text-center min-w-[36px] py-3 bg-white dark:bg-[#050505] border-b border-gray-100 dark:border-gray-900 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.07)] dark:shadow-[0_2px_10px_-3px_rgba(0,0,0,0.3)] ${isSunday ? 'border-r border-r-gray-100 dark:border-r-gray-800 pr-2' : ''}`}
                    >
                      <div className="flex flex-col items-center">
                        <span className="text-[8px] uppercase font-black text-gray-400 tracking-tighter">
                          {day.toLocaleDateString('en-US', { weekday: 'narrow' })}
                        </span>
                        <span className={`text-sm font-bold ${day.getDate() === new Date().getDate() && day.getMonth() === new Date().getMonth() ? 'text-rose-500' : 'text-gray-400'}`}>
                          {day.getDate()}
                        </span>
                      </div>
                    </th>
                  );
                })}
                {/* Spacer column for right edge */}
                <th className="min-w-[40px] bg-white dark:bg-[#050505] border-b border-gray-100 dark:border-gray-900 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.07)] dark:shadow-[0_2px_10px_-3px_rgba(0,0,0,0.3)]"></th>
              </tr>
            </thead>
            <tbody>
              {habits.map((habit) => {
                const today = new Date();
                const isCurrentMonth = viewDate.getMonth() === today.getMonth() && viewDate.getFullYear() === today.getFullYear();
                
                // For metrics, use today if current month, otherwise last day of the view month
                const metricsDate = isCurrentMonth 
                  ? today 
                  : new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0);

                const { currentStreak, longestStreak } = getStreaks(habit.id, metricsDate);
                const momentum = getMomentum(habit.id, metricsDate);
                
                return (
                  <tr key={habit.id} className="group">
                    <td className="sticky left-0 z-10 bg-white dark:bg-[#050505] w-36 min-w-[144px]">
                      <div className="glass p-3 rounded-2xl border border-gray-100/50 dark:border-gray-800/50 shadow-sm flex flex-col gap-1.5 group-hover:border-rose-500/20 transition-all duration-500">
                        <div className="flex items-center justify-between">
                          <span className="font-black text-gray-900 dark:text-white text-sm tracking-tight truncate max-w-[90px]">{habit.name}</span>
                          <button
                            onClick={() => onDeleteHabit(habit.id)}
                            className="md:opacity-0 group-hover:opacity-100 p-0.5 text-gray-300 hover:text-rose-500 transition-all"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                          </button>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex gap-2">
                            <div className="flex flex-col">
                              <span className="text-[8px] font-black text-gray-400 uppercase tracking-widest">Now</span>
                              <span className="text-[11px] font-black text-rose-500">{currentStreak}d</span>
                            </div>
                            <div className="flex flex-col border-l border-gray-100 dark:border-gray-800 pl-2">
                              <span className="text-[8px] font-black text-gray-400 uppercase tracking-widest">Heat</span>
                              <span className={`text-[11px] font-black ${momentum > 50 ? 'text-orange-500' : 'text-gray-500'}`}>{momentum}%</span>
                            </div>
                          </div>
                          
                          <div className="flex flex-col items-end">
                            <span className="text-[8px] font-black text-gray-400 uppercase tracking-widest">Best</span>
                            <span className="text-[11px] font-black text-gray-500 dark:text-gray-400">{longestStreak}d</span>
                          </div>
                        </div>
                      </div>
                    </td>
                    {days.map((day) => {
                      const isSunday = day.getDay() === 0;
                      return (
                        <td key={day.toISOString()} className={`text-center p-0 ${isSunday ? 'border-r border-r-gray-100 dark:border-r-gray-800 pr-2' : ''}`}>
                          <div className="flex justify-center">
                            <HabitCell
                              date={day}
                              isCompleted={isCompleted(habit.id, formatDate(day))}
                              onToggle={(dateStr) => toggleCompletion(habit.id, dateStr)}
                              color={habit.color}
                            />
                          </div>
                        </td>
                      );
                    })}
                    {/* Spacer cell */}
                    <td className="w-10"></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        
        {habits.length === 0 && (
          <div className="flex flex-col items-center justify-center h-64 text-gray-400 opacity-50">
            <p className="text-sm font-black uppercase tracking-[0.2em]">Start your journey</p>
          </div>
        )}
      </div>
    </div>
  );
}