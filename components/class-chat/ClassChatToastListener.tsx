'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { io, Socket } from 'socket.io-client';
import { toast } from 'sonner';
import { getWsBaseUrl } from '@/lib/wsUrl';
import type { ClassChatToast } from '@/hooks/useNotifications';

type Props = {
  enabled?: boolean;
  chatBasePath: '/dashboard/classes' | '/teacher/classes';
};

/** Listens for class chat toasts when the main header (NotificationBell) is hidden, e.g. on chat page. */
export function ClassChatToastListener({ enabled = true, chatBasePath }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const socketRef = useRef<Socket | null>(null);
  const pathnameRef = useRef(pathname);

  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  useEffect(() => {
    if (!enabled) return;

    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
    if (!token) return;

    const socket = io(`${getWsBaseUrl()}/realtime`, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });
    socketRef.current = socket;

    socket.on('chat:toast', (data: ClassChatToast) => {
      const chatPath = `${chatBasePath}/${data.classroomId}/chat`;
      if (pathnameRef.current === chatPath) return;

      const senderLabel = data.isTeacher ? `${data.senderName} (Teacher)` : data.senderName;
      toast(data.classroomName, {
        description: `${senderLabel}: ${data.preview}`,
        duration: 5000,
        position: 'top-right',
        action: {
          label: 'Open',
          onClick: () => router.push(chatPath),
        },
      });
    });

    return () => {
      socket.off('chat:toast');
      socket.disconnect();
      socketRef.current = null;
    };
  }, [enabled, chatBasePath, router]);

  return null;
}
