'use client';

import { useEffect } from 'react';
import { supabase } from '@/utils/supabase';
import { useRouter } from 'next/navigation';

export default function AuthCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        const url = new URL(window.location.href);
        const code = url.searchParams.get('code');

        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error && process.env.NODE_ENV === 'development') {
            console.error('Error exchanging code for session:', error.message);
          }
        }

        // Check if we have a valid session now
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        if (session && !sessionError) {
          router.push('/dashboard');
        } else {
          if (process.env.NODE_ENV === 'development') {
            console.error('No session found after callback');
          }
          router.push('/login?error=auth_callback_failed');
        }
      } catch (err) {
        if (process.env.NODE_ENV === 'development') {
          console.error('Unexpected error during auth callback:', err);
        }
        router.push('/login?error=unexpected_error');
      }
    };

    handleAuthCallback();
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-white dark:bg-[#050505]">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-rose-500 mx-auto mb-4"></div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Verifying your email...</h1>
        <p className="text-gray-500 dark:text-gray-400">Please wait while we complete the sign-in process.</p>
      </div>
    </div>
  );
}
