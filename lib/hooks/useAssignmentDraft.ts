'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

const DRAFT_PREFIX = 'ustaad_assignment_draft_';

export type AssignmentDraft = {
  title: string;
  subject: string;
  chapterStart: number;
  chapterEnd: number;
  questionCount: number;
  quizType: string;
  mode: string;
  instructions: string;
  assignmentMode: 'practice' | 'timed';
  durationMinutes: number;
  dueAt: string;
  publishAt: string;
  patternId: string;
  allowReviewAfterSubmit: boolean;
  proctoringEnabled: boolean;
  assignSource: 'ai' | 'bank';
  savedAt: string;
};

function draftKey(classroomId: string) {
  return `${DRAFT_PREFIX}${classroomId}`;
}

export function useAssignmentDraft(classroomId: string) {
  const [draftSavedAt, setDraftSavedAt] = useState<string | null>(null);
  const [hasStoredDraft, setHasStoredDraft] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!classroomId || typeof window === 'undefined') return;
    setHasStoredDraft(Boolean(localStorage.getItem(draftKey(classroomId))));
  }, [classroomId]);

  const saveDraft = useCallback(
    (form: Omit<AssignmentDraft, 'savedAt'>, selectedBankItemIds: string[]) => {
      if (!classroomId || typeof window === 'undefined') return;
      const savedAt = new Date().toISOString();
      const payload = { ...form, savedAt, selectedBankItemIds };
      localStorage.setItem(draftKey(classroomId), JSON.stringify(payload));
      setDraftSavedAt(savedAt);
      setHasStoredDraft(true);
    },
    [classroomId],
  );

  const saveDraftDebounced = useCallback(
    (form: Omit<AssignmentDraft, 'savedAt'>, selectedBankItemIds: string[]) => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => saveDraft(form, selectedBankItemIds), 600);
    },
    [saveDraft],
  );

  const loadDraft = useCallback((): (AssignmentDraft & { selectedBankItemIds?: string[] }) | null => {
    if (!classroomId || typeof window === 'undefined') return null;
    const raw = localStorage.getItem(draftKey(classroomId));
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }, [classroomId]);

  const clearDraft = useCallback(() => {
    if (!classroomId || typeof window === 'undefined') return;
    localStorage.removeItem(draftKey(classroomId));
    setDraftSavedAt(null);
    setHasStoredDraft(false);
  }, [classroomId]);

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  return {
    draftSavedAt,
    hasStoredDraft,
    saveDraft,
    saveDraftDebounced,
    loadDraft,
    clearDraft,
  };
}
