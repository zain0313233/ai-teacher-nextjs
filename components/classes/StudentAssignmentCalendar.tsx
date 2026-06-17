'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Sparkles,
} from 'lucide-react';

export interface StudentAssignmentItem {
  id: string;
  title: string;
  classroomId: string;
  classroomName: string;
  subject: string;
  assignmentMode: string;
  durationMinutes?: number | null;
  dueAt: string | null;
  questionCount: number;
  chapterStart: number;
  chapterEnd: number;
  submitted: boolean;
  status: string;
  isOverdue: boolean;
  latestAttempt?: {
    score: number;
    total: number;
    percentage: number;
    completedAt: string;
  } | null;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function dateKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function sameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function statusDotColor(status: string) {
  if (status === 'overdue') return 'bg-red-500';
  if (status === 'due_soon') return 'bg-amber-500';
  if (status === 'submitted') return 'bg-emerald-500';
  return 'bg-blue-500';
}

function formatDueTime(dueAt: string) {
  const d = new Date(dueAt);
  return d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}

function formatDueLabel(dueAt: string) {
  const d = new Date(dueAt);
  const today = new Date();
  if (sameDay(d, today)) return `Today at ${formatDueTime(dueAt)}`;
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (sameDay(d, tomorrow)) return `Tomorrow at ${formatDueTime(dueAt)}`;
  return d.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

interface Props {
  assignments: StudentAssignmentItem[];
}

export default function StudentAssignmentCalendar({ assignments }: Props) {
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDay, setSelectedDay] = useState<Date>(() => new Date());

  const byDueDate = useMemo(() => {
    const map: Record<string, StudentAssignmentItem[]> = {};
    assignments.forEach((a) => {
      if (!a.dueAt) return;
      const key = dateKey(new Date(a.dueAt));
      if (!map[key]) map[key] = [];
      map[key].push(a);
    });
    return map;
  }, [assignments]);

  const noDueDate = useMemo(
    () => assignments.filter((a) => !a.dueAt && !a.submitted),
    [assignments],
  );

  const upcoming = useMemo(() => {
    const now = Date.now();
    return assignments
      .filter((a) => !a.submitted && a.dueAt && new Date(a.dueAt).getTime() >= now)
      .sort((a, b) => new Date(a.dueAt!).getTime() - new Date(b.dueAt!).getTime())
      .slice(0, 5);
  }, [assignments]);

  const calendarCells = useMemo(() => {
    const year = cursor.getFullYear();
    const month = cursor.getMonth();
    const first = new Date(year, month, 1);
    const startPad = first.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: { date: Date; inMonth: boolean }[] = [];

    for (let i = startPad - 1; i >= 0; i--) {
      const d = new Date(year, month, -i);
      cells.push({ date: d, inMonth: false });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push({ date: new Date(year, month, day), inMonth: true });
    }
    while (cells.length % 7 !== 0) {
      const last = cells[cells.length - 1].date;
      const d = new Date(last);
      d.setDate(d.getDate() + 1);
      cells.push({ date: d, inMonth: false });
    }
    return cells;
  }, [cursor]);

  const selectedKey = dateKey(selectedDay);
  const selectedAssignments = byDueDate[selectedKey] || [];
  const today = new Date();

  const prevMonth = () => {
    setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1));
  };
  const nextMonth = () => {
    setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1));
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      {/* Calendar grid */}
      <div className="xl:col-span-2 bg-white rounded-xl border border-gray-200 p-5 sm:p-6">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-teal-500" />
            <h2 className="text-lg font-semibold text-gray-900">Assignment Calendar</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={prevMonth}
              className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-600"
              aria-label="Previous month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-sm font-medium text-gray-900 min-w-[140px] text-center">
              {MONTHS[cursor.getMonth()]} {cursor.getFullYear()}
            </span>
            <button
              type="button"
              onClick={nextMonth}
              className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-600"
              aria-label="Next month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 mb-1">
          {WEEKDAYS.map((d) => (
            <div key={d} className="text-center text-xs font-medium text-gray-500 py-2">
              {d}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {calendarCells.map(({ date, inMonth }, idx) => {
            const key = dateKey(date);
            const dayAssignments = byDueDate[key] || [];
            const isToday = sameDay(date, today);
            const isSelected = sameDay(date, selectedDay);
            const hasOverdue = dayAssignments.some((a) => a.status === 'overdue');

            return (
              <button
                key={`${key}-${idx}`}
                type="button"
                onClick={() => setSelectedDay(date)}
                className={`min-h-[72px] sm:min-h-[80px] p-1.5 rounded-lg border text-left transition-colors ${
                  isSelected
                    ? 'border-teal-500 bg-teal-50/50 ring-1 ring-teal-500/30'
                    : 'border-transparent hover:border-gray-200 hover:bg-gray-50'
                } ${!inMonth ? 'opacity-40' : ''}`}
              >
                <span
                  className={`inline-flex w-6 h-6 items-center justify-center rounded-full text-xs font-medium ${
                    isToday
                      ? 'bg-gradient-to-r from-blue-600 to-teal-500 text-white'
                      : 'text-gray-700'
                  }`}
                >
                  {date.getDate()}
                </span>
                {dayAssignments.length > 0 && (
                  <div className="mt-1 space-y-0.5">
                    {dayAssignments.slice(0, 2).map((a) => (
                      <div
                        key={a.id}
                        className={`h-1.5 rounded-full ${statusDotColor(a.status)} ${
                          hasOverdue ? 'opacity-100' : 'opacity-80'
                        }`}
                        title={a.title}
                      />
                    ))}
                    {dayAssignments.length > 2 && (
                      <p className="text-[10px] text-gray-500">+{dayAssignments.length - 2}</p>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-3 mt-4 pt-4 border-t border-gray-100 text-xs text-gray-500">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-red-500" /> Overdue
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-500" /> Due soon
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-blue-500" /> Pending
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" /> Submitted
          </span>
        </div>
      </div>

      {/* Side panel */}
      <div className="space-y-4">
        {/* Selected day */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-1">
            {sameDay(selectedDay, today)
              ? 'Today'
              : selectedDay.toLocaleDateString(undefined, {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                })}
          </h3>
          <p className="text-xs text-gray-500 mb-4">
            {selectedAssignments.length === 0
              ? 'No assignments due this day'
              : `${selectedAssignments.length} assignment(s) due`}
          </p>
          {selectedAssignments.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6">Nothing scheduled</p>
          ) : (
            <ul className="space-y-2">
              {selectedAssignments.map((a) => (
                <AssignmentRow key={a.id} assignment={a} compact />
              ))}
            </ul>
          )}
        </div>

        {/* Upcoming */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-500" />
            Upcoming deadlines
          </h3>
          {upcoming.length === 0 ? (
            <p className="text-xs text-gray-500">No upcoming due dates</p>
          ) : (
            <ul className="space-y-2">
              {upcoming.map((a) => (
                <AssignmentRow key={a.id} assignment={a} showDue />
              ))}
            </ul>
          )}
        </div>

        {/* No due date */}
        {noDueDate.length > 0 && (
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Open practice (no deadline)</h3>
            <ul className="space-y-2">
              {noDueDate.map((a) => (
                <AssignmentRow key={a.id} assignment={a} />
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

function AssignmentRow({
  assignment: a,
  compact,
  showDue,
}: {
  assignment: StudentAssignmentItem;
  compact?: boolean;
  showDue?: boolean;
}) {
  return (
    <li
      className={`rounded-lg border border-gray-200 bg-gray-50/50 ${
        compact ? 'p-2.5' : 'p-3'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className={`font-medium text-gray-900 truncate ${compact ? 'text-xs' : 'text-sm'}`}>
            {a.title}
          </p>
          <p className="text-xs text-gray-500 truncate">{a.classroomName}</p>
          {showDue && a.dueAt && (
            <p className="text-xs text-amber-600 mt-0.5">{formatDueLabel(a.dueAt)}</p>
          )}
        </div>
        <StatusIcon status={a.status} submitted={a.submitted} />
      </div>
      {!a.submitted ? (
        <Link
          href={`/dashboard/classes/assignment/${a.id}`}
          className="inline-flex items-center gap-1 mt-2 text-xs font-medium text-teal-500 hover:text-teal-400"
        >
          <Sparkles className="w-3 h-3" />
          {a.assignmentMode === 'timed' ? 'Start timed quiz' : 'Start quiz'}
        </Link>
      ) : (
        <Link
          href={`/dashboard/classes/assignment/${a.id}`}
          className="inline-block mt-2 text-xs text-teal-500 hover:text-teal-400"
        >
          View results ({a.latestAttempt?.percentage}%)
        </Link>
      )}
    </li>
  );
}

function StatusIcon({ status, submitted }: { status: string; submitted: boolean }) {
  if (submitted) return <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />;
  if (status === 'overdue') return <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />;
  if (status === 'due_soon') return <Clock className="w-4 h-4 text-amber-500 shrink-0" />;
  return <Clock className="w-4 h-4 text-blue-400 shrink-0" />;
}
