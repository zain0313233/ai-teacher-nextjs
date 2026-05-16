'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { TrendingUp, BarChart3, PieChart, Target, BookOpen, Calendar, Award, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

interface PatternCluster {
  id: string;
  concept: string;
  method: string;
  structure: string;
  difficulty: string;
  subject: string;
  class: string;
  chapter: number | null;
  totalFrequency: number;
  priorityScore: number;
  consistencyBonus: number;
  trend: string;
  yearsAppeared: number[];
  sampleQuestions: string[];
}

export default function PaperPatternAnalysis() {
  const [patterns, setPatterns] = useState<PatternCluster[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubject, setSelectedSubject] = useState('Mathematics');
  const [selectedClass, setSelectedClass] = useState('10');
  const [selectedChapter, setSelectedChapter] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<'priority' | 'frequency' | 'trend'>('priority');

  useEffect(() => {
    loadPatterns();
  }, [selectedSubject, selectedClass, selectedChapter]);

  const loadPatterns = async () => {
    try {
      setLoading(true);
      const response = await api.getPaperPatterns(selectedSubject, selectedClass, selectedChapter);
      setPatterns(response.patterns || []);
    } catch (error: any) {
      console.error('Error loading patterns:', error);
      toast.error('Failed to load paper patterns');
    } finally {
      setLoading(false);
    }
  };

  const getTrendIcon = (trend: string) => {
    if (trend === 'RISING') return '📈';
    if (trend === 'DECLINING') return '📉';
    return '➡️';
  };

  const getTrendColor = (trend: string) => {
    if (trend === 'RISING') return 'text-green-600 bg-green-50';
    if (trend === 'DECLINING') return 'text-red-600 bg-red-50';
    return 'text-gray-600 bg-gray-50';
  };

  const getDifficultyColor = (difficulty: string) => {
    if (difficulty === 'Easy') return 'bg-green-100 text-green-700';
    if (difficulty === 'Medium') return 'bg-yellow-100 text-yellow-700';
    return 'bg-red-100 text-red-700';
  };

  const sortedPatterns = [...patterns].sort((a, b) => {
    if (sortBy === 'priority') return b.priorityScore - a.priorityScore;
    if (sortBy === 'frequency') return b.totalFrequency - a.totalFrequency;
    // trend: RISING > STABLE > DECLINING
    const trendOrder = { RISING: 3, STABLE: 2, DECLINING: 1 };
    return (trendOrder[b.trend as keyof typeof trendOrder] || 0) - (trendOrder[a.trend as keyof typeof trendOrder] || 0);
  });

  const topPatterns = sortedPatterns.slice(0, 10);

  // Calculate statistics
  const stats = {
    totalPatterns: patterns.length,
    risingTrends: patterns.filter(p => p.trend === 'RISING').length,
    highPriority: patterns.filter(p => p.priorityScore > 80).length,
    avgFrequency: patterns.length > 0 
      ? (patterns.reduce((sum, p) => sum + p.totalFrequency, 0) / patterns.length).toFixed(1)
      : '0',
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Paper Pattern Analysis</h1>
        <p className="text-gray-600">
          Analyze past paper trends and identify high-priority topics for exam preparation
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="Mathematics">Mathematics</option>
              <option value="Physics">Physics</option>
              <option value="Chemistry">Chemistry</option>
              <option value="Biology">Biology</option>
              <option value="English">English</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Class</label>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="9">9th Class</option>
              <option value="10">10th Class</option>
              <option value="11">11th Class</option>
              <option value="12">12th Class</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Chapter (Optional)</label>
            <select
              value={selectedChapter || ''}
              onChange={(e) => setSelectedChapter(e.target.value ? parseInt(e.target.value) : null)}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="">All Chapters</option>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(ch => (
                <option key={ch} value={ch}>Chapter {ch}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="priority">Priority Score</option>
              <option value="frequency">Frequency</option>
              <option value="trend">Trend</option>
            </select>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Patterns</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalPatterns}</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-lg">
              <BarChart3 className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Rising Trends</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.risingTrends}</p>
            </div>
            <div className="bg-green-100 p-3 rounded-lg">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">High Priority</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.highPriority}</p>
            </div>
            <div className="bg-orange-100 p-3 rounded-lg">
              <Target className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Avg Frequency</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.avgFrequency}</p>
            </div>
            <div className="bg-purple-100 p-3 rounded-lg">
              <PieChart className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Pattern List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            Top {topPatterns.length} Question Patterns
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            Based on past paper analysis and frequency trends
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : topPatterns.length === 0 ? (
          <div className="text-center py-12">
            <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No patterns found</p>
            <p className="text-sm text-gray-500 mt-2">
              Upload past papers to start analyzing patterns
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {topPatterns.map((pattern, index) => (
              <div key={pattern.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-start gap-4">
                  {/* Rank Badge */}
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 font-bold ${
                    index === 0 ? 'bg-yellow-100 text-yellow-700' :
                    index === 1 ? 'bg-gray-100 text-gray-700' :
                    index === 2 ? 'bg-orange-100 text-orange-700' :
                    'bg-blue-50 text-blue-600'
                  }`}>
                    {index + 1}
                  </div>

                  <div className="flex-1">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-1">
                          {pattern.concept}
                        </h3>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm text-gray-600">
                            Method: <span className="font-medium">{pattern.method}</span>
                          </span>
                          <span className="text-gray-300">•</span>
                          <span className="text-sm text-gray-600">
                            Structure: <span className="font-medium">{pattern.structure}</span>
                          </span>
                          {pattern.chapter && (
                            <>
                              <span className="text-gray-300">•</span>
                              <span className="text-sm text-gray-600">
                                Chapter {pattern.chapter}
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Priority Score */}
                      <div className="text-right">
                        <div className="text-2xl font-bold text-blue-600">
                          {pattern.priorityScore.toFixed(0)}
                        </div>
                        <div className="text-xs text-gray-500">Priority</div>
                      </div>
                    </div>

                    {/* Badges */}
                    <div className="flex items-center gap-2 flex-wrap mb-3">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${getDifficultyColor(pattern.difficulty)}`}>
                        {pattern.difficulty}
                      </span>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${getTrendColor(pattern.trend)}`}>
                        {getTrendIcon(pattern.trend)} {pattern.trend}
                      </span>
                      <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium">
                        Appeared {pattern.totalFrequency}x
                      </span>
                      <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                        Years: {pattern.yearsAppeared.join(', ')}
                      </span>
                    </div>

                    {/* Sample Questions */}
                    {pattern.sampleQuestions.length > 0 && (
                      <div className="bg-gray-50 rounded-lg p-4 mt-3">
                        <p className="text-sm font-medium text-gray-700 mb-2">Sample Questions:</p>
                        <ul className="space-y-2">
                          {pattern.sampleQuestions.slice(0, 2).map((q, i) => (
                            <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                              <span className="text-blue-600 font-medium">{i + 1}.</span>
                              <span>{q}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Insights */}
                    <div className="mt-3 flex items-center gap-4 text-sm">
                      {pattern.consistencyBonus > 0 && (
                        <div className="flex items-center gap-1 text-green-600">
                          <Award className="w-4 h-4" />
                          <span>Consistent pattern (+{pattern.consistencyBonus.toFixed(1)})</span>
                        </div>
                      )}
                      {pattern.trend === 'RISING' && (
                        <div className="flex items-center gap-1 text-orange-600">
                          <TrendingUp className="w-4 h-4" />
                          <span>Increasing frequency - Focus on this!</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Insights Panel */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 border border-blue-200">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <BookOpen className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">How to Use This Analysis</h3>
            <ul className="space-y-2 text-sm text-gray-700">
              <li className="flex items-start gap-2">
                <span className="text-blue-600 font-bold">1.</span>
                <span><strong>Focus on High Priority:</strong> Patterns with priority score &gt; 80 are most likely to appear</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 font-bold">2.</span>
                <span><strong>Watch Rising Trends:</strong> Questions marked as "RISING" are appearing more frequently in recent years</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 font-bold">3.</span>
                <span><strong>Practice Sample Questions:</strong> Use the sample questions to understand the pattern structure</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 font-bold">4.</span>
                <span><strong>Generate Practice Exams:</strong> Use these patterns to create targeted practice papers</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
