import { Suspense } from 'react';
import Auth from '@/components/Auth';

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center bg-white dark:bg-[#050505]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-rose-500 mx-auto mb-4"></div>
      </div>
    }>
      <Auth />
    </Suspense>
  );
}
