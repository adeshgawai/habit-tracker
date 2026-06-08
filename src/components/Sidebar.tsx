'use client';

import { useState, useEffect } from 'react';
import { User } from '@supabase/supabase-js';

interface SidebarProps {
  onAddHabit: (name: string) => void;
  user?: User | null;
  onLogout?: () => void;
  isOpen?: boolean;
  onToggle?: () => void;
}

export default function Sidebar({ onAddHabit, isOpen, onToggle }: SidebarProps) {
  const [name, setName] = useState('');
  const [isDark, setIsDark] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
      requestAnimationFrame(() => {
        setIsDark(true);
        document.documentElement.classList.add('dark');
      });
    }
  }, []);

  const toggleTheme = () => {
    const newDark = !isDark;
    setIsDark(newDark);
    if (newDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim() && !isSubmitting) {
      setIsSubmitting(true);
      try {
        await onAddHabit(name.trim());
        setName('');
        if (window.innerWidth < 768 && onToggle) {
          onToggle(); // Close on mobile after adding
        }
      } catch (err) {
        console.error('Failed to add habit:', err);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/20 dark:bg-black/40 backdrop-blur-sm z-[60] md:hidden"
          onClick={onToggle}
        />
      )}

      <aside className={`
        fixed md:relative inset-y-0 left-0 z-[70]
        w-64 glass border-r border-gray-200/50 dark:border-gray-800/50 p-6 flex flex-col h-full 
        transition-transform duration-500 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="flex items-center justify-between mb-12">
          <h1 className="text-2xl font-black tracking-tighter bg-gradient-to-br from-rose-500 to-orange-500 bg-clip-text text-transparent">
            tick-habit.
          </h1>
          <div className="flex items-center gap-2">
            <button 
              onClick={toggleTheme}
              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-all active:scale-90"
              title="Toggle Theme"
            >
              {isDark ? '🌙' : '☀️'}
            </button>
            <button 
              onClick={onToggle}
              className="md:hidden w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-all"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
            </button>
          </div>
        </div>
        
        <form onSubmit={handleSubmit} className="mb-12">
          <label className="block text-[10px] font-black text-gray-400 mb-3 uppercase tracking-[0.2em] px-1 flex justify-between">
            <span>New Habit</span>
            <span className={name.length > 90 ? 'text-rose-500' : ''}>{name.length}/100</span>
          </label>
          <div className="relative group">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={100}
              placeholder="e.g. Meditate"
              disabled={isSubmitting}
              className="w-full p-3 pl-4 pr-10 border-2 border-gray-100 dark:border-gray-900 rounded-2xl bg-white/50 dark:bg-black/50 focus:border-rose-500/50 focus:ring-4 focus:ring-rose-500/10 outline-none transition-all text-sm font-medium disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={isSubmitting || !name.trim()}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center bg-rose-500 text-white rounded-xl shadow-lg shadow-rose-500/30 hover:bg-rose-600 transition-all active:scale-90 disabled:opacity-50 disabled:bg-gray-400 disabled:shadow-none"
            >
              {isSubmitting ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
              )}
            </button>
          </div>
        </form>

        <div className="mt-auto">
          <div className="p-5 rounded-3xl bg-gradient-to-br from-rose-500/5 to-orange-500/5 border border-rose-500/10">
            <p className="text-[11px] text-gray-500 dark:text-gray-400 font-bold leading-relaxed tracking-tight">
              Small wins every day lead to big results.
            </p>
            <div className="mt-4 flex items-center gap-2">
              <div className="flex -space-x-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="w-5 h-5 rounded-full border-2 border-white dark:border-black bg-gray-200 dark:bg-gray-800" />
                ))}
              </div>
              <span className="text-[9px] font-black text-rose-500 uppercase tracking-tighter">
                +1.2k others
              </span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
