'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { io, Socket } from 'socket.io-client';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { getWsBaseUrl } from '@/lib/wsUrl';

export type AppNotification = {
  id: string;
  type: string;
  title: string;
  body: string;
  link?: string | null;
  readAt?: string | null;
  createdAt: string;
};

export type ClassChatToast = {
  classroomId: string;
  classroomName: string;
  senderId: string;
  senderName: string;
  isTeacher: boolean;
  messageType: string;
  preview: string;
};

export function useNotifications(
  enabled: boolean,
  chatBasePath?: '/dashboard/classes' | '/teacher/classes',
) {
  const pathname = usePathname();
  const router = useRouter();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);
  const socketRef = useRef<Socket | null>(null);

  const showChatToast = useCallback(
    (data: ClassChatToast) => {
      if (!chatBasePath) return;

      const chatPath = `${chatBasePath}/${data.classroomId}/chat`;
      if (pathname === chatPath) return;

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
    },
    [chatBasePath, pathname, router],
  );

  const refresh = useCallback(async () => {
    try {
      const res = await api.getNotifications(20);
      setNotifications(res.notifications || []);
      setUnreadCount(res.unreadCount ?? 0);
    } catch (e) {
      console.error('Failed to load notifications', e);
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;
    refresh();
  }, [enabled, refresh]);

  useEffect(() => {
    if (!enabled) return;

    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
    if (!token) return;

    const socket = io(`${getWsBaseUrl()}/realtime`, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });
    socketRef.current = socket;

    socket.on('notification', (n: AppNotification) => {
      setNotifications((prev) => [n, ...prev].slice(0, 30));
      setUnreadCount((c) => c + 1);
    });

    socket.on('chat:toast', (payload: ClassChatToast) => {
      showChatToast(payload);
    });

    return () => {
      socket.off('chat:toast');
      socket.disconnect();
      socketRef.current = null;
    };
  }, [enabled, showChatToast]);

  const markRead = useCallback(async (id: string) => {
    const res = await api.markNotificationRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, readAt: new Date().toISOString() } : n)),
    );
    setUnreadCount(res.unreadCount ?? 0);
  }, []);

  const markAllRead = useCallback(async () => {
    await api.markAllNotificationsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, readAt: n.readAt || new Date().toISOString() })));
    setUnreadCount(0);
  }, []);

  return {
    notifications,
    unreadCount,
    open,
    setOpen,
    refresh,
    markRead,
    markAllRead,
  };
}
