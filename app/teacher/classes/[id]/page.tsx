'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft, Users, FileText, FileStack, Sparkles, Loader2,
  BarChart3, Copy, Download, RotateCcw, CheckCircle2, Clock, Target,
  MessageCircle, BookMarked, TrendingUp, Cloud,
} from 'lucide-react';
import { api } from '@/lib/api';
import QuestionBankPanel from '@/components/teacher/QuestionBankPanel';
import ClassroomAnalyticsPanel from '@/components/analytics/ClassroomAnalyticsPanel';
import OfficialContentPanel from '@/components/content/OfficialContentPanel';
import { useAssignmentDraft } from '@/lib/hooks/useAssignmentDraft';
import { BOARD_OPTIONS } from '@/lib/constants/boards';

type Tab = 'students' | 'materials' | 'assign' | 'bank' | 'reports' | 'analytics';

export default function TeacherClassDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const [tab, setTab] = useState<Tab>('students');
  const [classroom, setClassroom] = useState<any>(null);
  const [reports, setReports] = useState<any[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);
  const [pastPapers, setPastPapers] = useState<any[]>([]);
  const [patterns, setPatterns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [sharing, setSharing] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const [duplicatingId, setDuplicatingId] = useState<string | null>(null);
  const [exportingCsv, setExportingCsv] = useState(false);
  const [expandedReportId, setExpandedReportId] = useState<string | null>(null);
  const [shareId, setShareId] = useState({ type: 'document' as 'document' | 'pastPaper', id: '' });
  const [assignForm, setAssignForm] = useState({
    title: '',
    subject: 'Physics',
    chapterStart: 1,
    chapterEnd: 3,
    questionCount: 12,
    quizType: 'mcq',
    mode: 'smart',
    instructions: '',
    assignmentMode: 'practice' as 'practice' | 'timed',
    durationMinutes: 30,
    dueAt: '',
    publishAt: '',
    patternId: '',
    allowReviewAfterSubmit: true,
    proctoringEnabled: false,
    assignSource: 'ai' as 'ai' | 'bank',
  });
  const [selectedBankItemIds, setSelectedBankItemIds] = useState<string[]>([]);
  const [showDraftBanner, setShowDraftBanner] = useState(false);

  const {
    draftSavedAt,
    hasStoredDraft,
    saveDraftDebounced,
    loadDraft,
    clearDraft,
  } = useAssignmentDraft(id);

  const selectedPattern = patterns.find((p) => p.id === assignForm.patternId);

  const patternQuestionTotal = selectedPattern?.sections?.reduce(
    (sum: number, s: any) => sum + (s.numberOfQuestions || s.questionsToAttempt || 0),
    0,
  ) ?? 0;

  const usingPattern = Boolean(assignForm.patternId) && assignForm.assignSource === 'ai';
  const usingBank = assignForm.assignSource === 'bank';

  const handleAssignNumberChange = (
    field: 'chapterStart' | 'chapterEnd' | 'questionCount' | 'durationMinutes',
    raw: string,
  ) => {
    if (raw === '') return;
    const parsed = parseInt(raw, 10);
    if (Number.isNaN(parsed)) return;
    setAssignForm((f) => ({ ...f, [field]: parsed }));
  };

  const load = useCallback(async () => {
    try {
      const classRes = await api.getTeacherClassroom(id);
      const [docs, papers, patternList] = await Promise.all([
        api.getDocuments().catch(() => []),
        api.getPastPapers().catch(() => ({ pastPapers: [] })),
        classRes?.classroom?.subject
          ? api
              .getAvailablePatterns(classRes.classroom.subject, {
                classGrade: classRes.classroom.classGrade,
                board: classRes.classroom.board,
              })
              .catch(() => api.getPatterns().catch(() => []))
          : api.getPatterns().catch(() => []),
      ]);
      setClassroom(classRes.classroom);
      const docsArr = Array.isArray(docs) ? docs : (docs.documents || []);
      setDocuments(docsArr);
      setPastPapers(papers.pastPapers || []);
      setPatterns(
        Array.isArray(patternList)
          ? patternList
          : (patternList.patterns || []),
      );
      if (classRes.classroom?.subject) {
        setAssignForm((f) => ({ ...f, subject: classRes.classroom.subject }));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [id]);

  const loadReports = async () => {
    const res = await api.getClassroomReports(id);
    setReports(res.reports || []);
  };

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (tab === 'reports') loadReports();
  }, [tab, id]);

  useEffect(() => {
    if (tab === 'assign' && hasStoredDraft) {
      setShowDraftBanner(true);
    }
  }, [tab, hasStoredDraft]);

  useEffect(() => {
    if (tab !== 'assign') return;
    const hasContent =
      assignForm.title.trim() ||
      assignForm.instructions.trim() ||
      assignForm.patternId ||
      assignForm.dueAt ||
      assignForm.publishAt ||
      selectedBankItemIds.length > 0;
    if (!hasContent && !hasStoredDraft) return;
    saveDraftDebounced(assignForm, selectedBankItemIds);
  }, [tab, assignForm, selectedBankItemIds, saveDraftDebounced, hasStoredDraft]);

  const handleRestoreDraft = () => {
    const draft = loadDraft();
    if (!draft) return;
    const { selectedBankItemIds: bankIds, savedAt, ...form } = draft;
    setAssignForm(form);
    if (bankIds?.length) setSelectedBankItemIds(bankIds);
    setShowDraftBanner(false);
  };

  const reportSummary = useMemo(() => {
    if (!reports.length) {
      return { assignmentCount: 0, avgSubmissionRate: 0, avgScore: null as number | null };
    }
    const totalSlots = reports.reduce((acc, r) => acc + r.totalStudents, 0);
    const totalSubmitted = reports.reduce((acc, r) => acc + r.submittedCount, 0);
    const avgSubmissionRate =
      totalSlots > 0 ? Math.round((totalSubmitted / totalSlots) * 100) : 0;
    const scores = reports
      .map((r) => r.averageScore)
      .filter((s): s is number => s != null);
    const avgScore =
      scores.length > 0
        ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10
        : null;
    return { assignmentCount: reports.length, avgSubmissionRate, avgScore };
  }, [reports]);

  const formatReportDue = (dueAt: string | null) => {
    if (!dueAt) return 'No due date';
    return new Date(dueAt).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  useEffect(() => {
    if (assignForm.assignmentMode !== 'timed' || !selectedPattern?.duration) return;
    setAssignForm((f) => ({ ...f, durationMinutes: selectedPattern.duration }));
  }, [assignForm.patternId, assignForm.assignmentMode, selectedPattern?.duration]);

  const handleShare = async () => {
    if (!shareId.id) return alert('Select a file to share');
    setSharing(true);
    try {
      await api.shareClassMaterial(id, {
        ...(shareId.type === 'document' ? { documentId: shareId.id } : { pastPaperId: shareId.id }),
      });
      setShareId({ ...shareId, id: '' });
      await load();
    } catch (err: any) {
      alert(err.message || 'Share failed');
    } finally {
      setSharing(false);
    }
  };

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (usingBank && selectedBankItemIds.length < 1) {
      alert('Select at least one question from the question bank');
      return;
    }
    if (!usingBank && assignForm.assignmentMode === 'timed' && assignForm.durationMinutes < 5) {
      alert('Timed quizzes need at least 5 minutes');
      return;
    }
    if (!usingBank && !usingPattern && assignForm.questionCount < 1) {
      alert('Enter at least 1 question');
      return;
    }
    if (!usingBank && usingPattern && patternQuestionTotal < 1) {
      alert('Selected paper pattern has no questions');
      return;
    }
    setAssigning(true);
    try {
      const { assignSource, patternId, dueAt, publishAt, ...rest } = assignForm;
      await api.createClassAssignment(id, {
        ...rest,
        source: assignSource,
        bankItemIds: usingBank ? selectedBankItemIds : undefined,
        patternId: usingPattern ? patternId : undefined,
        dueAt: dueAt ? new Date(dueAt).toISOString() : undefined,
        publishAt: publishAt ? new Date(publishAt).toISOString() : undefined,
        durationMinutes:
          assignForm.assignmentMode === 'timed' ? assignForm.durationMinutes : undefined,
        questionCount: usingPattern || usingBank ? undefined : assignForm.questionCount,
        quizType: usingPattern || usingBank ? undefined : assignForm.quizType,
        mode: usingBank ? 'normal' : assignForm.mode,
      });
      setAssignForm((f) => ({ ...f, title: '', instructions: '' }));
      if (usingBank) setSelectedBankItemIds([]);
      clearDraft();
      setShowDraftBanner(false);
      await load();
      alert('Quiz assigned to class!');
    } catch (err: any) {
      alert(err.message || 'Assignment failed');
    } finally {
      setAssigning(false);
    }
  };

  const handleDuplicate = async (assignmentId: string, title: string) => {
    if (!confirm(`Re-assign "${title}" with the same questions?`)) return;
    setDuplicatingId(assignmentId);
    try {
      await api.duplicateClassAssignment(id, assignmentId);
      await load();
      alert('Assignment duplicated — students can take the new copy.');
    } catch (err: any) {
      alert(err.message || 'Duplicate failed');
    } finally {
      setDuplicatingId(null);
    }
  };

  const handleExportCsv = async () => {
    setExportingCsv(true);
    try {
      await api.exportClassroomReportCsv(id);
    } catch (err: any) {
      alert(err.message || 'Export failed');
    } finally {
      setExportingCsv(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
      </div>
    );
  }

  if (!classroom) {
    return <p className="text-gray-400">Classroom not found</p>;
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: 'students', label: 'Students' },
    { id: 'materials', label: 'Materials' },
    { id: 'assign', label: 'Assign Quiz' },
    { id: 'bank', label: 'Question Bank' },
    { id: 'reports', label: 'Reports' },
    { id: 'analytics', label: 'Analytics' },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <Link href="/teacher/classes" className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white">
        <ArrowLeft className="w-4 h-4" /> Back to Classes
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">{classroom.name}</h1>
          <p className="text-sm text-gray-400 mt-1">
            {classroom.subject} · Grade {classroom.classGrade || '—'} · {classroom.board || 'Punjab Board'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/teacher/classes/${id}/chat`}
            className="flex items-center gap-2 text-sm bg-teal-600 hover:bg-teal-500 text-white px-4 py-2 rounded-lg font-medium"
          >
            <MessageCircle className="w-4 h-4" /> Class Chat
          </Link>
          <button
            onClick={() => { navigator.clipboard.writeText(classroom.joinCode); alert(`Copied: ${classroom.joinCode}`); }}
            className="flex items-center gap-2 text-sm bg-emerald-900/30 border border-emerald-700/50 text-emerald-300 px-4 py-2 rounded-lg"
          >
            <Copy className="w-4 h-4" /> Join Code: {classroom.joinCode}
          </button>
        </div>
      </div>

      <div className="flex gap-2 border-b border-gray-700/50 overflow-x-auto scrollbar-thin pb-px -mx-1 px-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2.5 text-sm font-medium rounded-t-lg whitespace-nowrap shrink-0 ${
              tab === t.id ? 'bg-gray-800 text-white border-b-2 border-emerald-500' : 'text-gray-400'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'students' && (
        <div className="bg-gray-800/50 border border-gray-700/50 rounded-xl p-5">
          <h2 className="text-white font-medium mb-4 flex items-center gap-2">
            <Users className="w-4 h-4 text-emerald-400" /> Enrolled Students ({classroom.enrollments?.length || 0})
          </h2>
          {classroom.enrollments?.length === 0 ? (
            <p className="text-gray-500 text-sm">No students yet. Share join code with your class.</p>
          ) : (
            <ul className="space-y-2">
              {classroom.enrollments.map((e: any) => (
                <li key={e.id} className="flex justify-between text-sm text-gray-300 py-2 border-b border-gray-700/40 last:border-0">
                  <span>{e.student.name}</span>
                  <span className="text-gray-500">{e.student.email}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {tab === 'materials' && (
        <div className="space-y-4">
          <div className="bg-gray-800/50 border border-gray-700/50 rounded-xl p-5">
            <h2 className="text-white font-medium mb-4">Share from your library</h2>
            <div className="grid sm:grid-cols-2 gap-4 mb-4">
              <select
                value={shareId.type === 'document' ? shareId.id : ''}
                onChange={(e) => setShareId({ type: 'document', id: e.target.value })}
                className="bg-gray-900 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm"
              >
                <option value="">Select document...</option>
                {documents.map((d: any) => (
                  <option key={d.id} value={d.id}>{d.fileName}</option>
                ))}
              </select>
              <select
                value={shareId.type === 'pastPaper' ? shareId.id : ''}
                onChange={(e) => setShareId({ type: 'pastPaper', id: e.target.value })}
                className="bg-gray-900 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm"
              >
                <option value="">Select past paper...</option>
                {pastPapers.map((p: any) => (
                  <option key={p.id} value={p.id}>{p.fileName}</option>
                ))}
              </select>
            </div>
            <button
              onClick={handleShare}
              disabled={sharing}
              className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm"
            >
              {sharing ? 'Sharing...' : 'Share to Class'}
            </button>
          </div>

          <div className="bg-gray-800/50 border border-gray-700/50 rounded-xl p-5">
            <h3 className="text-white font-medium mb-3">Shared Materials</h3>
            {classroom.materials?.length === 0 ? (
              <p className="text-gray-500 text-sm">No materials shared yet</p>
            ) : (
              <ul className="space-y-2">
                {classroom.materials.map((m: any) => (
                  <li key={m.id} className="text-sm text-gray-300 flex flex-wrap items-center gap-2">
                    {m.document ? <FileText className="w-4 h-4 text-blue-400" /> : <FileStack className="w-4 h-4 text-purple-400" />}
                    <span className="min-w-0 truncate">{m.document?.fileName || m.pastPaper?.fileName}</span>
                    <span className="text-gray-600 text-xs">{new Date(m.sharedAt).toLocaleDateString()}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="bg-gray-800/50 border border-gray-700/50 rounded-xl p-5">
            <OfficialContentPanel
              variant="picker"
              classroomId={id}
              defaultSubject={classroom.subject || assignForm.subject}
              defaultBoard={classroom.board || ''}
              onShared={load}
            />
          </div>
        </div>
      )}

      {tab === 'assign' && (
        <form onSubmit={handleAssign} className="bg-gray-800/50 border border-gray-700/50 rounded-xl p-4 sm:p-6 space-y-4 pb-24 sm:pb-6">
          <h2 className="text-white font-semibold flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-400" /> Assign Quiz to Class
          </h2>

          {showDraftBanner && hasStoredDraft && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-lg bg-blue-900/30 border border-blue-700/40">
              <div className="flex items-start gap-2 text-sm text-blue-100">
                <Cloud className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  You have a saved assignment draft
                  {draftSavedAt && (
                    <> · saved {new Date(draftSavedAt).toLocaleString()}</>
                  )}
                </span>
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleRestoreDraft}
                  className="text-xs font-medium bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded-lg"
                >
                  Restore draft
                </button>
                <button
                  type="button"
                  onClick={() => { clearDraft(); setShowDraftBanner(false); }}
                  className="text-xs text-blue-200 hover:text-white px-2"
                >
                  Discard
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setAssignForm((f) => ({ ...f, assignSource: 'ai', patternId: '' }))}
              className={`px-4 py-2 rounded-lg text-sm font-medium border ${
                assignForm.assignSource === 'ai'
                  ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300'
                  : 'border-gray-600 text-gray-400'
              }`}
            >
              Generate with AI
            </button>
            <button
              type="button"
              onClick={() => setAssignForm((f) => ({ ...f, assignSource: 'bank', patternId: '' }))}
              className={`px-4 py-2 rounded-lg text-sm font-medium border inline-flex items-center gap-1.5 ${
                assignForm.assignSource === 'bank'
                  ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300'
                  : 'border-gray-600 text-gray-400'
              }`}
            >
              <BookMarked className="w-4 h-4" /> From Question Bank
            </button>
          </div>

          {usingBank && (
            <div className="p-4 rounded-xl bg-gray-900/50 border border-gray-700/50">
              <p className="text-xs text-gray-400 mb-3">
                Select questions ({selectedBankItemIds.length} selected). Manage banks in the Question Bank tab.
              </p>
              <QuestionBankPanel
                classroomId={id}
                subject={assignForm.subject}
                assignments={classroom.assignments || []}
                selectionMode
                selectedItemIds={selectedBankItemIds}
                onSelectionChange={setSelectedBankItemIds}
              />
            </div>
          )}

          <input
            required
            value={assignForm.title}
            onChange={(e) => setAssignForm({ ...assignForm, title: e.target.value })}
            placeholder="Assignment title (e.g. Chapter 1-3 MCQ Test)"
            className="w-full bg-gray-900 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm"
          />
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="text-xs text-gray-400 block mb-1">Paper Pattern (optional)</label>
              <select
                value={assignForm.patternId}
                onChange={(e) => setAssignForm({ ...assignForm, patternId: e.target.value })}
                disabled={usingBank}
                className="w-full bg-gray-900 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm disabled:opacity-60"
              >
                <option value="">None — custom quiz settings</option>
                {patterns
                  .filter(
                    (p) =>
                      !assignForm.subject ||
                      p.subject?.toLowerCase() === assignForm.subject.toLowerCase(),
                  )
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.subject} · {p.totalMarks} marks{p.duration ? ` · ${p.duration} min` : ''}
                      {p.source === 'builtin' ? ' · board template' : ''})
                    </option>
                  ))}
              </select>
              <p className="text-[11px] text-gray-500 mt-1">
                Use a saved exam pattern to generate the full quiz structure (MCQ + short + long sections).
              </p>
              {usingPattern && selectedPattern && (
                <div className="mt-2 p-3 rounded-lg bg-emerald-900/20 border border-emerald-700/40 text-xs text-emerald-200">
                  <p className="font-medium">{selectedPattern.name} — {patternQuestionTotal} questions total</p>
                  {selectedPattern.duration && assignForm.assignmentMode === 'timed' && (
                    <p className="mt-1 text-emerald-100/90">
                      Suggested duration: {selectedPattern.duration} minutes (from paper pattern)
                    </p>
                  )}
                  <ul className="mt-1 space-y-0.5 text-emerald-100/80">
                    {selectedPattern.sections?.map((s: any, i: number) => (
                      <li key={i}>
                        {s.name}: {s.numberOfQuestions} × {s.questionType} ({s.marksPerQuestion} marks)
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            <div>
              <label className="text-xs text-gray-400 block mb-1">Chapters</label>
              <div className="flex gap-2">
                <input type="number" min={1} value={assignForm.chapterStart}
                  onChange={(e) => handleAssignNumberChange('chapterStart', e.target.value)}
                  className="w-full bg-gray-900 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm" />
                <input type="number" min={1} value={assignForm.chapterEnd}
                  onChange={(e) => handleAssignNumberChange('chapterEnd', e.target.value)}
                  className="w-full bg-gray-900 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm" />
              </div>
            </div>
            <div>
              <label className="text-xs text-gray-400 block mb-1">
                Questions {usingPattern && `(from pattern: ${patternQuestionTotal})`}
                {usingBank && selectedBankItemIds.length > 0 && `(selected: ${selectedBankItemIds.length})`}
              </label>
              <input
                type="number"
                min={1}
                value={usingPattern ? patternQuestionTotal : usingBank ? selectedBankItemIds.length : assignForm.questionCount}
                onChange={(e) => handleAssignNumberChange('questionCount', e.target.value)}
                disabled={usingPattern || usingBank}
                className="w-full bg-gray-900 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm disabled:opacity-60"
              />
            </div>
            <div>
              <label className="text-xs text-gray-400 block mb-1">Assignment Mode</label>
              <select
                value={assignForm.assignmentMode}
                onChange={(e) => {
                  const mode = e.target.value as 'practice' | 'timed';
                  setAssignForm({
                    ...assignForm,
                    assignmentMode: mode,
                    proctoringEnabled: mode === 'timed' ? assignForm.proctoringEnabled : false,
                  });
                }}
                className="w-full bg-gray-900 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm"
              >
                <option value="practice">Practice (no timer)</option>
                <option value="timed">Timed assessment</option>
              </select>
            </div>
            {assignForm.assignmentMode === 'timed' && (
              <div>
                <label className="text-xs text-gray-400 block mb-1">Duration (minutes)</label>
                <input
                  type="number"
                  min={5}
                  max={180}
                  value={assignForm.durationMinutes}
                  onChange={(e) => handleAssignNumberChange('durationMinutes', e.target.value)}
                  className="w-full bg-gray-900 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm"
                />
              </div>
            )}
            <div>
              <label className="text-xs text-gray-400 block mb-1">Due date (optional)</label>
              <input
                type="datetime-local"
                value={assignForm.dueAt}
                onChange={(e) => setAssignForm({ ...assignForm, dueAt: e.target.value })}
                className="w-full bg-gray-900 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-gray-400 block mb-1">Opens at (optional)</label>
              <input
                type="datetime-local"
                value={assignForm.publishAt}
                onChange={(e) => setAssignForm({ ...assignForm, publishAt: e.target.value })}
                className="w-full bg-gray-900 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm"
              />
              <p className="text-[11px] text-gray-500 mt-1">
                Leave empty to make the assignment visible immediately. Set a future time to schedule release.
              </p>
            </div>
            <div>
              <label className="text-xs text-gray-400 block mb-1">Quiz Type</label>
              <select
                value={usingPattern ? 'all' : assignForm.quizType}
                onChange={(e) => setAssignForm({ ...assignForm, quizType: e.target.value })}
                disabled={usingPattern || usingBank}
                className="w-full bg-gray-900 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm disabled:opacity-60"
              >
                <option value="mcq">MCQ</option>
                <option value="short">Short</option>
                <option value="long">Long</option>
                <option value="all">All Types</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-400 block mb-1">Mode</label>
              <select value={assignForm.mode} onChange={(e) => setAssignForm({ ...assignForm, mode: e.target.value })}
                disabled={usingBank}
                className="w-full bg-gray-900 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm disabled:opacity-60"
              >
                <option value="smart">Smart</option>
                <option value="prediction">Prediction</option>
                <option value="normal">Normal</option>
              </select>
            </div>
          </div>
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={assignForm.allowReviewAfterSubmit}
              onChange={(e) => setAssignForm({ ...assignForm, allowReviewAfterSubmit: e.target.checked })}
              className="mt-1 w-4 h-4 rounded border-gray-600 text-teal-500 focus:ring-teal-500"
            />
            <div>
              <span className="text-sm text-gray-200">Allow answer review after submit</span>
              <p className="text-xs text-gray-500 mt-0.5">
                Students see correct answers and explanations when enabled. Disable for formal timed tests.
              </p>
            </div>
          </label>
          {assignForm.assignmentMode === 'timed' && (
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={assignForm.proctoringEnabled}
                onChange={(e) =>
                  setAssignForm({ ...assignForm, proctoringEnabled: e.target.checked })
                }
                className="mt-1 w-4 h-4 rounded border-gray-600 text-amber-500 focus:ring-amber-500"
              />
              <div>
                <span className="text-sm text-gray-200">Enable proctoring hints</span>
                <p className="text-xs text-gray-500 mt-0.5">
                  Fullscreen prompt, tab-switch warnings, and copy-paste disabled during the timed quiz.
                  Single-attempt is always enforced.
                </p>
              </div>
            </label>
          )}
          <textarea
            value={assignForm.instructions}
            onChange={(e) => setAssignForm({ ...assignForm, instructions: e.target.value })}
            placeholder="Instructions for students (optional)"
            rows={2}
            className="w-full bg-gray-900 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm"
          />
          <div className="fixed bottom-0 left-0 right-0 z-30 p-4 bg-gray-900/95 border-t border-gray-700/50 sm:static sm:p-0 sm:bg-transparent sm:border-0 lg:pl-0">
            <button type="submit" disabled={assigning}
              className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white px-6 py-3 sm:py-2.5 rounded-lg text-sm font-medium">
              {assigning ? 'Assigning...' : usingBank ? 'Assign from Bank' : 'Generate & Assign'}
            </button>
            {draftSavedAt && tab === 'assign' && (
              <p className="text-[10px] text-gray-500 text-center sm:text-left mt-1.5 sm:mt-1 flex items-center justify-center sm:justify-start gap-1">
                <Cloud className="w-3 h-3" /> Draft auto-saved locally
              </p>
            )}
          </div>

          {classroom.assignments?.length > 0 && (
            <div className="pt-4 border-t border-gray-700/50">
              <h3 className="text-sm text-gray-400 mb-2">Previous assignments</h3>
              <ul className="space-y-2">
                {classroom.assignments.map((a: any) => (
                  <li
                    key={a.id}
                    className="flex flex-wrap items-center justify-between gap-2 text-sm text-gray-300 py-2 border-b border-gray-700/40 last:border-0"
                  >
                    <span>
                      {a.title} — {a.quizSession?.questionCount} Qs
                      <span className="text-gray-500 text-xs ml-2">
                        {a.publishAt && new Date(a.publishAt) > new Date() ? (
                          <>Scheduled · Opens {new Date(a.publishAt).toLocaleString()}</>
                        ) : (
                          <>
                            {a.assignmentMode === 'timed'
                              ? `Timed${a.durationMinutes ? ` · ${a.durationMinutes}m` : ''}${a.proctoringEnabled ? ' · Proctored' : ''}`
                              : 'Practice'}
                            {a.dueAt ? ` · Due ${new Date(a.dueAt).toLocaleString()}` : ''}
                          </>
                        )}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDuplicate(a.id, a.title)}
                      disabled={duplicatingId === a.id}
                      className="inline-flex items-center gap-1.5 text-xs text-emerald-400 hover:text-emerald-300 disabled:opacity-50"
                    >
                      {duplicatingId === a.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <RotateCcw className="w-3.5 h-3.5" />
                      )}
                      Re-assign
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </form>
      )}

      {tab === 'bank' && (
        <div className="bg-gray-800/50 border border-gray-700/50 rounded-xl p-6">
          <QuestionBankPanel
            classroomId={id}
            subject={assignForm.subject}
            assignments={classroom.assignments || []}
          />
        </div>
      )}

      {tab === 'reports' && (
        <div className="space-y-6">
          {reports.length > 0 && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white rounded-xl border border-gray-200 p-5">
                  <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center mb-3">
                    <BarChart3 className="w-5 h-5 text-white" />
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{reportSummary.assignmentCount}</p>
                  <p className="text-sm text-gray-600">Assignments tracked</p>
                </div>
                <div className="bg-white rounded-xl border border-gray-200 p-5">
                  <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center mb-3">
                    <Target className="w-5 h-5 text-white" />
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{reportSummary.avgSubmissionRate}%</p>
                  <p className="text-sm text-gray-600">Avg submission rate</p>
                </div>
                <div className="bg-white rounded-xl border border-gray-200 p-5">
                  <div className="w-10 h-10 bg-teal-500 rounded-xl flex items-center justify-center mb-3">
                    <CheckCircle2 className="w-5 h-5 text-white" />
                  </div>
                  <p className="text-2xl font-bold text-gray-900">
                    {reportSummary.avgScore != null ? `${reportSummary.avgScore}%` : '—'}
                  </p>
                  <p className="text-sm text-gray-600">Avg class score</p>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleExportCsv}
                  disabled={exportingCsv}
                  className="inline-flex items-center gap-2 text-sm bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white px-4 py-2.5 rounded-lg font-medium"
                >
                  {exportingCsv ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Download className="w-4 h-4" />
                  )}
                  Export CSV
                </button>
              </div>
            </>
          )}

          {reports.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 text-center py-16">
              <BarChart3 className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-600 font-medium">No assignment reports yet</p>
              <p className="text-gray-500 text-sm mt-1">Assign a quiz to see student results here</p>
            </div>
          ) : (
            reports.map((r) => {
              const submissionRate =
                r.totalStudents > 0
                  ? Math.round((r.submittedCount / r.totalStudents) * 100)
                  : 0;
              const isExpanded = expandedReportId === r.assignmentId;

              return (
                <div
                  key={r.assignmentId}
                  className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedReportId(isExpanded ? null : r.assignmentId)
                    }
                    className="w-full text-left p-5 sm:p-6 hover:bg-gray-50/50 transition-colors"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-gray-900 font-semibold">{r.title}</h3>
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                              r.assignmentMode === 'timed'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-blue-100 text-blue-800'
                            }`}
                          >
                            {r.assignmentMode === 'timed' ? 'Timed' : 'Practice'}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                          <span>{r.questionCount} questions</span>
                          {r.durationMinutes && (
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {r.durationMinutes} min
                            </span>
                          )}
                          <span>Due: {formatReportDue(r.dueAt)}</span>
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-lg font-bold text-gray-900">
                          {r.submittedCount}/{r.totalStudents}
                        </p>
                        <p className="text-xs text-gray-500">submitted</p>
                        {r.averageScore != null && (
                          <p className="text-sm text-emerald-600 font-medium mt-1">
                            Avg {r.averageScore}%
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="mt-4">
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="text-gray-500">Submission progress</span>
                        <span className="text-gray-700 font-medium">{submissionRate}%</span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all"
                          style={{ width: `${submissionRate}%` }}
                        />
                      </div>
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="border-t border-gray-200 px-5 sm:px-6 pb-5 sm:pb-6">
                      <div className="overflow-x-auto mt-4">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="text-gray-500 border-b border-gray-200">
                              <th className="py-2.5 text-left font-medium">Student</th>
                              <th className="py-2.5 text-left font-medium">Email</th>
                              <th className="py-2.5 text-left font-medium">Status</th>
                              <th className="py-2.5 text-right font-medium">Score</th>
                            </tr>
                          </thead>
                          <tbody>
                            {r.studentResults.map((s: any) => (
                              <tr
                                key={s.studentId}
                                className="border-b border-gray-100 last:border-0"
                              >
                                <td className="py-2.5 text-gray-900">{s.name}</td>
                                <td className="py-2.5 text-gray-500">{s.email}</td>
                                <td className="py-2.5">
                                  {s.submitted ? (
                                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                                      <CheckCircle2 className="w-3 h-3" />
                                      Submitted
                                    </span>
                                  ) : (
                                    <span className="text-xs font-medium text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                                      Pending
                                    </span>
                                  )}
                                </td>
                                <td className="py-2.5 text-right font-medium">
                                  {s.submitted ? (
                                    <span
                                      className={
                                        (s.percentage ?? 0) >= 80
                                          ? 'text-emerald-600'
                                          : (s.percentage ?? 0) >= 60
                                            ? 'text-blue-600'
                                            : 'text-amber-600'
                                      }
                                    >
                                      {s.score}/{s.total} ({s.percentage}%)
                                    </span>
                                  ) : (
                                    <span className="text-gray-400">—</span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === 'analytics' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-white">
            <TrendingUp className="w-5 h-5 text-emerald-400" />
            <h2 className="font-medium">Class performance analytics</h2>
          </div>
          <ClassroomAnalyticsPanel classroomId={id} />
        </div>
      )}
    </div>
  );
}
