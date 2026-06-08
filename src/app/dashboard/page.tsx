'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import HabitGrid from '@/components/HabitGrid';
import { useHabits } from '@/hooks/useHabits';

export default function DashboardPage() {
  const { 
    habits, 
    user,
    logout,
    addHabit, 
    deleteHabit,
    toggleCompletion, 
    isCompleted, 
    getStreaks,
    getMomentum,
    isInitialized 
  } = useHabits();
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showLimitModal, setShowLimitModal] = useState(false);

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  const handleAddHabit = async (name: string) => {
    if (!user && habits.length >= 3) {
      setShowLimitModal(true);
      throw new Error('Guest limit reached');
    }
    await addHabit(name);
  };

  if (!isInitialized) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-white dark:bg-black">
        <div className="animate-pulse text-rose-500 font-black text-4xl tracking-tighter">
          tick-habit.
        </div>
      </div>
    );
  }

  return (
    <main className="flex h-screen bg-white dark:bg-[#050505] text-gray-900 dark:text-gray-100 overflow-hidden font-sans relative">
      <Sidebar 
        onAddHabit={handleAddHabit} 
        isOpen={isMenuOpen}
        onToggle={() => setIsMenuOpen(!isMenuOpen)}
      />
      
      {/* Limit Reached Modal */}
      {showLimitModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
          <div className="bg-white dark:bg-[#0A0A0A] border border-gray-100 dark:border-gray-800 p-8 rounded-3xl shadow-2xl max-w-md w-full animate-in zoom-in-95 duration-300">
            <div className="w-12 h-12 bg-rose-100 dark:bg-rose-500/20 rounded-2xl flex items-center justify-center mb-6 mx-auto">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-rose-500" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><path d="M8 12h8"/><path d="M12 8v8"/></svg>
            </div>
            <h3 className="text-xl font-black text-center text-gray-900 dark:text-white mb-2 tracking-tight">Limit Reached</h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm text-center mb-8 font-medium">
              Guests can only track up to 3 habits. Please log in to your account to track unlimited habits and save your progress across devices.
            </p>
            <div className="flex flex-col gap-3">
              <button 
                onClick={() => router.push('/login')}
                className="w-full py-3.5 bg-rose-500 hover:bg-rose-600 text-white font-bold rounded-xl transition-all shadow-lg shadow-rose-500/20 active:scale-95"
              >
                Log In or Sign Up
              </button>
              <button 
                onClick={() => setShowLimitModal(false)}
                className="w-full py-3.5 bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 font-bold rounded-xl transition-all active:scale-95"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Right Auth UI */}
      <div className="absolute top-4 right-4 md:top-6 md:right-8 z-50 flex items-center gap-4">
        {user ? (
          <div className="flex items-center gap-3 bg-white/70 dark:bg-[#0A0A0A]/70 backdrop-blur-xl pl-4 pr-2 py-2 rounded-full border border-gray-200/50 dark:border-gray-800/50 shadow-lg shadow-gray-200/20 dark:shadow-black/40 animate-in fade-in slide-in-from-right-4 duration-500">
            
            <div className="hidden sm:flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-rose-500 to-orange-500 flex items-center justify-center shadow-inner">
                <span className="text-white text-xs font-black uppercase">
                  {user.email ? user.email.charAt(0) : 'U'}
                </span>
              </div>
              <div className="flex flex-col mr-2">
                <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Account</span>
                <span className="text-xs font-bold text-gray-700 dark:text-gray-300 max-w-[120px] md:max-w-[150px] truncate leading-none" title={user.email}>
                  {user.email}
                </span>
              </div>
            </div>

            {/* Divider for desktop */}
            <div className="hidden sm:block w-px h-6 bg-gray-200 dark:bg-gray-800"></div>

            <button
              onClick={handleLogout}
              className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-900 text-gray-500 hover:bg-rose-100 dark:hover:bg-rose-500/20 hover:text-rose-600 dark:hover:text-rose-400 transition-all group"
              title="Sign Out"
            >
              <svg className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        ) : (
          <a
            href="/login"
            className="px-4 py-2 md:px-6 md:py-2.5 text-xs font-bold text-white bg-rose-500 hover:bg-rose-600 rounded-xl transition-all shadow-lg shadow-rose-500/20 active:scale-95"
          >
            Login
          </a>
        )}
      </div>

      <HabitGrid 
        habits={habits} 
        onDeleteHabit={deleteHabit}
        toggleCompletion={toggleCompletion} 
        isCompleted={isCompleted}
        getStreaks={getStreaks}
        getMomentum={getMomentum}
        onMenuToggle={() => setIsMenuOpen(!isMenuOpen)}
      />
    </main>
  );
}
