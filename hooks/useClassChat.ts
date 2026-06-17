'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { api } from '@/lib/api';
import { getWsBaseUrl } from '@/lib/wsUrl';

export type ClassChatMessage = {
  id: string;
  classroomId: string;
  messageType: string;
  content: string | null;
  fileUrl: string | null;
  fileName: string | null;
  mimeType: string | null;
  fileSize: number | null;
  durationSec: number | null;
  replyToId: string | null;
  createdAt: string;
  sender: { id: string; name: string; role: string };
  isTeacher: boolean;
};

type ClassroomInfo = { id: string; name: string; subject: string };

export function useClassChat(classroomId: string, currentUserId?: string) {
  const [messages, setMessages] = useState<ClassChatMessage[]>([]);
  const [classroom, setClassroom] = useState<ClassroomInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);
  const [sending, setSending] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const seenIds = useRef(new Set<string>());

  const appendMessage = useCallback((msg: ClassChatMessage) => {
    if (seenIds.current.has(msg.id)) return;
    seenIds.current.add(msg.id);
    setMessages((prev) => [...prev, msg]);
  }, []);

  const loadInitial = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getClassChatMessages(classroomId);
      const list: ClassChatMessage[] = res.messages || [];
      seenIds.current = new Set(list.map((m) => m.id));
      setMessages(list);
      setClassroom(res.classroom || null);
      setHasMore(Boolean(res.hasMore));
      setNextCursor(res.nextCursor || null);
    } catch (e) {
      console.error('Failed to load chat', e);
    } finally {
      setLoading(false);
    }
  }, [classroomId]);

  const loadMore = useCallback(async () => {
    if (!hasMore || !nextCursor || loadingMore) return;
    setLoadingMore(true);
    try {
      const res = await api.getClassChatMessages(classroomId, nextCursor);
      const older: ClassChatMessage[] = res.messages || [];
      older.forEach((m) => seenIds.current.add(m.id));
      setMessages((prev) => [...older, ...prev]);
      setHasMore(Boolean(res.hasMore));
      setNextCursor(res.nextCursor || null);
    } catch (e) {
      console.error('Failed to load more messages', e);
    } finally {
      setLoadingMore(false);
    }
  }, [classroomId, hasMore, nextCursor, loadingMore]);

  useEffect(() => {
    if (!classroomId) return;
    loadInitial();
  }, [classroomId, loadInitial]);

  useEffect(() => {
    if (!classroomId) return;

    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
    if (!token) return;

    const socket = io(`${getWsBaseUrl()}/realtime`, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      socket.emit('join_classroom', { classroomId }, (ack: { ok?: boolean }) => {
        if (!ack?.ok) console.warn('Could not join classroom room');
      });
    });

    socket.on('disconnect', () => setConnected(false));

    socket.on('chat:message', (msg: ClassChatMessage) => {
      if (msg.classroomId === classroomId) {
        appendMessage(msg);
      }
    });

    return () => {
      socket.emit('leave_classroom', { classroomId });
      socket.disconnect();
      socketRef.current = null;
      setConnected(false);
    };
  }, [classroomId, appendMessage]);

  const sendText = useCallback(
    async (content: string) => {
      const text = content.trim();
      if (!text || sending) return false;
      setSending(true);
      try {
        const socket = socketRef.current;
        if (socket?.connected) {
          const ack = await new Promise<{ ok?: boolean; error?: string }>((resolve) => {
            socket.emit(
              'chat:send',
              { classroomId, messageType: 'text', content: text },
              resolve,
            );
          });
          if (!ack?.ok) throw new Error(ack?.error || 'Send failed');
        } else {
          const res = await api.sendClassChatMessage(classroomId, {
            messageType: 'text',
            content: text,
          });
          if (res.message) appendMessage(res.message);
        }
        return true;
      } catch (e: any) {
        console.error(e);
        throw e;
      } finally {
        setSending(false);
      }
    },
    [classroomId, sending, appendMessage],
  );

  const sendAttachment = useCallback(
    async (file: File, messageType: 'image' | 'document' | 'voice', caption?: string, durationSec?: number) => {
      if (sending) return false;
      setSending(true);
      try {
        const uploaded = await api.uploadClassChatFile(classroomId, file, messageType);
        const payload = {
          messageType,
          content: caption?.trim() || undefined,
          fileUrl: uploaded.fileUrl,
          fileName: uploaded.fileName,
          mimeType: uploaded.mimeType,
          fileSize: uploaded.fileSize,
          durationSec,
        };

        const socket = socketRef.current;
        if (socket?.connected) {
          const ack = await new Promise<{ ok?: boolean; error?: string }>((resolve) => {
            socket.emit('chat:send', { classroomId, ...payload }, resolve);
          });
          if (!ack?.ok) throw new Error(ack?.error || 'Send failed');
        } else {
          const res = await api.sendClassChatMessage(classroomId, payload);
          if (res.message) appendMessage(res.message);
        }
        return true;
      } catch (e: any) {
        console.error(e);
        throw e;
      } finally {
        setSending(false);
      }
    },
    [classroomId, sending, appendMessage],
  );

  const isOwnMessage = useCallback(
    (msg: ClassChatMessage) => {
      if (currentUserId) return msg.sender.id === currentUserId;
      return false;
    },
    [currentUserId],
  );

  return {
    messages,
    classroom,
    loading,
    loadingMore,
    hasMore,
    connected,
    sending,
    loadMore,
    sendText,
    sendAttachment,
    isOwnMessage,
  };
}
