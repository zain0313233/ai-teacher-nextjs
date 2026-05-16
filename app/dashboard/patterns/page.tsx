'use client';

import Link from 'next/link';
import { Plus, Edit, Trash2, Clock, FileText, PlayCircle, Loader2, Eye } from 'lucide-react';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import PatternPreviewModal from './create/PatternPreviewModal';
import AIPatternAssistant from './create/AIPatternAssistant';

interface Pattern {
  id: string;
  name: string;
  subject: string;
  totalMarks: number;
  duration: number;
  sections: any[];
  lastUsed: string | null;
  createdAt: string;
}

interface PatternStats {
  totalPatterns: number;
  mostUsed: string;
  avgMarks: number;
  avgDuration: string;
}

export default function PaperPatterns() {
  const [patterns, setPatterns] = useState<Pattern[]>([]);
  const [stats, setStats] = useState<PatternStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [previewPattern, setPreviewPattern] = useState<Pattern | null>(null);

  useEffect(() => {
    loadPatterns();
    loadStats();
  }, []);

  const loadPatterns = async () => {
    try {
      setLoading(true);
      const response = await api.getPatterns();
      const patternsData = Array.isArray(response) ? response : (response.patterns || []);
      setPatterns(patternsData);
    } catch (error: any) {
      toast.error(error.message || 'Failed to load patterns');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const response = await api.getPatternStats();
      setStats(response.stats || response);
    } catch (error: any) {
      console.error('Failed to load stats:', error);
    }
  };

  const handleAIPatternCreated = (pattern: any) => {
    // Reload patterns list to show the newly created pattern
    toast.success(`Pattern "${pattern.name}" created successfully!`);
    loadPatterns();
    loadStats();
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) {
      return;
    }

    try {
      await api.deletePattern(id);
      toast.success('Pattern deleted successfully');
      loadPatterns();
      loadStats();
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete pattern');
    }
  };

  const formatDuration = (minutes: number): string => {
    if (minutes < 60) return `${minutes} Minutes`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}.${mins} Hours` : `${hours} Hours`;
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Paper Patterns</h1>
          <p className="text-gray-600">Create and manage custom exam paper templates</p>
        </div>
        <Link
          href="/dashboard/patterns/create"
          className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Create New Pattern
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <p className="text-gray-600 text-sm mb-1">Total Patterns</p>
          <p className="text-3xl font-bold text-gray-900">{stats?.totalPatterns || 0}</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <p className="text-gray-600 text-sm mb-1">Most Used</p>
          <p className="text-lg font-semibold text-blue-600">{stats?.mostUsed || 'N/A'}</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <p className="text-gray-600 text-sm mb-1">Avg. Marks</p>
          <p className="text-3xl font-bold text-gray-900">{stats?.avgMarks || 0}</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <p className="text-gray-600 text-sm mb-1">Avg. Duration</p>
          <p className="text-3xl font-bold text-gray-900">{stats?.avgDuration || '0h'}</p>
        </div>
      </div>

      {/* Patterns Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        </div>
      ) : patterns.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center shadow-sm border border-gray-200">
          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-2">No patterns found</p>
          <p className="text-sm text-gray-500 mb-6">Create your first pattern to get started</p>
          <Link
            href="/dashboard/patterns/create"
            className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            Create Pattern
          </Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {patterns.map((pattern) => (
            <div key={pattern.id} className="bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setPreviewPattern(pattern)}
                      className="p-2 text-gray-600 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                      title="Preview"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <Link
                      href={`/dashboard/patterns/edit/${pattern.id}`}
                      className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                    </Link>
                    <button 
                      onClick={() => handleDelete(pattern.id, pattern.name)}
                      className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <h3 className="font-semibold text-gray-900 mb-3">{pattern.name}</h3>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Total Marks</span>
                    <span className="font-semibold text-gray-900">{pattern.totalMarks}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Duration</span>
                    <span className="font-semibold text-gray-900">{formatDuration(pattern.duration)}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Sections</span>
                    <span className="font-semibold text-gray-900">{Array.isArray(pattern.sections) ? pattern.sections.length : 0}</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-200">
                  <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
                    <Clock className="w-3 h-3" />
                    <span>Last used: {pattern.lastUsed ? formatDate(pattern.lastUsed) : 'Never'}</span>
                  </div>
                  <Link
                    href={`/dashboard/generate?pattern=${pattern.id}`}
                    className="flex items-center justify-center gap-2 w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <PlayCircle className="w-4 h-4" />
                    Use Pattern
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Preview Modal */}
      {previewPattern && (
        <PatternPreviewModal
          isOpen={true}
          onClose={() => setPreviewPattern(null)}
          patternName={previewPattern.name}
          subject={previewPattern.subject}
          totalMarks={previewPattern.totalMarks}
          duration={formatDuration(previewPattern.duration)}
          sections={Array.isArray(previewPattern.sections) ? previewPattern.sections : []}
          instructions=""
        />
      )}

      {/* AI Pattern Assistant */}
      <AIPatternAssistant onPatternCreated={handleAIPatternCreated} />
    </div>
  );
}
