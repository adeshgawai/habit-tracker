'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';

export default function Landing() {
  const [isDark, setIsDark] = useState(false);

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

  return (
    <div className="min-h-screen bg-white dark:bg-[#050505] text-gray-900 dark:text-gray-100 font-sans selection:bg-rose-100 dark:selection:bg-rose-900/30">
      {/* Navigation */}
      <nav className="max-w-7xl mx-auto px-6 py-8 flex justify-between items-center">
        <div className="text-2xl font-black tracking-tighter text-rose-500">
          tick-habit.
        </div>
        <div className="space-x-8 flex items-center">
          <button 
            onClick={toggleTheme}
            className="w-10 h-10 flex items-center justify-center rounded-2xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-all active:scale-90 border border-transparent hover:border-gray-200 dark:hover:border-gray-700"
            title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {isDark ? (
              <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z" />
              </svg>
            ) : (
              <svg className="w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z" />
              </svg>
            )}
          </button>
          <Link href="/login" className="text-sm font-medium text-gray-500 hover:text-rose-500 transition-colors hidden sm:block">
            Login
          </Link>
          <Link 
            href="/dashboard" 
            className="px-5 py-2.5 bg-rose-500 hover:bg-rose-600 text-white text-sm font-bold rounded-full transition-all shadow-lg shadow-rose-500/20 active:scale-95"
          >
            Start Tracking
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-6 pt-20 pb-32 text-center">
        <div className="inline-block px-4 py-1.5 mb-8 text-[10px] font-bold uppercase tracking-[0.2em] text-rose-500 bg-rose-50 dark:bg-rose-500/10 rounded-full">
          Simplicity is the ultimate sophistication
        </div>
        <h1 className="text-6xl md:text-8xl font-black tracking-tighter mb-8 leading-[0.9]">
          Build habits that <br />
          <span className="text-rose-500">actually stick.</span>
        </h1>
        <p className="max-w-2xl mx-auto text-lg md:text-xl text-gray-500 dark:text-gray-400 font-medium mb-12 leading-relaxed">
          Tick-habit is a minimal habit tracker designed to help you stay consistent through visual momentum and simple daily tracking. No clutter, just progress.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link 
            href="/dashboard" 
            className="w-full sm:w-auto px-8 py-4 bg-rose-500 hover:bg-rose-600 text-white font-black rounded-2xl transition-all shadow-xl shadow-rose-500/25 active:scale-[0.98] text-lg"
          >
            Start Your Streak
          </Link>
          <Link 
            href="#features" 
            className="w-full sm:w-auto px-8 py-4 bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-900 dark:text-white font-bold rounded-2xl transition-all active:scale-[0.98] text-lg"
          >
            See How it Works
          </Link>
        </div>

        {/* Preview Image / Placeholder */}
        <div className="mt-24 relative max-w-5xl mx-auto">
          <div className="absolute -inset-1 bg-gradient-to-r from-rose-500 to-violet-500 rounded-[2.5rem] blur opacity-20 dark:opacity-40"></div>
          <div className="relative aspect-[16/10] bg-white dark:bg-[#0A0A0A] border border-gray-100 dark:border-gray-800 rounded-[2rem] shadow-2xl overflow-hidden flex items-center justify-center group">
            <div className="text-center p-12">
              <div className="w-16 h-16 bg-rose-500 rounded-2xl mx-auto mb-6 flex items-center justify-center shadow-lg shadow-rose-500/30 group-hover:scale-110 transition-transform duration-500">
                <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="text-sm font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500">Minimal Interface. Maximum Results.</p>
            </div>
            
            {/* Minimal Grid Background */}
            <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 0)', backgroundSize: '24px 24px' }}></div>
          </div>
        </div>
      </main>

      {/* Features Section */}
      <section id="features" className="py-32 bg-gray-50 dark:bg-[#080808]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-3 gap-12">
            <div className="space-y-4">
              <div className="w-12 h-12 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl flex items-center justify-center text-xl">✨</div>
              <h3 className="text-xl font-bold tracking-tight">Radically Minimal</h3>
              <p className="text-gray-500 dark:text-gray-400 font-medium leading-relaxed">Designed to be invisible. Track your habits in seconds without the friction of complex apps.</p>
            </div>
            <div className="space-y-4">
              <div className="w-12 h-12 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl flex items-center justify-center text-xl">🔥</div>
              <h3 className="text-xl font-bold tracking-tight">Visual Momentum</h3>
              <p className="text-gray-500 dark:text-gray-400 font-medium leading-relaxed">Watch your streaks grow and maintain your momentum with beautiful, color-coded habit grids.</p>
            </div>
            <div className="space-y-4">
              <div className="w-12 h-12 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl flex items-center justify-center text-xl">📊</div>
              <h3 className="text-xl font-bold tracking-tight">Smart Analytics</h3>
              <p className="text-gray-500 dark:text-gray-400 font-medium leading-relaxed">Gain insights into your performance with momentum percentages and streak counting.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-gray-100 dark:border-gray-900">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-sm text-gray-400 font-medium">© 2026 tick-habit. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
