'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '@/lib/api';
import { ExternalLink, Play, Plus, Search, Share2, Trash2, Video, X } from 'lucide-react';
import LecturePlayerModal from '@/components/lectures/LecturePlayerModal';

type Lecture = {
  id: string;
  title: string;
  url: string;
  provider: string;
  subject: string;
  classGrade?: string | null;
  board?: string | null;
  chapterNumber?: number | null;
  chapterName?: string | null;
  topic?: string | null;
  source: string;
  thumbnailUrl?: string | null;
  classroomShares?: Array<{
    classroomId: string;
    classroom: { id: string; name: string; subject: string };
  }>;
};

type Classroom = { id: string; name: string; subject: string };
type Suggestion = {
  videoId: string;
  title: string;
  url: string;
  thumbnailUrl: string | null;
  channelTitle: string | null;
};

const emptyForm = {
  title: '',
  url: '',
  subject: 'Physics',
  classGrade: '9',
  board: 'punjab',
  chapterNumber: '',
  chapterName: '',
  topic: '',
};

export default function TeacherLecturesPage() {
  const [lectures, setLectures] = useState<Lecture[]>([]);
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [shareLectureId, setShareLectureId] = useState<string | null>(null);
  const [shareClassroomId, setShareClassroomId] = useState('');
  const [suggestForm, setSuggestForm] = useState({
    subject: 'Physics',
    topic: '',
    classGrade: '9',
    board: 'punjab',
    chapterName: '',
  });
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [suggestMessage, setSuggestMessage] = useState('');
  const [suggesting, setSuggesting] = useState(false);
  const [playing, setPlaying] = useState<Lecture | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [lecRes, classRes] = await Promise.all([
        api.getMyLectures(subjectFilter ? { subject: subjectFilter } : undefined),
        api.getTeacherClassrooms(),
      ]);
      setLectures((lecRes as any).data || []);
      setClassrooms((classRes as any).data || (classRes as any).classrooms || []);
    } catch (e: any) {
      setError(e?.message || 'Failed to load lectures');
    } finally {
      setLoading(false);
    }
  }, [subjectFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const subjects = useMemo(() => {
    const set = new Set(lectures.map((l) => l.subject).filter(Boolean));
    return Array.from(set).sort();
  }, [lectures]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api.createLecture({
        title: form.title,
        url: form.url,
        subject: form.subject,
        classGrade: form.classGrade || undefined,
        board: form.board || undefined,
        chapterNumber: form.chapterNumber ? Number(form.chapterNumber) : undefined,
        chapterName: form.chapterName || undefined,
        topic: form.topic || undefined,
      });
      setForm(emptyForm);
      setShowForm(false);
      await load();
    } catch (err: any) {
      setError(err?.message || 'Failed to create lecture');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this lecture from your library?')) return;
    try {
      await api.deleteLecture(id);
      await load();
    } catch (err: any) {
      setError(err?.message || 'Delete failed');
    }
  };

  const handleShare = async () => {
    if (!shareLectureId || !shareClassroomId) return;
    try {
      await api.shareLecture(shareLectureId, shareClassroomId);
      setShareLectureId(null);
      setShareClassroomId('');
      await load();
    } catch (err: any) {
      setError(err?.message || 'Share failed');
    }
  };

  const handleUnshare = async (lectureId: string, classroomId: string) => {
    try {
      await api.unshareLecture(lectureId, classroomId);
      await load();
    } catch (err: any) {
      setError(err?.message || 'Unshare failed');
    }
  };

  const handleSuggest = async () => {
    setSuggesting(true);
    setSuggestMessage('');
    setSuggestions([]);
    try {
      const res = (await api.suggestLectures(suggestForm)) as any;
      setSuggestions(res.suggestions || []);
      setSuggestMessage(res.message || '');
    } catch (err: any) {
      setSuggestMessage(err?.message || 'Suggest failed');
    } finally {
      setSuggesting(false);
    }
  };

  const handleApprove = async (s: Suggestion) => {
    try {
      await api.approveLectureSuggestion({
        title: s.title,
        url: s.url,
        subject: suggestForm.subject,
        classGrade: suggestForm.classGrade || undefined,
        board: suggestForm.board || undefined,
        chapterName: suggestForm.chapterName || undefined,
        topic: suggestForm.topic || undefined,
        thumbnailUrl: s.thumbnailUrl || undefined,
      });
      await load();
    } catch (err: any) {
      setError(err?.message || 'Approve failed');
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-white flex items-center gap-2">
            <Video className="w-7 h-7 text-[#00C9A7]" />
            Lecture Library
          </h1>
          <p className="text-sm mt-1" style={{ color: '#8B92A5' }}>
            Save YouTube/Vimeo lecture links, approve suggestions, and share to your classes.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-black"
          style={{ background: '#00C9A7' }}
        >
          <Plus className="w-4 h-4" />
          Add lecture link
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="rounded-xl border border-white/10 bg-white/5 p-5 space-y-4"
        >
          <div className="grid md:grid-cols-2 gap-4">
            <label className="block text-sm text-[#8B92A5]">
              Title
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="mt-1 w-full rounded-lg bg-[#0F1117] border border-white/10 px-3 py-2 text-white"
              />
            </label>
            <label className="block text-sm text-[#8B92A5]">
              Video URL
              <input
                required
                type="url"
                value={form.url}
                onChange={(e) => setForm({ ...form, url: e.target.value })}
                placeholder="https://youtube.com/watch?v=... or https://vimeo.com/..."
                className="mt-1 w-full rounded-lg bg-[#0F1117] border border-white/10 px-3 py-2 text-white"
              />
            </label>
            <label className="block text-sm text-[#8B92A5]">
              Subject
              <input
                required
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="mt-1 w-full rounded-lg bg-[#0F1117] border border-white/10 px-3 py-2 text-white"
              />
            </label>
            <label className="block text-sm text-[#8B92A5]">
              Class
              <input
                value={form.classGrade}
                onChange={(e) => setForm({ ...form, classGrade: e.target.value })}
                className="mt-1 w-full rounded-lg bg-[#0F1117] border border-white/10 px-3 py-2 text-white"
              />
            </label>
            <label className="block text-sm text-[#8B92A5]">
              Board
              <input
                value={form.board}
                onChange={(e) => setForm({ ...form, board: e.target.value })}
                className="mt-1 w-full rounded-lg bg-[#0F1117] border border-white/10 px-3 py-2 text-white"
              />
            </label>
            <label className="block text-sm text-[#8B92A5]">
              Chapter number
              <input
                value={form.chapterNumber}
                onChange={(e) => setForm({ ...form, chapterNumber: e.target.value })}
                className="mt-1 w-full rounded-lg bg-[#0F1117] border border-white/10 px-3 py-2 text-white"
              />
            </label>
            <label className="block text-sm text-[#8B92A5]">
              Chapter name
              <input
                value={form.chapterName}
                onChange={(e) => setForm({ ...form, chapterName: e.target.value })}
                className="mt-1 w-full rounded-lg bg-[#0F1117] border border-white/10 px-3 py-2 text-white"
              />
            </label>
            <label className="block text-sm text-[#8B92A5]">
              Topic
              <input
                value={form.topic}
                onChange={(e) => setForm({ ...form, topic: e.target.value })}
                className="mt-1 w-full rounded-lg bg-[#0F1117] border border-white/10 px-3 py-2 text-white"
              />
            </label>
          </div>
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-lg text-sm font-medium text-black disabled:opacity-50"
              style={{ background: '#00C9A7' }}
            >
              {saving ? 'Saving…' : 'Save to library'}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded-lg text-sm border border-white/10 text-[#8B92A5]"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <section className="rounded-xl border border-white/10 bg-white/5 p-5 space-y-4">
        <h2 className="text-lg font-medium text-white flex items-center gap-2">
          <Search className="w-5 h-5 text-[#00C9A7]" />
          Suggest from YouTube
        </h2>
        <div className="grid md:grid-cols-3 gap-3">
          {(['subject', 'topic', 'classGrade', 'board', 'chapterName'] as const).map((key) => (
            <label key={key} className="block text-sm text-[#8B92A5] capitalize">
              {key === 'classGrade' ? 'Class' : key === 'chapterName' ? 'Chapter name' : key}
              <input
                value={suggestForm[key]}
                onChange={(e) => setSuggestForm({ ...suggestForm, [key]: e.target.value })}
                className="mt-1 w-full rounded-lg bg-[#0F1117] border border-white/10 px-3 py-2 text-white"
              />
            </label>
          ))}
        </div>
        <button
          type="button"
          onClick={handleSuggest}
          disabled={suggesting || !suggestForm.subject}
          className="px-4 py-2 rounded-lg text-sm font-medium text-black disabled:opacity-50"
          style={{ background: '#00C9A7' }}
        >
          {suggesting ? 'Searching…' : 'Find videos'}
        </button>
        {suggestMessage && (
          <p className="text-sm text-amber-300/90">{suggestMessage}</p>
        )}
        {suggestions.length > 0 && (
          <div className="grid sm:grid-cols-2 gap-3">
            {suggestions.map((s) => (
              <div
                key={s.videoId}
                className="flex gap-3 rounded-lg border border-white/10 bg-[#0F1117] p-3"
              >
                {s.thumbnailUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={s.thumbnailUrl}
                    alt=""
                    className="w-28 h-16 object-cover rounded"
                  />
                ) : (
                  <div className="w-28 h-16 rounded bg-white/5" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white line-clamp-2">{s.title}</p>
                  <p className="text-xs text-[#8B92A5] mt-1">{s.channelTitle}</p>
                  <button
                    type="button"
                    onClick={() => handleApprove(s)}
                    className="mt-2 text-xs font-medium text-[#00C9A7]"
                  >
                    Approve into library
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="flex items-center gap-3">
        <label className="text-sm text-[#8B92A5]">
          Filter subject
          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="ml-2 rounded-lg bg-[#0F1117] border border-white/10 px-3 py-1.5 text-white"
          >
            <option value="">All</option>
            {subjects.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      </div>

      {loading ? (
        <p className="text-[#8B92A5]">Loading…</p>
      ) : lectures.length === 0 ? (
        <p className="text-[#8B92A5]">No lectures yet. Add a link or approve a YouTube suggestion.</p>
      ) : (
        <ul className="space-y-3">
          {lectures.map((lec) => (
            <li
              key={lec.id}
              className="rounded-xl border border-white/10 bg-white/5 p-4 flex flex-wrap gap-4"
            >
              <button
                type="button"
                onClick={() => setPlaying(lec)}
                className="relative w-36 h-20 shrink-0 rounded-lg overflow-hidden group"
                title="Play"
              >
                {lec.thumbnailUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={lec.thumbnailUrl}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-white/5 flex items-center justify-center">
                    <Video className="w-6 h-6 text-[#8B92A5]" />
                  </div>
                )}
                <span className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-80 group-hover:opacity-100">
                  <Play className="w-8 h-8 text-white fill-white/90" />
                </span>
              </button>
              <div className="flex-1 min-w-0">
                <h3 className="text-white font-medium">{lec.title}</h3>
                <p className="text-xs text-[#8B92A5] mt-1">
                  {lec.subject}
                  {lec.classGrade ? ` · Class ${lec.classGrade}` : ''}
                  {lec.chapterNumber != null ? ` · Ch ${lec.chapterNumber}` : ''}
                  {lec.chapterName ? ` ${lec.chapterName}` : ''}
                  {lec.topic ? ` · ${lec.topic}` : ''}
                  {' · '}
                  {lec.source === 'youtube_suggest' ? 'YouTube suggest' : 'Uploaded'}
                </p>
                {lec.classroomShares && lec.classroomShares.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {lec.classroomShares.map((sh) => (
                      <span
                        key={sh.classroomId}
                        className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-[#00C9A7]/15 text-[#00C9A7]"
                      >
                        Shared: {sh.classroom.name}
                        <button
                          type="button"
                          onClick={() => handleUnshare(lec.id, sh.classroomId)}
                          className="hover:text-white"
                          aria-label="Unshare"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPlaying(lec)}
                  className="p-2 rounded-lg border border-white/10 text-[#8B92A5] hover:text-[#00C9A7]"
                  title="Play"
                >
                  <Play className="w-4 h-4" />
                </button>
                <a
                  href={lec.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-lg border border-white/10 text-[#8B92A5] hover:text-white"
                  title="Open original"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setShareLectureId(lec.id);
                    setShareClassroomId(classrooms[0]?.id || '');
                  }}
                  className="p-2 rounded-lg border border-white/10 text-[#8B92A5] hover:text-[#00C9A7]"
                  title="Share to class"
                >
                  <Share2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(lec.id)}
                  className="p-2 rounded-lg border border-white/10 text-[#8B92A5] hover:text-red-400"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {playing && (
        <LecturePlayerModal
          title={playing.title}
          url={playing.url}
          provider={playing.provider}
          onClose={() => setPlaying(null)}
        />
      )}

      {shareLectureId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-xl border border-white/10 bg-[#161922] p-5 space-y-4">
            <h3 className="text-white font-medium">Share to classroom</h3>
            {classrooms.length === 0 ? (
              <p className="text-sm text-[#8B92A5]">Create a classroom first.</p>
            ) : (
              <select
                value={shareClassroomId}
                onChange={(e) => setShareClassroomId(e.target.value)}
                className="w-full rounded-lg bg-[#0F1117] border border-white/10 px-3 py-2 text-white"
              >
                {classrooms.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.subject})
                  </option>
                ))}
              </select>
            )}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShareLectureId(null)}
                className="px-3 py-2 text-sm text-[#8B92A5]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleShare}
                disabled={!shareClassroomId}
                className="px-4 py-2 rounded-lg text-sm font-medium text-black disabled:opacity-50"
                style={{ background: '#00C9A7' }}
              >
                Share
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
