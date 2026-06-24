'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

export default function DocumentsRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/dashboard/exam-genie?tab=materials');
  }, [router]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
      <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
      <p className="text-sm text-gray-400">Redirecting to ExamGenie materials…</p>
    </div>
  );
}
