'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Users, Plus, Loader2, Copy, ChevronRight } from 'lucide-react';
import { api } from '@/lib/api';
import { BOARD_OPTIONS } from '@/lib/constants/boards';

const SUBJECTS = ['Physics', 'Chemistry', 'Biology', 'Mathematics', 'English', 'Urdu', 'Islamiat', 'Pakistan Studies'];

export default function TeacherClassesPage() {
  const [classrooms, setClassrooms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: '',
    subject: 'Physics',
    classGrade: '9',
    board: 'Punjab Board',
    description: '',
  });

  const load = async () => {
    try {
      const res = await api.getTeacherClassrooms();
      setClassrooms(res.classrooms || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      await api.createClassroom(form);
      setShowForm(false);
      setForm({ name: '', subject: 'Physics', classGrade: '9', board: 'Punjab Board', description: '' });
      await load();
    } catch (err: any) {
      alert(err.message || 'Failed to create class');
    } finally {
      setCreating(false);
    }
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    alert(`Join code copied: ${code}`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-emerald-400" /> My Classes
          </h1>
          <p className="text-sm text-gray-400 mt-1">Create batches, share materials, and assign quizzes</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium"
        >
          <Plus className="w-4 h-4" /> New Class
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-gray-800/50 border border-gray-700/50 rounded-xl p-6 space-y-4">
          <h2 className="text-white font-semibold">Create Classroom</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-400 block mb-1">Class Name</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Physics 9th - Morning"
                className="w-full bg-gray-900 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-gray-400 block mb-1">Subject</label>
              <select
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="w-full bg-gray-900 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm"
              >
                {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-400 block mb-1">Class Grade</label>
              <input
                value={form.classGrade}
                onChange={(e) => setForm({ ...form, classGrade: e.target.value })}
                className="w-full bg-gray-900 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-gray-400 block mb-1">Board</label>
              <select
                value={form.board}
                onChange={(e) => setForm({ ...form, board: e.target.value })}
                className="w-full bg-gray-900 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm"
              >
                {BOARD_OPTIONS.map((b) => (
                  <option key={b.value} value={b.value}>{b.label}</option>
                ))}
              </select>
            </div>
          </div>
          <button
            type="submit"
            disabled={creating}
            className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white px-5 py-2.5 rounded-lg text-sm font-medium"
          >
            {creating ? 'Creating...' : 'Create & Get Join Code'}
          </button>
        </form>
      )}

      {classrooms.length === 0 ? (
        <div className="text-center py-16 bg-gray-800/30 border border-gray-700/50 rounded-xl">
          <Users className="w-12 h-12 text-gray-600 mx-auto mb-3" />
          <p className="text-gray-400">No classes yet. Create your first classroom.</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {classrooms.map((c) => (
            <Link
              key={c.id}
              href={`/teacher/classes/${c.id}`}
              className="flex items-center justify-between p-5 bg-gray-800/50 border border-gray-700/50 rounded-xl hover:border-emerald-600/40 transition-colors"
            >
              <div>
                <p className="text-white font-medium">{c.name}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {c.subject} · Grade {c.classGrade || '—'} · {c.studentCount} students · {c.assignmentCount} assignments
                </p>
                <button
                  type="button"
                  onClick={(e) => { e.preventDefault(); copyCode(c.joinCode); }}
                  className="mt-2 inline-flex items-center gap-1 text-xs text-emerald-400 hover:text-emerald-300"
                >
                  <Copy className="w-3 h-3" /> Code: {c.joinCode}
                </button>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-500" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
