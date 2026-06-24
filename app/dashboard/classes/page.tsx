'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  AlertTriangle,
  BookOpen,
  CalendarDays,
  ChevronRight,
  ClipboardList,
  GraduationCap,
  KeyRound,
  LayoutList,
  Loader2,
  RefreshCw,
  Users,
} from 'lucide-react';
import { api } from '@/lib/api';
import StudentAssignmentCalendar, {
  type StudentAssignmentItem,
} from '@/components/classes/StudentAssignmentCalendar';

interface ClassroomItem {
  id: string;
  name: string;
  subject: string;
  classGrade?: string;
  teacherName: string;
  materialCount: number;
  assignmentCount: number;
  pendingAssignments: number;
  overdueAssignments: number;
  joinedAt: string;
}

const SUBJECT_STYLES: Record<string, { gradient: string; icon: string }> = {
  Physics: { gradient: 'from-blue-500 to-blue-600', icon: '⚛️' },
  Chemistry: { gradient: 'from-teal-500 to-emerald-600', icon: '🧪' },
  Biology: { gradient: 'from-emerald-500 to-teal-600', icon: '🧬' },
  Mathematics: { gradient: 'from-amber-500 to-orange-600', icon: '📐' },
  English: { gradient: 'from-sky-500 to-blue-600', icon: '📖' },
  Urdu: { gradient: 'from-cyan-500 to-teal-600', icon: '✍️' },
  Islamiat: { gradient: 'from-green-500 to-emerald-600', icon: '🕌' },
  'Pakistan Studies': { gradient: 'from-lime-500 to-green-600', icon: '🗺️' },
};

function subjectStyle(subject: string) {
  return SUBJECT_STYLES[subject] || { gradient: 'from-blue-500 to-teal-500', icon: '📚' };
}

function completionPercent(c: ClassroomItem) {
  if (!c.assignmentCount) return 0;
  const done = c.assignmentCount - c.pendingAssignments;
  return Math.round((done / c.assignmentCount) * 100);
}

export default function StudentClassesPage() {
  const searchParams = useSearchParams();
  const [classrooms, setClassrooms] = useState<ClassroomItem[]>([]);
  const [assignments, setAssignments] = useState<StudentAssignmentItem[]>([]);
  const [assignmentSummary, setAssignmentSummary] = useState({
    total: 0,
    pending: 0,
    overdue: 0,
    dueSoon: 0,
    submitted: 0,
  });
  const [view, setView] = useState<'list' | 'calendar'>('list');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState('');

  useEffect(() => {
    const v = searchParams.get('view');
    if (v === 'calendar') setView('calendar');
  }, [searchParams]);

  const load = async () => {
    try {
      const [classRes, assignRes] = await Promise.all([
        api.getMyClassrooms(),
        api.getMyAssignments().catch(() => ({ assignments: [], summary: {} })),
      ]);
      setClassrooms(classRes.classrooms || []);
      setAssignments(assignRes.assignments || []);
      if (assignRes.summary) {
        setAssignmentSummary({
          total: assignRes.summary.total ?? 0,
          pending: assignRes.summary.pending ?? 0,
          overdue: assignRes.summary.overdue ?? 0,
          dueSoon: assignRes.summary.dueSoon ?? 0,
          submitted: assignRes.summary.submitted ?? 0,
        });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const stats = useMemo(() => {
    const pending = classrooms.reduce((acc, c) => acc + (c.pendingAssignments || 0), 0);
    const overdue = classrooms.reduce((acc, c) => acc + (c.overdueAssignments || 0), 0);
    const materials = classrooms.reduce((acc, c) => acc + (c.materialCount || 0), 0);
    const assignments = classrooms.reduce((acc, c) => acc + (c.assignmentCount || 0), 0);
    return { pending, overdue, materials, assignments };
  }, [classrooms]);

  const handleRefresh = () => {
    setRefreshing(true);
    load();
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCode.trim()) return;
    setJoining(true);
    setJoinError('');
    try {
      await api.joinClassroom(joinCode.trim().toUpperCase());
      setJoinCode('');
      await load();
    } catch (err: any) {
      setJoinError(err.message || 'Invalid join code');
    } finally {
      setJoining(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center">
          <Loader2
            className="w-10 h-10 animate-spin mx-auto mb-3"
            style={{ color: '#14B8A6' }}
          />
          <p className="text-gray-500 text-sm">Loading your classes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-blue-600 via-teal-500 to-emerald-500 rounded-xl p-6 sm:p-8 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <GraduationCap className="w-6 h-6 opacity-90" />
            <h1 className="text-2xl sm:text-3xl font-bold">My Classes</h1>
          </div>
          <p className="text-blue-100 text-sm sm:text-base">
            Join your teacher&apos;s class to access materials and assignments.
          </p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center gap-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white px-4 py-2 rounded-lg transition-colors text-sm font-medium"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Classes Joined',
            value: classrooms.length,
            icon: Users,
            iconBg: 'bg-teal-500',
          },
          {
            label: 'Assignments',
            value: stats.assignments,
            icon: ClipboardList,
            iconBg: 'bg-blue-500',
          },
          {
            label: 'Pending Tasks',
            value: stats.pending,
            icon: ClipboardList,
            iconBg: 'bg-amber-500',
            highlight: stats.overdue > 0,
          },
          {
            label: 'Shared Materials',
            value: stats.materials,
            icon: BookOpen,
            iconBg: 'bg-emerald-500',
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5"
            >
              <div className="flex items-center justify-between mb-3">
                <div
                  className={`${stat.iconBg} w-10 h-10 rounded-xl flex items-center justify-center`}
                >
                  <Icon className="w-5 h-5 text-white" />
                </div>
                {stat.highlight && stats.overdue > 0 && (
                  <span className="text-xs font-medium px-2 py-0.5 rounded-full text-red-400 bg-red-900/30">
                    {stats.overdue} overdue
                  </span>
                )}
              </div>
              <p className="text-2xl sm:text-3xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-xs sm:text-sm text-gray-500 mt-0.5">{stat.label}</p>
            </div>
          );
        })}
      </div>

      {/* Join Class */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 sm:p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-teal-900/30 rounded-lg flex items-center justify-center">
            <KeyRound className="w-5 h-5 text-teal-400" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-gray-900">Join a Class</h2>
            <p className="text-xs text-gray-500">Enter the code your teacher shared with you</p>
          </div>
        </div>
        <form onSubmit={handleJoin} className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3">
            <KeyRound className="w-4 h-4 text-gray-400 shrink-0" />
            <input
              value={joinCode}
              onChange={(e) => {
                setJoinCode(e.target.value.toUpperCase());
                setJoinError('');
              }}
              placeholder="Enter join code (e.g. ABC123)"
              className="flex-1 bg-transparent text-gray-900 py-2.5 text-sm outline-none placeholder:text-gray-400"
            />
          </div>
          <button
            type="submit"
            disabled={joining || !joinCode.trim()}
            className="bg-gradient-to-r from-blue-600 to-teal-500 hover:opacity-90 disabled:opacity-50 text-white px-6 py-2.5 rounded-lg text-sm font-medium transition-opacity shrink-0"
          >
            {joining ? 'Joining...' : 'Join Class'}
          </button>
        </form>
        {joinError && (
          <p className="text-sm text-red-400 mt-2 flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            {joinError}
          </p>
        )}
      </div>

      {/* View toggle + assignment summary */}
      {classrooms.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex p-1 bg-white rounded-xl border border-gray-200 w-fit">
            <button
              type="button"
              onClick={() => setView('list')}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-all ${
                view === 'list'
                  ? 'bg-gradient-to-r from-blue-600 to-teal-500 text-white shadow-sm'
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              <LayoutList className="w-4 h-4" />
              Classes
            </button>
            <button
              type="button"
              onClick={() => setView('calendar')}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-all ${
                view === 'calendar'
                  ? 'bg-gradient-to-r from-blue-600 to-teal-500 text-white shadow-sm'
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              <CalendarDays className="w-4 h-4" />
              Calendar
              {assignmentSummary.dueSoon > 0 && (
                <span className="text-xs bg-amber-500 text-white px-1.5 py-0.5 rounded-full">
                  {assignmentSummary.dueSoon}
                </span>
              )}
            </button>
          </div>
          {view === 'calendar' && assignmentSummary.overdue > 0 && (
            <span className="inline-flex items-center gap-1.5 text-sm text-red-500 bg-red-50 border border-red-200 px-3 py-1.5 rounded-lg">
              <AlertTriangle className="w-4 h-4" />
              {assignmentSummary.overdue} overdue assignment(s)
            </span>
          )}
        </div>
      )}

      {view === 'calendar' && classrooms.length > 0 && (
        <StudentAssignmentCalendar assignments={assignments} />
      )}

      {/* Class List */}
      {view === 'list' && classrooms.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 text-center py-16 px-6">
          <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Users className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-gray-700 font-medium">You haven&apos;t joined any class yet</p>
          <p className="text-gray-500 text-sm mt-1 max-w-sm mx-auto">
            Ask your teacher for a join code and enter it above to get started.
          </p>
        </div>
      ) : view === 'list' ? (
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Your Classes</h2>
          <div className="grid gap-4">
            {classrooms.map((c) => {
              const style = subjectStyle(c.subject);
              const progress = completionPercent(c);
              return (
                <Link
                  key={c.id}
                  href={`/dashboard/classes/${c.id}`}
                  className="group bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md hover:border-teal-500/30 transition-all"
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-14 h-14 rounded-xl bg-gradient-to-br ${style.gradient} flex items-center justify-center text-2xl shrink-0 shadow-sm`}
                    >
                      {style.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-gray-900 font-semibold truncate group-hover:text-teal-400 transition-colors">
                            {c.name}
                          </p>
                          <p className="text-sm text-gray-500 mt-0.5">
                            {c.subject}
                            {c.classGrade ? ` · Grade ${c.classGrade}` : ''} · Teacher:{' '}
                            {c.teacherName}
                          </p>
                        </div>
                        <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-teal-400 shrink-0 transition-colors" />
                      </div>

                      <div className="flex flex-wrap items-center gap-2 mt-3">
                        {c.overdueAssignments > 0 ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium bg-red-900/30 text-red-400 px-2.5 py-1 rounded-full">
                            <AlertTriangle className="w-3 h-3" />
                            {c.overdueAssignments} overdue
                          </span>
                        ) : c.pendingAssignments > 0 ? (
                          <span className="text-xs font-medium bg-amber-900/30 text-amber-400 px-2.5 py-1 rounded-full">
                            {c.pendingAssignments} pending
                          </span>
                        ) : c.assignmentCount > 0 ? (
                          <span className="text-xs font-medium bg-emerald-900/30 text-emerald-400 px-2.5 py-1 rounded-full">
                            All caught up
                          </span>
                        ) : null}
                        {c.materialCount > 0 && (
                          <span className="text-xs text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
                            {c.materialCount} material{c.materialCount !== 1 ? 's' : ''}
                          </span>
                        )}
                        {c.assignmentCount > 0 && (
                          <span className="text-xs text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
                            {c.assignmentCount} assignment{c.assignmentCount !== 1 ? 's' : ''}
                          </span>
                        )}
                      </div>

                      {c.assignmentCount > 0 && (
                        <div className="mt-4">
                          <div className="flex items-center justify-between text-xs mb-1.5">
                            <span className="text-gray-500">Assignment progress</span>
                            <span className="text-gray-400 font-medium">{progress}%</span>
                          </div>
                          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${
                                progress === 100
                                  ? 'bg-emerald-500'
                                  : c.overdueAssignments > 0
                                    ? 'bg-red-500'
                                    : 'bg-teal-500'
                              }`}
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
