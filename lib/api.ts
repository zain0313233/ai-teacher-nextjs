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
    options: RequestInit = {}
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

    if (!response.ok) {
      throw new Error(data.message || 'Something went wrong');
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

  async getPattern(id: string) {
    return this.request<ApiResponse>(`/patterns/${id}`);
  }

  async getPatternStats() {
    return this.request<ApiResponse>('/patterns/stats');
  }

  // Past Papers
  async getPastPapers() {
    return this.request<ApiResponse>('/past-papers');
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
}

export const api = new ApiClient();
