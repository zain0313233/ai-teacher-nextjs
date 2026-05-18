'use client';

import Link from 'next/link';
import { Plus, Edit, Trash2, Clock, FileText, PlayCircle, Loader2, Eye, LayoutGrid, Star, Timer, Hash, ChevronRight } from 'lucide-react';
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
    if (minutes < 60) return `${minutes} Min`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getSubjectColor = (subject: string) => {
    const colors: Record<string, { bg: string; text: string; dot: string }> = {
      Mathematics: { bg: 'bg-blue-50', text: 'text-blue-700', dot: 'bg-blue-500' },
      Physics: { bg: 'bg-violet-50', text: 'text-violet-700', dot: 'bg-violet-500' },
      Chemistry: { bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500' },
      Biology: { bg: 'bg-rose-50', text: 'text-rose-700', dot: 'bg-rose-500' },
      English: { bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-500' },
    };
    return colors[subject] || { bg: 'bg-gray-50', text: 'text-gray-700', dot: 'bg-gray-500' };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
            <LayoutGrid className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Paper Patterns</h1>
            <p className="text-sm text-gray-500">Create and manage exam paper templates</p>
          </div>
        </div>
        <Link
          href="/dashboard/patterns/create"
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Create Pattern
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Patterns', value: stats?.totalPatterns || 0, icon: LayoutGrid, iconBg: 'bg-blue-500', type: 'number' },
          { label: 'Most Used', value: stats?.mostUsed || 'N/A', icon: Star, iconBg: 'bg-amber-500', type: 'text' },
          { label: 'Avg. Marks', value: stats?.avgMarks || 0, icon: Hash, iconBg: 'bg-emerald-500', type: 'number' },
          { label: 'Avg. Duration', value: stats?.avgDuration || '0h', icon: Timer, iconBg: 'bg-purple-500', type: 'text' },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-start justify-between mb-3">
                <div className={`${stat.iconBg} w-10 h-10 rounded-xl flex items-center justify-center`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
              </div>
              <p className={`font-bold text-gray-900 ${stat.type === 'number' ? 'text-2xl' : 'text-lg'}`}>
                {stat.value}
              </p>
              <p className="text-sm text-gray-500 mt-0.5">{stat.label}</p>
            </div>
          );
        })}
      </div>

      {/* Patterns Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="text-center">
            <Loader2 className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-3" />
            <p className="text-sm text-gray-500">Loading patterns...</p>
          </div>
        </div>
      ) : patterns.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
          <div className="text-center py-16 px-6">
            <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <FileText className="w-6 h-6 text-gray-400" />
            </div>
            <p className="font-medium text-gray-700">No patterns yet</p>
            <p className="text-sm text-gray-500 mt-1 mb-5">Create your first exam paper template</p>
            <Link
              href="/dashboard/patterns/create"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
            >
              <Plus className="w-4 h-4" />
              Create Pattern
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {patterns.map((pattern) => {
            const subjectColor = getSubjectColor(pattern.subject);
            const sectionCount = Array.isArray(pattern.sections) ? pattern.sections.length : 0;
            return (
              <div key={pattern.id} className="group bg-white rounded-xl border border-gray-200 hover:border-gray-300 hover:shadow-md transition-all overflow-hidden">
                {/* Top accent bar */}
                <div className={`h-1 ${subjectColor.dot}`} />

                <div className="p-5">
                  {/* Header Row */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-semibold text-gray-900 leading-snug mb-1.5 line-clamp-2">{pattern.name}</h3>
                      <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2 py-0.5 rounded-full ${subjectColor.bg} ${subjectColor.text}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${subjectColor.dot}`} />
                        {pattern.subject || 'General'}
                      </span>
                    </div>
                    <div className="flex items-center gap-0.5 ml-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => setPreviewPattern(pattern)}
                        className="p-1.5 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-md transition-colors"
                        title="Preview"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <Link
                        href={`/dashboard/patterns/edit/${pattern.id}`}
                        className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                        title="Edit"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </Link>
                      <button
                        onClick={() => handleDelete(pattern.id, pattern.name)}
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Stats Row */}
                  <div className="flex items-center gap-3 mb-4">
                    <div className="flex items-center gap-1.5 bg-gray-50 px-2.5 py-1.5 rounded-lg">
                      <Hash className="w-3 h-3 text-gray-400" />
                      <span className="text-xs font-semibold text-gray-700">{pattern.totalMarks}</span>
                      <span className="text-[10px] text-gray-400">marks</span>
                    </div>
                    <div className="flex items-center gap-1.5 bg-gray-50 px-2.5 py-1.5 rounded-lg">
                      <Timer className="w-3 h-3 text-gray-400" />
                      <span className="text-xs font-semibold text-gray-700">{formatDuration(pattern.duration)}</span>
                    </div>
                    <div className="flex items-center gap-1.5 bg-gray-50 px-2.5 py-1.5 rounded-lg">
                      <LayoutGrid className="w-3 h-3 text-gray-400" />
                      <span className="text-xs font-semibold text-gray-700">{sectionCount}</span>
                      <span className="text-[10px] text-gray-400">sec</span>
                    </div>
                  </div>

                  {/* Section Summary */}
                  {Array.isArray(pattern.sections) && pattern.sections.length > 0 && (
                    <div className="space-y-1 mb-3">
                      {pattern.sections.map((sec: any, i: number) => (
                        <div key={i} className="flex items-start gap-1.5 text-[11px]">
                          <span className="text-gray-500 font-medium shrink-0">{sec.questionType}:</span>
                          <span className="text-gray-400">
                            {sec.questionsToAttempt && sec.questionsToAttempt < sec.numberOfQuestions
                              ? `${sec.questionsToAttempt}/${sec.numberOfQuestions}`
                              : sec.numberOfQuestions} × {sec.marksPerQuestion}m
                            {sec.notes && <span className="italic ml-1">— {sec.notes}</span>}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Footer */}
                  <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    <div className="flex items-center gap-1.5 text-[11px] text-gray-400">
                      <Clock className="w-3 h-3" />
                      {pattern.lastUsed ? formatDate(pattern.lastUsed) : 'Never used'}
                    </div>
                    <Link
                      href={`/dashboard/generate?pattern=${pattern.id}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 transition-colors"
                    >
                      <PlayCircle className="w-3.5 h-3.5" />
                      Use Pattern
                      <ChevronRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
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
