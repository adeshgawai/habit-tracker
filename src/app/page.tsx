'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Landing from '@/components/Landing';
import { useHabits } from '@/hooks/useHabits';

export default function Home() {
  const { user, isInitialized } = useHabits();
  const router = useRouter();

  useEffect(() => {
    if (isInitialized && user) {
      router.push('/dashboard');
    }
  }, [isInitialized, user, router]);

  if (!isInitialized) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-white dark:bg-black">
        <div className="animate-pulse text-rose-500 font-black text-4xl tracking-tighter">
          tick-habit.
        </div>
      </div>
    );
  }

  // If user is logged in, they will be redirected by the useEffect.
  // We only show landing to unauthenticated users.
  return <Landing />;
}
