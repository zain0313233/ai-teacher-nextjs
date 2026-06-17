export interface PatternQuizQuestion {
  id: string;
  orderIndex?: number;
  questionText: string;
  questionType: string;
  options?: Record<string, string>;
  topicTag?: string | null;
  difficulty?: string | null;
  selectedOption?: string | null;
  correctOption?: string;
  isCorrect?: boolean | null;
  explanation?: string | null;
}

export interface PatternSectionGroup {
  name: string;
  questionType: string;
  numberOfQuestions: number;
  questionsToAttempt: number;
  marksPerQuestion: number;
  notes?: string | null;
  sectionMarks: number;
  attemptLabel?: string | null;
  questions: PatternQuizQuestion[];
}

export interface PaperPatternLayout {
  name: string;
  subject: string;
  totalMarks?: number | null;
  duration?: number | null;
  totalSections: number;
  totalQuestions: number;
  sections: PatternSectionGroup[];
}

export function formatPatternDuration(duration?: number | null) {
  if (!duration) return '—';
  if (duration >= 60) {
    const hours = Math.floor(duration / 60);
    const mins = duration % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  }
  return `${duration} min`;
}

export function cleanQuestionTextForDisplay(text: string) {
  if (!text) return text;
  return text
    .replace(/\s*Answer in 1-3 lines\.?/gi, '')
    .replace(/\s*Answer in 5-10 lines\.?/gi, '')
    .replace(/\s*\(5-10 lines\)/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function sectionQuestionsLabel(section: PatternSectionGroup) {
  const isMcq =
    section.questionType.toLowerCase().includes('mcq') ||
    section.questionType.toLowerCase().includes('objective');
  if (
    !isMcq &&
    section.questionsToAttempt &&
    section.questionsToAttempt < section.numberOfQuestions
  ) {
    return `${section.questionsToAttempt}/${section.numberOfQuestions}`;
  }
  return `${section.numberOfQuestions}`;
}
