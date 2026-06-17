'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Paperclip,
  Send,
  Mic,
  X,
  Image as ImageIcon,
  FileText,
  Loader2,
  Square,
  Download,
  Users,
} from 'lucide-react';
import { api } from '@/lib/api';
import { useClassChat, type ClassChatMessage } from '@/hooks/useClassChat';

type Props = {
  classroomId: string;
  backHref: string;
};

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}

function formatDateLabel(iso: string) {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
}

function formatFileSize(bytes: number | null) {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function MessageBubble({
  msg,
  own,
  showSender,
}: {
  msg: ClassChatMessage;
  own: boolean;
  showSender: boolean;
}) {
  const bubbleBase = own
    ? 'bg-emerald-600 text-white rounded-2xl rounded-br-md'
    : 'bg-white text-gray-900 rounded-2xl rounded-bl-md shadow-sm border border-gray-100';

  const metaClass = own ? 'text-emerald-100' : 'text-gray-400';

  return (
    <div className={`flex ${own ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[85%] sm:max-w-[70%] ${own ? 'items-end' : 'items-start'} flex flex-col`}>
        {showSender && !own && (
          <span className="text-xs font-medium text-teal-700 mb-0.5 px-1">
            {msg.sender.name}
            {msg.isTeacher ? ' · Teacher' : ''}
          </span>
        )}

        <div className={`px-3 py-2 ${bubbleBase}`}>
          {msg.messageType === 'image' && msg.fileUrl && (
            <a href={msg.fileUrl} target="_blank" rel="noopener noreferrer" className="block">
              <img
                src={msg.fileUrl}
                alt={msg.fileName || 'Image'}
                className="rounded-lg max-h-64 w-full object-cover mb-1"
              />
            </a>
          )}

          {msg.messageType === 'document' && msg.fileUrl && (
            <a
              href={msg.fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex items-center gap-3 p-2 rounded-lg mb-1 ${
                own ? 'bg-emerald-700/40' : 'bg-gray-50'
              }`}
            >
              <div className={`p-2 rounded-lg ${own ? 'bg-emerald-800' : 'bg-red-100'}`}>
                <FileText className={`w-5 h-5 ${own ? 'text-white' : 'text-red-600'}`} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium truncate">{msg.fileName || 'Document'}</p>
                <p className={`text-xs ${own ? 'text-emerald-100' : 'text-gray-500'}`}>
                  {formatFileSize(msg.fileSize)}
                </p>
              </div>
              <Download className={`w-4 h-4 shrink-0 ${own ? 'text-emerald-100' : 'text-gray-400'}`} />
            </a>
          )}

          {msg.messageType === 'voice' && msg.fileUrl && (
            <div className="min-w-[200px]">
              <audio controls preload="metadata" className="w-full h-9" src={msg.fileUrl}>
                Your browser does not support audio.
              </audio>
              {msg.durationSec != null && (
                <p className={`text-[10px] mt-0.5 ${metaClass}`}>{msg.durationSec}s voice note</p>
              )}
            </div>
          )}

          {msg.content && (
            <p className="text-sm whitespace-pre-wrap break-words">{msg.content}</p>
          )}

          <p className={`text-[10px] text-right mt-1 ${metaClass}`}>{formatTime(msg.createdAt)}</p>
        </div>
      </div>
    </div>
  );
}

export function ClassChatRoom({ classroomId, backHref }: Props) {
  const [currentUserId, setCurrentUserId] = useState<string | undefined>();

  useEffect(() => {
    api
      .getProfile()
      .then((res) => setCurrentUserId((res.user || res)?.id))
      .catch(() => {});
  }, []);

  const {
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
  } = useClassChat(classroomId, currentUserId);

  const [text, setText] = useState('');
  const [attachOpen, setAttachOpen] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const listRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const recordSecondsRef = useRef(0);
  const initialScrollDone = useRef(false);

  const scrollToBottom = useCallback((smooth = true) => {
    bottomRef.current?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' });
  }, []);

  useEffect(() => {
    if (loading || messages.length === 0) return;
    if (!initialScrollDone.current) {
      scrollToBottom(false);
      initialScrollDone.current = true;
    }
  }, [loading, messages.length, scrollToBottom]);

  useEffect(() => {
    if (messages.length > 0 && initialScrollDone.current) {
      scrollToBottom();
    }
  }, [messages.length, scrollToBottom]);

  const handleScroll = () => {
    const el = listRef.current;
    if (!el || loadingMore || !hasMore) return;
    if (el.scrollTop < 80) {
      const prevHeight = el.scrollHeight;
      loadMore().then(() => {
        requestAnimationFrame(() => {
          if (listRef.current) {
            listRef.current.scrollTop = listRef.current.scrollHeight - prevHeight;
          }
        });
      });
    }
  };

  const handleSend = async () => {
    if (!text.trim()) return;
    setError(null);
    try {
      await sendText(text);
      setText('');
    } catch (e: any) {
      setError(e.message || 'Could not send message');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFilePick = async (file: File, type: 'image' | 'document') => {
    setAttachOpen(false);
    setError(null);
    try {
      await sendAttachment(file, type);
    } catch (e: any) {
      setError(e.message || 'Upload failed');
    }
  };

  const stopRecording = useCallback(() => {
    if (recordTimerRef.current) {
      clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    mediaRecorderRef.current?.stop();
    setRecording(false);
  }, []);

  const startRecording = async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        const duration = recordSecondsRef.current;
        recordSecondsRef.current = 0;
        setRecordSeconds(0);
        if (blob.size < 100) return;
        const ext = blob.type.includes('ogg') ? 'ogg' : 'webm';
        const file = new File([blob], `voice-${Date.now()}.${ext}`, { type: blob.type });
        try {
          await sendAttachment(file, 'voice', undefined, duration || undefined);
        } catch (e: any) {
          setError(e.message || 'Could not send voice note');
        }
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
      recordSecondsRef.current = 0;
      setRecordSeconds(0);
      recordTimerRef.current = setInterval(() => {
        recordSecondsRef.current += 1;
        setRecordSeconds(recordSecondsRef.current);
      }, 1000);
    } catch {
      setError('Microphone access denied');
    }
  };

  useEffect(() => {
    return () => {
      if (recordTimerRef.current) clearInterval(recordTimerRef.current);
      mediaRecorderRef.current?.stop();
    };
  }, []);

  const groupedMessages = messages.reduce<{ date: string; items: ClassChatMessage[] }[]>(
    (acc, msg) => {
      const label = formatDateLabel(msg.createdAt);
      const last = acc[acc.length - 1];
      if (last?.date === label) {
        last.items.push(msg);
      } else {
        acc.push({ date: label, items: [msg] });
      }
      return acc;
    },
    [],
  );

  return (
    <div className="flex flex-col h-full w-full bg-[#e5ddd5]">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 bg-teal-800 text-white shrink-0">
        <Link
          href={backHref}
          className="p-1.5 rounded-full hover:bg-teal-700 transition-colors"
          aria-label="Back"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="font-semibold truncate">{classroom?.name || 'Class Chat'}</h1>
          <p className="text-xs text-teal-100 truncate flex items-center gap-1">
            <Users className="w-3 h-3" />
            {classroom?.subject || 'Group'}
            {connected ? ' · Live' : ' · Connecting…'}
          </p>
        </div>
      </div>

      {/* Messages */}
      <div
        ref={listRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-3 py-4 space-y-3"
        style={{
          backgroundImage:
            'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23d4cdc4\' fill-opacity=\'0.35\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
        }}
      >
        {loadingMore && (
          <div className="flex justify-center py-2">
            <Loader2 className="w-5 h-5 animate-spin text-teal-700" />
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="w-8 h-8 animate-spin text-teal-700" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-6">
            <div className="bg-white/80 rounded-full p-4 mb-3">
              <Users className="w-8 h-8 text-teal-700" />
            </div>
            <p className="text-gray-700 font-medium">Start the conversation</p>
            <p className="text-sm text-gray-500 mt-1">
              Send messages, photos, documents, or voice notes to your class.
            </p>
          </div>
        ) : (
          groupedMessages.map((group) => (
            <div key={group.date} className="space-y-2">
              <div className="flex justify-center">
                <span className="text-xs bg-white/90 text-gray-600 px-3 py-1 rounded-full shadow-sm">
                  {group.date}
                </span>
              </div>
              {group.items.map((msg) => (
                <MessageBubble
                  key={msg.id}
                  msg={msg}
                  own={isOwnMessage(msg)}
                  showSender
                />
              ))}
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      {error && (
        <div className="px-4 py-2 bg-red-50 text-red-600 text-sm border-t border-red-100">{error}</div>
      )}

      {recording && (
        <div className="flex items-center justify-between px-4 py-2 bg-red-50 border-t border-red-100">
          <span className="text-sm text-red-600 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            Recording {recordSeconds}s
          </span>
          <button
            type="button"
            onClick={stopRecording}
            className="flex items-center gap-1 text-sm font-medium text-red-700 bg-red-100 px-3 py-1 rounded-full"
          >
            <Square className="w-3 h-3 fill-current" /> Stop & send
          </button>
        </div>
      )}

      {/* Composer */}
      <div className="relative shrink-0 bg-[#f0f0f0] border-t border-gray-200 px-2 py-2">
        {attachOpen && (
          <div className="absolute bottom-full left-2 mb-2 bg-white rounded-xl shadow-lg border border-gray-100 p-2 flex gap-2 z-10">
            <button
              type="button"
              onClick={() => imageInputRef.current?.click()}
              className="flex flex-col items-center gap-1 p-3 rounded-lg hover:bg-gray-50 min-w-[72px]"
            >
              <div className="p-2 rounded-full bg-purple-100">
                <ImageIcon className="w-5 h-5 text-purple-600" />
              </div>
              <span className="text-xs text-gray-600">Photo</span>
            </button>
            <button
              type="button"
              onClick={() => docInputRef.current?.click()}
              className="flex flex-col items-center gap-1 p-3 rounded-lg hover:bg-gray-50 min-w-[72px]"
            >
              <div className="p-2 rounded-full bg-blue-100">
                <FileText className="w-5 h-5 text-blue-600" />
              </div>
              <span className="text-xs text-gray-600">Document</span>
            </button>
          </div>
        )}

        <input
          ref={imageInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFilePick(f, 'image');
            e.target.value = '';
          }}
        />
        <input
          ref={docInputRef}
          type="file"
          accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.zip"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFilePick(f, 'document');
            e.target.value = '';
          }}
        />

        <div className="flex items-end gap-2">
          <button
            type="button"
            onClick={() => setAttachOpen((o) => !o)}
            className="p-2.5 text-gray-500 hover:text-gray-700 rounded-full hover:bg-gray-200 transition-colors"
            aria-label="Attach"
          >
            {attachOpen ? <X className="w-5 h-5" /> : <Paperclip className="w-5 h-5" />}
          </button>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message"
            rows={1}
            className="flex-1 resize-none rounded-2xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-900 max-h-32 focus:outline-none focus:ring-2 focus:ring-teal-500/30"
          />

          {text.trim() ? (
            <button
              type="button"
              onClick={handleSend}
              disabled={sending}
              className="p-2.5 bg-teal-600 text-white rounded-full hover:bg-teal-700 disabled:opacity-50 transition-colors"
              aria-label="Send"
            >
              {sending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
            </button>
          ) : (
            <button
              type="button"
              onClick={recording ? stopRecording : startRecording}
              disabled={sending}
              className={`p-2.5 rounded-full transition-colors ${
                recording ? 'bg-red-500 text-white' : 'text-gray-500 hover:bg-gray-200'
              }`}
              aria-label="Voice note"
            >
              <Mic className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
