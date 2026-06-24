'use client';

import { useCallback, useEffect, useState } from 'react';
import { BookMarked, Loader2, Plus, Trash2, Download } from 'lucide-react';
import { api } from '@/lib/api';

type BankItem = {
  id: string;
  orderIndex: number;
  questionText: string;
  questionType: string;
  correctOption: string;
  options?: Record<string, string>;
};

type Bank = {
  id: string;
  name: string;
  subject?: string;
  description?: string;
  items?: BankItem[];
  _count?: { items: number };
};

interface QuestionBankPanelProps {
  classroomId: string;
  subject: string;
  assignments?: Array<{ id: string; title: string }>;
  selectedItemIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  selectionMode?: boolean;
}

const emptyMcqForm = {
  questionText: '',
  optionA: '',
  optionB: '',
  optionC: '',
  optionD: '',
  correctOption: 'A',
  topicTag: '',
};

export default function QuestionBankPanel({
  classroomId,
  subject,
  assignments = [],
  selectedItemIds = [],
  onSelectionChange,
  selectionMode = false,
}: QuestionBankPanelProps) {
  const [banks, setBanks] = useState<Bank[]>([]);
  const [activeBankId, setActiveBankId] = useState<string | null>(null);
  const [activeBank, setActiveBank] = useState<Bank | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newBankName, setNewBankName] = useState('');
  const [mcqForm, setMcqForm] = useState(emptyMcqForm);
  const [importAssignmentId, setImportAssignmentId] = useState('');
  const [error, setError] = useState('');

  const loadBanks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getQuestionBanks(classroomId);
      setBanks(res.banks || []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load question banks');
    } finally {
      setLoading(false);
    }
  }, [classroomId]);

  const loadBank = useCallback(async (bankId: string) => {
    try {
      const res = await api.getQuestionBank(bankId);
      setActiveBank(res.bank);
      setActiveBankId(bankId);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load bank');
    }
  }, []);

  useEffect(() => {
    loadBanks();
  }, [loadBanks]);

  const handleCreateBank = async () => {
    if (!newBankName.trim()) return;
    setSaving(true);
    setError('');
    try {
      await api.createQuestionBank(classroomId, {
        name: newBankName.trim(),
        subject,
      });
      setNewBankName('');
      await loadBanks();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create bank');
    } finally {
      setSaving(false);
    }
  };

  const handleAddMcq = async () => {
    if (!activeBankId || !mcqForm.questionText.trim()) return;
    setSaving(true);
    setError('');
    try {
      await api.addQuestionBankItem(activeBankId, {
        questionText: mcqForm.questionText.trim(),
        questionType: 'mcq',
        options: {
          A: mcqForm.optionA,
          B: mcqForm.optionB,
          C: mcqForm.optionC,
          D: mcqForm.optionD,
        },
        correctOption: mcqForm.correctOption,
        topicTag: mcqForm.topicTag || undefined,
      });
      setMcqForm(emptyMcqForm);
      await loadBank(activeBankId);
      await loadBanks();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to add question');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteItem = async (itemId: string) => {
    if (!activeBankId || !confirm('Remove this question from the bank?')) return;
    setSaving(true);
    try {
      await api.deleteQuestionBankItem(activeBankId, itemId);
      onSelectionChange?.(selectedItemIds.filter((id) => id !== itemId));
      await loadBank(activeBankId);
      await loadBanks();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to delete question');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteBank = async (bankId: string) => {
    if (!confirm('Delete this question bank and all its questions?')) return;
    setSaving(true);
    try {
      await api.deleteQuestionBank(bankId);
      if (activeBankId === bankId) {
        setActiveBankId(null);
        setActiveBank(null);
      }
      await loadBanks();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to delete bank');
    } finally {
      setSaving(false);
    }
  };

  const handleImport = async () => {
    if (!importAssignmentId) return;
    setSaving(true);
    setError('');
    try {
      const res = await api.importAssignmentToQuestionBank(classroomId, {
        assignmentId: importAssignmentId,
        bankName: newBankName.trim() || undefined,
      });
      setImportAssignmentId('');
      setNewBankName('');
      await loadBanks();
      if (res.bank?.id) await loadBank(res.bank.id);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Import failed');
    } finally {
      setSaving(false);
    }
  };

  const toggleItemSelection = (itemId: string) => {
    if (!onSelectionChange) return;
    if (selectedItemIds.includes(itemId)) {
      onSelectionChange(selectedItemIds.filter((id) => id !== itemId));
    } else {
      onSelectionChange([...selectedItemIds, itemId]);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-emerald-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <BookMarked className="w-5 h-5 text-emerald-400" />
        <h2 className="text-white font-semibold">Question Bank</h2>
      </div>
      <p className="text-sm text-gray-400">
        Save questions from past assignments and reuse them without generating again with AI.
      </p>

      {error && (
        <div className="p-3 rounded-lg text-sm bg-red-900/20 border border-red-700/40 text-red-300">
          {error}
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="flex gap-2">
            <input
              value={newBankName}
              onChange={(e) => setNewBankName(e.target.value)}
              placeholder="New bank name (e.g. Physics MCQs Ch 1)"
              className="flex-1 bg-gray-900 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm"
            />
            <button
              type="button"
              onClick={handleCreateBank}
              disabled={saving || !newBankName.trim()}
              className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white px-3 py-2 rounded-lg text-sm"
            >
              <Plus className="w-4 h-4" /> Create
            </button>
          </div>

          {assignments.length > 0 && (
            <div className="p-4 rounded-xl bg-gray-800/40 border border-gray-700/50 space-y-2">
              <p className="text-xs text-gray-400 font-medium">Import from assignment</p>
              <select
                value={importAssignmentId}
                onChange={(e) => setImportAssignmentId(e.target.value)}
                className="w-full bg-gray-900 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm"
              >
                <option value="">Select assignment…</option>
                {assignments.map((a) => (
                  <option key={a.id} value={a.id}>{a.title}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleImport}
                disabled={saving || !importAssignmentId}
                className="inline-flex items-center gap-1.5 text-sm text-emerald-400 hover:text-emerald-300 disabled:opacity-50"
              >
                <Download className="w-4 h-4" /> Save questions to new bank
              </button>
            </div>
          )}

          <ul className="space-y-2">
            {banks.length === 0 ? (
              <li className="text-sm text-gray-500">No question banks yet.</li>
            ) : (
              banks.map((bank) => (
                <li
                  key={bank.id}
                  className={`flex items-center justify-between gap-2 p-3 rounded-lg border cursor-pointer transition-colors ${
                    activeBankId === bank.id
                      ? 'border-emerald-600/50 bg-emerald-900/20'
                      : 'border-gray-700/50 bg-gray-800/30 hover:border-gray-600'
                  }`}
                  onClick={() => loadBank(bank.id)}
                >
                  <div>
                    <p className="text-sm text-white font-medium">{bank.name}</p>
                    <p className="text-xs text-gray-500">
                      {bank._count?.items ?? bank.items?.length ?? 0} questions
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteBank(bank.id);
                    }}
                    className="text-gray-500 hover:text-red-400 p-1"
                    title="Delete bank"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>

        <div className="space-y-4">
          {activeBank ? (
            <>
              <h3 className="text-white font-medium">{activeBank.name}</h3>

              {!selectionMode && (
                <div className="p-4 rounded-xl bg-gray-800/40 border border-gray-700/50 space-y-3">
                  <p className="text-xs text-gray-400 font-medium">Add MCQ manually</p>
                  <textarea
                    value={mcqForm.questionText}
                    onChange={(e) => setMcqForm({ ...mcqForm, questionText: e.target.value })}
                    placeholder="Question text"
                    rows={2}
                    className="w-full bg-gray-900 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm"
                  />
                  {(['A', 'B', 'C', 'D'] as const).map((key) => (
                    <input
                      key={key}
                      value={mcqForm[`option${key}` as keyof typeof mcqForm] as string}
                      onChange={(e) =>
                        setMcqForm({ ...mcqForm, [`option${key}`]: e.target.value })
                      }
                      placeholder={`Option ${key}`}
                      className="w-full bg-gray-900 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm"
                    />
                  ))}
                  <select
                    value={mcqForm.correctOption}
                    onChange={(e) => setMcqForm({ ...mcqForm, correctOption: e.target.value })}
                    className="w-full bg-gray-900 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm"
                  >
                    <option value="A">Correct: A</option>
                    <option value="B">Correct: B</option>
                    <option value="C">Correct: C</option>
                    <option value="D">Correct: D</option>
                  </select>
                  <button
                    type="button"
                    onClick={handleAddMcq}
                    disabled={saving}
                    className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm"
                  >
                    Add to bank
                  </button>
                </div>
              )}

              <ul className="space-y-2 max-h-80 overflow-y-auto">
                {(activeBank.items || []).map((item, idx) => (
                  <li
                    key={item.id}
                    className="p-3 rounded-lg border border-gray-700/50 bg-gray-900/50 text-sm"
                  >
                    <div className="flex gap-2 items-start">
                      {selectionMode && (
                        <input
                          type="checkbox"
                          checked={selectedItemIds.includes(item.id)}
                          onChange={() => toggleItemSelection(item.id)}
                          className="mt-1"
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-gray-200">
                          <span className="text-gray-500 mr-2">Q{idx + 1}.</span>
                          {item.questionText}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {item.questionType.toUpperCase()} · Answer: {item.correctOption}
                        </p>
                      </div>
                      {!selectionMode && (
                        <button
                          type="button"
                          onClick={() => handleDeleteItem(item.id)}
                          className="text-gray-500 hover:text-red-400 shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="text-sm text-gray-500">Select a bank to view or add questions.</p>
          )}
        </div>
      </div>
    </div>
  );
}
