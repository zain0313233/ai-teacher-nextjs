'use client';

import { useEffect, useMemo, useState } from 'react';
import { api } from '@/lib/api';
import { Play, Video } from 'lucide-react';
import LecturePlayerModal from '@/components/lectures/LecturePlayerModal';

type SharedLecture = {
  id: string;
  title: string;
  url: string;
  provider?: string | null;
  subject: string;
  classGrade?: string | null;
  chapterNumber?: number | null;
  chapterName?: string | null;
  topic?: string | null;
  thumbnailUrl?: string | null;
  sharedAt?: string;
  classroom?: { id: string; name: string; subject: string };
  sharedBy?: { id: string; name: string };
};

export default function StudentLecturesPage() {
  const [lectures, setLectures] = useState<SharedLecture[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [playing, setPlaying] = useState<SharedLecture | null>(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = (await api.getMySharedLectures()) as any;
        setLectures(res.data || []);
      } catch (e: any) {
        setError(e?.message || 'Failed to load lectures');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const grouped = useMemo(() => {
    const bySubject = new Map<string, Map<string, SharedLecture[]>>();
    for (const lec of lectures) {
      const subject = lec.subject || 'General';
      const chapterKey =
        lec.chapterNumber != null
          ? `Ch ${lec.chapterNumber}${lec.chapterName ? ` — ${lec.chapterName}` : ''}`
          : lec.chapterName || 'General';
      if (!bySubject.has(subject)) bySubject.set(subject, new Map());
      const chapters = bySubject.get(subject)!;
      if (!chapters.has(chapterKey)) chapters.set(chapterKey, []);
      chapters.get(chapterKey)!.push(lec);
    }
    return bySubject;
  }, [lectures]);

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white flex items-center gap-2">
          <Video className="w-7 h-7 text-[#00C9A7]" />
          Lectures
        </h1>
        <p className="text-sm mt-1" style={{ color: '#8B92A5' }}>
          Videos shared by your teachers, grouped by subject and chapter.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-[#8B92A5]">Loading…</p>
      ) : lectures.length === 0 ? (
        <p className="text-[#8B92A5]">
          No shared lectures yet. Join a class and ask your teacher to share lecture links.
        </p>
      ) : (
        Array.from(grouped.entries()).map(([subject, chapters]) => (
          <section key={subject} className="space-y-4">
            <h2 className="text-lg font-medium text-white border-b border-white/10 pb-2">
              {subject}
            </h2>
            {Array.from(chapters.entries()).map(([chapter, items]) => (
              <div key={chapter} className="space-y-3">
                <h3 className="text-sm font-medium text-[#00C9A7]">{chapter}</h3>
                <div className="grid sm:grid-cols-2 gap-3">
                  {items.map((lec) => (
                    <button
                      key={`${lec.id}-${lec.classroom?.id || ''}`}
                      type="button"
                      onClick={() => setPlaying(lec)}
                      className="flex gap-3 rounded-xl border border-white/10 bg-white/5 p-3 hover:border-[#00C9A7]/40 transition-colors text-left w-full"
                    >
                      <div className="relative w-32 h-[4.5rem] shrink-0">
                        {lec.thumbnailUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={lec.thumbnailUrl}
                            alt=""
                            className="w-full h-full object-cover rounded-lg"
                          />
                        ) : (
                          <div className="w-full h-full rounded-lg bg-white/5 flex items-center justify-center">
                            <Video className="w-5 h-5 text-[#8B92A5]" />
                          </div>
                        )}
                        <span className="absolute inset-0 flex items-center justify-center rounded-lg bg-black/35">
                          <Play className="w-7 h-7 text-white fill-white/90" />
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm text-white font-medium line-clamp-2">{lec.title}</p>
                        <p className="text-xs text-[#8B92A5] mt-1">
                          {lec.classroom?.name || 'Class'}
                          {lec.sharedBy?.name ? ` · ${lec.sharedBy.name}` : ''}
                        </p>
                        {lec.topic && (
                          <p className="text-xs text-[#8B92A5] mt-0.5">{lec.topic}</p>
                        )}
                        <span className="inline-flex items-center gap-1 text-xs text-[#00C9A7] mt-2">
                          Play
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </section>
        ))
      )}

      {playing && (
        <LecturePlayerModal
          title={playing.title}
          url={playing.url}
          provider={playing.provider}
          onClose={() => setPlaying(null)}
        />
      )}
    </div>
  );
}
