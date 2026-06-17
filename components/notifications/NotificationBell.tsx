'use client';

import Link from 'next/link';
import { Bell, CheckCheck, X } from 'lucide-react';
import { useNotifications } from '@/hooks/useNotifications';

interface Props {
  enabled?: boolean;
  chatBasePath?: '/dashboard/classes' | '/teacher/classes';
}

export default function NotificationBell({ enabled = true, chatBasePath }: Props) {
  const { notifications, unreadCount, open, setOpen, markRead, markAllRead } =
    useNotifications(enabled, chatBasePath);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="relative p-2 rounded-lg hover:bg-white/5 transition-colors"
        style={{ color: '#8B92A5' }}
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-teal-500 text-[10px] font-bold text-white flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div
            className="absolute right-0 mt-2 w-80 sm:w-96 z-50 rounded-xl border shadow-xl overflow-hidden"
            style={{ background: '#1A1F2E', borderColor: '#2A2F3E' }}
          >
            <div
              className="flex items-center justify-between px-4 py-3 border-b"
              style={{ borderColor: '#2A2F3E' }}
            >
              <p className="text-sm font-semibold text-white">Notifications</p>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={() => markAllRead()}
                    className="text-xs text-teal-400 hover:text-teal-300 flex items-center gap-1"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    Mark all read
                  </button>
                )}
                <button type="button" onClick={() => setOpen(false)} className="text-gray-500 hover:text-gray-300">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="max-h-80 overflow-y-auto">
              {notifications.length === 0 ? (
                <p className="text-sm text-gray-500 px-4 py-8 text-center">No notifications yet</p>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`px-4 py-3 border-b transition-colors ${
                      n.readAt ? 'opacity-70' : 'bg-teal-500/5'
                    }`}
                    style={{ borderColor: '#2A2F3E' }}
                  >
                    {n.link ? (
                      <Link
                        href={n.link}
                        onClick={() => {
                          if (!n.readAt) markRead(n.id);
                          setOpen(false);
                        }}
                        className="block"
                      >
                        <p className="text-sm font-medium text-white">{n.title}</p>
                        <p className="text-xs text-gray-400 mt-0.5 line-clamp-2">{n.body}</p>
                        <p className="text-[10px] text-gray-600 mt-1">
                          {new Date(n.createdAt).toLocaleString()}
                        </p>
                      </Link>
                    ) : (
                      <button
                        type="button"
                        className="text-left w-full"
                        onClick={() => !n.readAt && markRead(n.id)}
                      >
                        <p className="text-sm font-medium text-white">{n.title}</p>
                        <p className="text-xs text-gray-400 mt-0.5 line-clamp-2">{n.body}</p>
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
