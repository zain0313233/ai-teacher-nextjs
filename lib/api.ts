import { ApiRequestError, parseApiError } from './auth-errors';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  [key: string]: any;
}

class ApiClient {
  private getAuthToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('accessToken');
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    retried = false
  ): Promise<T> {
    const token = this.getAuthToken();

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (
      response.status === 401 &&
      !retried &&
      !endpoint.startsWith('/auth/') &&
      localStorage.getItem('refreshToken')
    ) {
      try {
        await this.refreshToken();
        return this.request<T>(endpoint, options, true);
      } catch {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        throw new Error('Session expired. Please log in again.');
      }
    }

    if (!response.ok) {
      throw new ApiRequestError(parseApiError(data, response.status));
    }

    return data;
  }

  // Auth endpoints
  async register(payload: {
    name: string; email: string; password: string; role: string;
    educationLevel?: string; classGrade?: string; group?: string; board?: string;
    degree?: string; semester?: string; subjects?: string[]; targetExam?: string;
    schoolName?: string; city?: string;
    subjectsTaught?: string[]; classesTaught?: string[];
    institutionType?: string; experienceYears?: number;
  }) {
    return this.request<ApiResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async verifyEmail(userId: string, otp: string) {
    return this.request<ApiResponse>('/auth/verify-email', {
      method: 'POST',
      body: JSON.stringify({ userId, otp }),
    });
  }

  async resendOtp(userId: string) {
    return this.request<ApiResponse>('/auth/resend-otp', {
      method: 'POST',
      body: JSON.stringify({ userId }),
    });
  }

  async getVerificationStatus(email: string) {
    const params = new URLSearchParams({ email });
    return this.request<ApiResponse & { needsVerification: boolean; userId?: string }>(
      `/auth/verification-status?${params.toString()}`,
    );
  }

  async login(email: string, password: string) {
    const response = await this.request<ApiResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    if (response.accessToken) {
      localStorage.setItem('accessToken', response.accessToken);
      localStorage.setItem('refreshToken', response.refreshToken);
    }

    return response;
  }

  async forgotPassword(email: string) {
    return this.request<ApiResponse>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  async getResetTokenStatus(token: string) {
    const params = new URLSearchParams({ token });
    return this.request<ApiResponse & { valid: boolean; reason?: 'INVALID' | 'EXPIRED' }>(
      `/auth/reset-token-status?${params.toString()}`,
    );
  }

  async resetPassword(token: string, newPassword: string) {
    return this.request<ApiResponse>('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, newPassword }),
    });
  }

  async logout() {
    const refreshToken = localStorage.getItem('refreshToken');
    
    await this.request<ApiResponse>('/auth/logout', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    });

    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  }

  async refreshToken() {
    const refreshToken = localStorage.getItem('refreshToken');
    
    const response = await this.request<ApiResponse>('/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    });

    if (response.accessToken) {
      localStorage.setItem('accessToken', response.accessToken);
    }

    return response;
  }

  // User endpoints
  async getProfile() {
    return this.request<ApiResponse>('/users/profile');
  }

  async updateProfile(name: string) {
    return this.request<ApiResponse>('/users/profile', {
      method: 'PATCH',
      body: JSON.stringify({ name }),
    });
  }

  async updatePlan(plan: 'FREE' | 'BASIC' | 'PRO') {
    return this.request<ApiResponse>('/users/plan', {
      method: 'PATCH',
      body: JSON.stringify({ plan }),
    });
  }

  async getMyProfile() {
    return this.request<ApiResponse>('/users/me/profile');
  }

  async updateMyProfile(data: Record<string, any>) {
    return this.request<ApiResponse>('/users/me/profile', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  // Document endpoints
  async uploadDocument(file: File) {
    const formData = new FormData();
    formData.append('file', file);

    const token = this.getAuthToken();
    const response = await fetch(`${API_BASE_URL}/documents/upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });

    return response.json();
  }

  async getDocuments() {
    return this.request<ApiResponse>('/documents');
  }

  async getOfficialLibrary(params?: {
    subject?: string;
    board?: string;
    language?: string;
    search?: string;
  }) {
    const qs = new URLSearchParams();
    if (params?.subject) qs.set('subject', params.subject);
    if (params?.board) qs.set('board', params.board);
    if (params?.language) qs.set('language', params.language);
    if (params?.search) qs.set('search', params.search);
    const query = qs.toString();
    return this.request<ApiResponse>(`/documents/official-library${query ? `?${query}` : ''}`);
  }

  async getDocument(id: string) {
    return this.request<ApiResponse>(`/documents/${id}`);
  }

  async getDocumentStatus(id: string) {
    return this.request<ApiResponse>(`/documents/${id}/status`);
  }

  async deleteDocument(id: string) {
    return this.request<ApiResponse>(`/documents/${id}`, {
      method: 'DELETE',
    });
  }

  async reprocessDocument(id: string) {
    return this.request<ApiResponse>(`/documents/${id}/reprocess`, {
      method: 'POST',
    });
  }

  async getChapters(subject: string) {
    return this.request<ApiResponse>(`/documents/chapters?subject=${encodeURIComponent(subject)}`);
  }

  // Exam endpoints
  /** @deprecated Use generate-with-documents flow; server returns 410 Gone */
  async generateExam(data: {
    subject: string;
    examType: string;
    topics: string[];
    structure: {
      mcqs?: number;
      shortQuestions?: number;
      longQuestions?: number;
    };
  }) {
    return this.request<ApiResponse>('/exams/generate', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getExams() {
    return this.request<ApiResponse>('/exams');
  }

  async getExam(id: string) {
    return this.request<ApiResponse>(`/exams/${id}`);
  }

  async deleteExam(id: string) {
    return this.request<ApiResponse>(`/exams/${id}`, {
      method: 'DELETE',
    });
  }

  // Pattern endpoints
  async createPattern(data: {
    name: string;
    subject: string;
    totalMarks: number;
    duration: number;
    sections: any[];
  }) {
    return this.request<ApiResponse>('/patterns', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getPatterns() {
    return this.request<ApiResponse>('/patterns');
  }

  async getAvailablePatterns(subject: string, options?: { classGrade?: string; board?: string }) {
    const qs = new URLSearchParams({ subject });
    if (options?.classGrade) qs.set('classGrade', options.classGrade);
    if (options?.board) qs.set('board', options.board);
    return this.request<ApiResponse>(`/patterns/available?${qs.toString()}`);
  }

  async getPattern(id: string) {
    return this.request<ApiResponse>(`/patterns/${id}`);
  }

  async getPatternStats() {
    return this.request<ApiResponse>('/patterns/stats');
  }

  // Past Papers
  async getPatternCoverage(subject: string, chapters: number[], mode = 'smart') {
    const qs = new URLSearchParams({
      subject,
      chapters: chapters.join(','),
      mode,
    });
    return this.request<ApiResponse>(`/past-papers/coverage?${qs.toString()}`);
  }

  async getPastPapers() {
    return this.request<ApiResponse>('/past-papers');
  }

  async getPastPaperExtraction(id: string) {
    return this.request<ApiResponse>(`/past-papers/${id}/extraction`);
  }

  async extractPastPaper(id: string, method?: string) {
    const qs = method ? `?method=${method}` : '';
    return this.request<ApiResponse>(`/past-papers/${id}/extract${qs}`, {
      method: 'POST',
    });
  }

  async approvePastPaper(id: string) {
    return this.request<ApiResponse>(`/past-papers/${id}/approve`, {
      method: 'POST',
    });
  }

  async rejectPastPaper(id: string) {
    return this.request<ApiResponse>(`/past-papers/${id}/reject`, {
      method: 'POST',
    });
  }

  // Paper Pattern Analysis (for teachers)
  async getPaperPatterns(subject: string, classLevel: string, chapter: number | null = null) {
    const chapters = chapter ? [chapter] : [];
    return this.request<ApiResponse>(`/past-papers/patterns`, {
      method: 'POST',
      body: JSON.stringify({
        subject,
        chapters,
        mode: 'smart',
      }),
    });
  }

  async updatePattern(id: string, data: {
    name?: string;
    subject?: string;
    totalMarks?: number;
    duration?: number;
    sections?: any[];
  }) {
    return this.request<ApiResponse>(`/patterns/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deletePattern(id: string) {
    return this.request<ApiResponse>(`/patterns/${id}`, {
      method: 'DELETE',
    });
  }

  async markPatternAsUsed(id: string) {
    return this.request<ApiResponse>(`/patterns/${id}/use`, {
      method: 'POST',
    });
  }

  async previewPatternWithAI(prompt: string) {
    return this.request<ApiResponse>('/patterns/preview-with-ai', {
      method: 'POST',
      body: JSON.stringify({ prompt }),
    });
  }

  async createPatternWithAI(prompt: string, save = true) {
    return this.request<ApiResponse>('/patterns/create-with-ai', {
      method: 'POST',
      body: JSON.stringify({ prompt, save }),
    });
  }

  // Admin content management
  async getAdminContent(params?: { subject?: string; documentType?: string; search?: string }) {
    const qs = new URLSearchParams();
    if (params?.subject) qs.set('subject', params.subject);
    if (params?.documentType) qs.set('documentType', params.documentType);
    if (params?.search) qs.set('search', params.search);
    const query = qs.toString() ? `?${qs.toString()}` : '';
    return this.request<ApiResponse>(`/admin/content${query}`);
  }

  async deleteAdminContent(id: string) {
    return this.request<ApiResponse>(`/admin/content/${id}`, { method: 'DELETE' });
  }

  async reprocessAdminContent(id: string) {
    return this.request<ApiResponse>(`/admin/content/${id}/reprocess`, {
      method: 'POST',
    });
  }

  // AI Exam Assistant endpoints
  async prepareAssistantExam(message: string, context?: Record<string, unknown>) {
    return this.request<ApiResponse & {
      is_exam_request?: boolean;
      action?: 'needs_input' | 'ready' | 'skip';
      missing?: string[];
      resolved?: Record<string, unknown>;
      prompt?: string;
      options?: {
        subjects?: string[];
        examTypes?: string[];
        sections?: string[];
        chapters?: Array<{ number: number; name: string }>;
      };
    }>('/exam-assistant/prepare', {
      method: 'POST',
      body: JSON.stringify({ message, context }),
    });
  }

  async chatWithAssistant(message: string, context?: {
    confirmed?: boolean;
    subject?: string;
    class?: string;
    examType?: string;
    patternId?: string;
    section?: string;
    chapterStart?: number | string | null;
    chapterEnd?: number | string | null;
    topics?: string[];
    board?: string;
    level?: string;
    group?: string;
    year?: number;
  }) {
    return this.request<ApiResponse>('/exam-assistant/chat', {
      method: 'POST',
      body: JSON.stringify({ message, context }),
    });
  }

  async getAssistantHistory() {
    return this.request<ApiResponse>('/exam-assistant/history');
  }

  async clearAssistantHistory() {
    return this.request<ApiResponse>('/exam-assistant/history', {
      method: 'DELETE',
    });
  }

  // ── Chat Sessions (Ustaad AI persistence) ─────────────────────────────────

  async getChatSessions() {
    return this.request<ApiResponse>('/chat/sessions');
  }

  async createChatSession(data?: { title?: string; subject?: string; context?: Record<string, any> }) {
    return this.request<ApiResponse>('/chat/sessions', {
      method: 'POST',
      body: JSON.stringify(data || {}),
    });
  }

  async getChatSession(sessionId: string) {
    return this.request<ApiResponse>(`/chat/sessions/${sessionId}`);
  }

  async sendChatMessage(sessionId: string, role: string, content: string, metadata?: Record<string, any>) {
    return this.request<ApiResponse>(`/chat/sessions/${sessionId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ role, content, metadata }),
    });
  }

  async updateChatSession(sessionId: string, title: string) {
    return this.request<ApiResponse>(`/chat/sessions/${sessionId}`, {
      method: 'PATCH',
      body: JSON.stringify({ title }),
    });
  }

  async deleteChatSession(sessionId: string) {
    return this.request<ApiResponse>(`/chat/sessions/${sessionId}`, {
      method: 'DELETE',
    });
  }

  // ── ExamGenie ─────────────────────────────────────────────────────────────

  async getExamGenieMaterials(subject?: string) {
    const qs = subject ? `?subject=${encodeURIComponent(subject)}` : '';
    return this.request<ApiResponse>(`/exam-genie/materials${qs}`);
  }

  async getExamGeniePredictions(subject: string, chapters: number[], mode = 'prediction') {
    const qs = new URLSearchParams({
      subject,
      chapters: chapters.join(','),
      mode,
    });
    return this.request<ApiResponse>(`/exam-genie/predictions?${qs.toString()}`);
  }

  async getExamGeniePatterns(subject: string) {
    const qs = new URLSearchParams({ subject });
    return this.request<ApiResponse>(`/exam-genie/patterns?${qs.toString()}`);
  }

  async getExamGenieWeakTopics(subject?: string) {
    const qs = subject ? `?subject=${encodeURIComponent(subject)}` : '';
    return this.request<ApiResponse>(`/exam-genie/weak-topics${qs}`);
  }

  async getExamGenieAnalytics() {
    return this.request<ApiResponse>('/exam-genie/analytics');
  }

  async generateExamGenieQuiz(data: {
    subject: string;
    chapterStart: number;
    chapterEnd: number;
    questionCount?: number;
    mode?: string;
    quizType?: 'mcq' | 'short' | 'long' | 'mcq_short' | 'mcq_long' | 'short_long' | 'all';
    sourceDocumentIds?: string[];
    sourcePastPaperIds?: string[];
    patternId?: string;
  }) {
    return this.request<ApiResponse>('/exam-genie/quizzes/generate', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getExamGenieQuizzes() {
    return this.request<ApiResponse>('/exam-genie/quizzes');
  }

  async getExamGenieQuiz(id: string) {
    return this.request<ApiResponse>(`/exam-genie/quizzes/${id}`);
  }

  async submitExamGenieQuiz(id: string, answers: { questionId: string; selectedOption: string }[]) {
    return this.request<ApiResponse>(`/exam-genie/quizzes/${id}/submit`, {
      method: 'POST',
      body: JSON.stringify({ answers }),
    });
  }

  // ── Classrooms ────────────────────────────────────────────────────────────

  async createClassroom(data: {
    name: string;
    subject: string;
    classGrade?: string;
    board?: string;
    description?: string;
  }) {
    return this.request<ApiResponse>('/classrooms', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getTeacherClassrooms() {
    return this.request<ApiResponse>('/classrooms/teacher');
  }

  async getTeacherClassroom(id: string) {
    return this.request<ApiResponse>(`/classrooms/teacher/${id}`);
  }

  async getClassroomReports(id: string) {
    return this.request<ApiResponse>(`/classrooms/teacher/${id}/reports`);
  }

  async getClassroomAnalytics(id: string) {
    return this.request<ApiResponse>(`/classrooms/teacher/${id}/analytics`);
  }

  async exportClassroomReportCsv(classroomId: string) {
    const token = this.getAuthToken();
    const response = await fetch(
      `${API_BASE_URL}/classrooms/teacher/${classroomId}/reports/export`,
      {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      },
    );
    if (!response.ok) {
      let message = 'Export failed';
      try {
        const data = await response.json();
        message = data.message || message;
      } catch {
        // CSV responses may not be JSON on error
      }
      throw new Error(message);
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `class-report-${classroomId.slice(0, 8)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  async duplicateClassAssignment(
    classroomId: string,
    assignmentId: string,
    data?: {
      title?: string;
      dueAt?: string;
      publishAt?: string;
      assignmentMode?: 'practice' | 'timed';
      durationMinutes?: number;
    },
  ) {
    return this.request<ApiResponse>(
      `/classrooms/teacher/${classroomId}/assignments/${assignmentId}/duplicate`,
      {
        method: 'POST',
        body: JSON.stringify(data ?? {}),
      },
    );
  }

  async shareClassMaterial(classroomId: string, data: {
    documentId?: string;
    pastPaperId?: string;
    title?: string;
    note?: string;
  }) {
    return this.request<ApiResponse>(`/classrooms/teacher/${classroomId}/materials`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async createClassAssignment(classroomId: string, data: {
    title: string;
    subject: string;
    chapterStart: number;
    chapterEnd: number;
    questionCount?: number;
    mode?: string;
    quizType?: string;
    instructions?: string;
    assignmentMode?: 'practice' | 'timed';
    durationMinutes?: number;
    dueAt?: string;
    publishAt?: string;
    patternId?: string;
    allowReviewAfterSubmit?: boolean;
    proctoringEnabled?: boolean;
    source?: 'ai' | 'bank';
    bankItemIds?: string[];
  }) {
    return this.request<ApiResponse>(`/classrooms/teacher/${classroomId}/assignments`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getQuestionBanks(classroomId: string) {
    return this.request<ApiResponse & { banks: any[] }>(
      `/question-banks/classroom/${classroomId}`,
    );
  }

  async getQuestionBank(bankId: string) {
    return this.request<ApiResponse & { bank: any }>(`/question-banks/${bankId}`);
  }

  async createQuestionBank(classroomId: string, data: {
    name: string;
    subject?: string;
    description?: string;
  }) {
    return this.request<ApiResponse>(`/question-banks/classroom/${classroomId}`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async deleteQuestionBank(bankId: string) {
    return this.request<ApiResponse>(`/question-banks/${bankId}`, { method: 'DELETE' });
  }

  async addQuestionBankItem(bankId: string, data: {
    questionText: string;
    questionType?: string;
    options?: Record<string, string>;
    correctOption: string;
    topicTag?: string;
    explanation?: string;
  }) {
    return this.request<ApiResponse>(`/question-banks/${bankId}/items`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async deleteQuestionBankItem(bankId: string, itemId: string) {
    return this.request<ApiResponse>(`/question-banks/${bankId}/items/${itemId}`, {
      method: 'DELETE',
    });
  }

  async importAssignmentToQuestionBank(classroomId: string, data: {
    assignmentId: string;
    bankId?: string;
    bankName?: string;
  }) {
    return this.request<ApiResponse>(
      `/question-banks/classroom/${classroomId}/import-from-assignment`,
      {
        method: 'POST',
        body: JSON.stringify(data),
      },
    );
  }

  async joinClassroom(joinCode: string) {
    return this.request<ApiResponse>('/classrooms/join', {
      method: 'POST',
      body: JSON.stringify({ joinCode }),
    });
  }

  async getMyClassrooms() {
    return this.request<ApiResponse>('/classrooms/my');
  }

  async getMyAssignments() {
    return this.request<ApiResponse>('/classrooms/my/assignments');
  }

  async getMyClassroom(id: string) {
    return this.request<ApiResponse>(`/classrooms/my/${id}`);
  }

  async getClassAssignmentQuiz(assignmentId: string) {
    return this.request<ApiResponse>(`/classrooms/assignments/${assignmentId}/quiz`);
  }

  async submitClassAssignment(
    assignmentId: string,
    answers: { questionId: string; selectedOption: string }[],
    options?: { autoSubmitted?: boolean },
  ) {
    return this.request<ApiResponse>(`/classrooms/assignments/${assignmentId}/submit`, {
      method: 'POST',
      body: JSON.stringify({ answers, autoSubmitted: options?.autoSubmitted }),
    });
  }

  // ── Class chat ────────────────────────────────────────────────────────────

  async getClassChatMessages(classroomId: string, cursor?: string, limit = 50) {
    const qs = new URLSearchParams({ limit: String(limit) });
    if (cursor) qs.set('cursor', cursor);
    return this.request<ApiResponse>(`/classrooms/chat/${classroomId}/messages?${qs.toString()}`);
  }

  async sendClassChatMessage(
    classroomId: string,
    data: {
      messageType?: string;
      content?: string;
      fileUrl?: string;
      fileName?: string;
      mimeType?: string;
      fileSize?: number;
      durationSec?: number;
      replyToId?: string;
    },
  ) {
    return this.request<ApiResponse>(`/classrooms/chat/${classroomId}/messages`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async uploadClassChatFile(classroomId: string, file: File, messageType: 'image' | 'document' | 'voice') {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('messageType', messageType);

    const token = this.getAuthToken();
    const response = await fetch(`${API_BASE_URL}/classrooms/chat/${classroomId}/upload`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Upload failed');
    }
    return data;
  }

  // ── Notifications ─────────────────────────────────────────────────────────

  async getNotifications(limit = 30, unreadOnly = false) {
    const qs = new URLSearchParams({
      limit: String(limit),
      ...(unreadOnly ? { unreadOnly: 'true' } : {}),
    });
    return this.request<ApiResponse>(`/notifications?${qs.toString()}`);
  }

  async getNotificationUnreadCount() {
    return this.request<ApiResponse>('/notifications/unread-count');
  }

  async markNotificationRead(id: string) {
    return this.request<ApiResponse>(`/notifications/${id}/read`, { method: 'PATCH' });
  }

  async markAllNotificationsRead() {
    return this.request<ApiResponse>('/notifications/read-all', { method: 'POST' });
  }

  async getNotificationPreferences() {
    return this.request<ApiResponse>('/notifications/preferences');
  }

  async updateNotificationPreferences(data: {
    emailNotifyAssignments?: boolean;
    emailNotifyDueReminders?: boolean;
    inAppNotifications?: boolean;
  }) {
    return this.request<ApiResponse>('/notifications/preferences', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  // ── Lectures (Lecture Maker) ──────────────────────────────────────────────

  async getMyLectures(params?: { subject?: string; chapterNumber?: number }) {
    const qs = new URLSearchParams();
    if (params?.subject) qs.set('subject', params.subject);
    if (params?.chapterNumber != null) qs.set('chapterNumber', String(params.chapterNumber));
    const q = qs.toString();
    return this.request<ApiResponse>(`/lectures/mine${q ? `?${q}` : ''}`);
  }

  async createLecture(data: {
    title: string;
    url: string;
    subject: string;
    classGrade?: string;
    board?: string;
    chapterNumber?: number;
    chapterName?: string;
    topic?: string;
    language?: string;
    thumbnailUrl?: string;
  }) {
    return this.request<ApiResponse>('/lectures', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateLecture(id: string, data: Record<string, unknown>) {
    return this.request<ApiResponse>(`/lectures/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async deleteLecture(id: string) {
    return this.request<ApiResponse>(`/lectures/${id}`, { method: 'DELETE' });
  }

  async suggestLectures(data: {
    subject: string;
    topic?: string;
    classGrade?: string;
    board?: string;
    chapterName?: string;
  }) {
    return this.request<ApiResponse>('/lectures/suggest', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async approveLectureSuggestion(data: {
    title: string;
    url: string;
    subject: string;
    classGrade?: string;
    board?: string;
    chapterNumber?: number;
    chapterName?: string;
    topic?: string;
    thumbnailUrl?: string;
  }) {
    return this.request<ApiResponse>('/lectures/approve-suggestion', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async shareLecture(lectureId: string, classroomId: string) {
    return this.request<ApiResponse>(`/lectures/${lectureId}/share`, {
      method: 'POST',
      body: JSON.stringify({ classroomId }),
    });
  }

  async unshareLecture(lectureId: string, classroomId: string) {
    return this.request<ApiResponse>(`/lectures/${lectureId}/share/${classroomId}`, {
      method: 'DELETE',
    });
  }

  async getClassroomLectures(classroomId: string) {
    return this.request<ApiResponse>(`/lectures/classroom/${classroomId}`);
  }

  async getMySharedLectures() {
    return this.request<ApiResponse>('/lectures/for-me');
  }
}

export const api = new ApiClient();
