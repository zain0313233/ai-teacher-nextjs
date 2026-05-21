'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { TrendingUp, TrendingDown, BarChart3, Target, BookOpen, Award, AlertCircle, ArrowRight, Loader2, Filter, Minus, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';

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
  const [expandedPattern, setExpandedPattern] = useState<string | null>(null);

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
    if (trend === 'RISING') return <TrendingUp className="w-3.5 h-3.5" />;
    if (trend === 'DECLINING') return <TrendingDown className="w-3.5 h-3.5" />;
    return <Minus className="w-3.5 h-3.5" />;
  };

  const getTrendColor = (trend: string) => {
    if (trend === 'RISING') return 'text-emerald-700 bg-emerald-50 border-emerald-200';
    if (trend === 'DECLINING') return 'text-red-700 bg-red-50 border-red-200';
    return 'text-gray-700 bg-gray-50 border-gray-200';
  };

  const getDifficultyColor = (difficulty: string) => {
    if (difficulty === 'Easy') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (difficulty === 'Medium') return 'bg-amber-50 text-amber-700 border-amber-200';
    return 'bg-red-50 text-red-700 border-red-200';
  };

  const sortedPatterns = [...patterns].sort((a, b) => {
    if (sortBy === 'priority') return b.priorityScore - a.priorityScore;
    if (sortBy === 'frequency') return b.totalFrequency - a.totalFrequency;
    const trendOrder = { RISING: 3, STABLE: 2, DECLINING: 1 };
    return (trendOrder[b.trend as keyof typeof trendOrder] || 0) - (trendOrder[a.trend as keyof typeof trendOrder] || 0);
  });

  const topPatterns = sortedPatterns.slice(0, 10);

  const stats = {
    totalPatterns: patterns.length,
    risingTrends: patterns.filter(p => p.trend === 'RISING').length,
    highPriority: patterns.filter(p => p.priorityScore > 80).length,
    avgFrequency: patterns.length > 0
      ? (patterns.reduce((sum, p) => sum + p.totalFrequency, 0) / patterns.length).toFixed(1)
      : '0',
  };

  const selectClass = "w-full px-3 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Pattern Analysis</h1>
            <p className="text-sm text-gray-500">Analyze past paper trends and high-priority topics</p>
          </div>
        </div>
        <button
          onClick={loadPatterns}
          disabled={loading}
          className="flex items-center gap-2 bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium shadow-sm"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Filters Card */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-6 py-3 border-b border-gray-100 bg-gray-50/50 flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-500" />
          <span className="text-sm font-semibold text-gray-700 uppercase tracking-wider">Filters</span>
        </div>
        <div className="p-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Subject</label>
              <select value={selectedSubject} onChange={(e) => setSelectedSubject(e.target.value)} className={selectClass}>
                <option value="Mathematics">Mathematics</option>
                <option value="Physics">Physics</option>
                <option value="Chemistry">Chemistry</option>
                <option value="Biology">Biology</option>
                <option value="English">English</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Class</label>
              <select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)} className={selectClass}>
                <option value="9">9th Class</option>
                <option value="10">10th Class</option>
                <option value="11">11th Class</option>
                <option value="12">12th Class</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Chapter</label>
              <select value={selectedChapter || ''} onChange={(e) => setSelectedChapter(e.target.value ? parseInt(e.target.value) : null)} className={selectClass}>
                <option value="">All Chapters</option>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(ch => (
                  <option key={ch} value={ch}>Chapter {ch}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Sort By</label>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value as any)} className={selectClass}>
                <option value="priority">Priority Score</option>
                <option value="frequency">Frequency</option>
                <option value="trend">Trend</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Patterns', value: stats.totalPatterns, icon: BarChart3, iconBg: 'bg-blue-500', badge: patterns.length > 0 ? 'Analyzed' : null, badgeColor: 'text-blue-600 bg-blue-50' },
          { label: 'Rising Trends', value: stats.risingTrends, icon: TrendingUp, iconBg: 'bg-emerald-500', badge: stats.risingTrends > 0 ? 'Hot' : null, badgeColor: 'text-emerald-600 bg-emerald-50' },
          { label: 'High Priority', value: stats.highPriority, icon: Target, iconBg: 'bg-amber-500', badge: stats.highPriority > 0 ? 'Focus' : null, badgeColor: 'text-amber-600 bg-amber-50' },
          { label: 'Avg Frequency', value: stats.avgFrequency, icon: Award, iconBg: 'bg-purple-500', badge: null, badgeColor: '' },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-start justify-between mb-3">
                <div className={`${stat.iconBg} w-10 h-10 rounded-xl flex items-center justify-center`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                {stat.badge && (
                  <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${stat.badgeColor}`}>
                    {stat.badge}
                  </span>
                )}
              </div>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-sm text-gray-500 mt-0.5">{stat.label}</p>
            </div>
          );
        })}
      </div>

      {/* Pattern List */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-900">
            Question Patterns
            <span className="ml-2 text-xs font-medium bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
              {topPatterns.length}
            </span>
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">Based on past paper analysis and frequency trends</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="text-center">
              <Loader2 className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-3" />
              <p className="text-sm text-gray-500">Analyzing patterns...</p>
            </div>
          </div>
        ) : topPatterns.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-6 h-6 text-gray-400" />
            </div>
            <p className="font-medium text-gray-700">No patterns found</p>
            <p className="text-sm text-gray-500 mt-1 mb-4">Upload past papers to start analyzing patterns</p>
            <Link
              href="/teacher/past-papers"
              className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700"
            >
              Upload Past Papers <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {topPatterns.map((pattern, index) => (
              <div
                key={pattern.id}
                className="px-6 py-4 hover:bg-gray-50/50 transition-colors cursor-pointer"
                onClick={() => setExpandedPattern(expandedPattern === pattern.id ? null : pattern.id)}
              >
                <div className="flex items-center gap-4">
                  {/* Rank */}
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-sm font-bold ${
                    index === 0 ? 'bg-yellow-100 text-yellow-700' :
                    index === 1 ? 'bg-gray-200 text-gray-700' :
                    index === 2 ? 'bg-amber-100 text-amber-700' :
                    'bg-blue-50 text-blue-600'
                  }`}>
                    {index + 1}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">{pattern.concept}</p>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <span className="text-xs text-gray-500">{pattern.method}</span>
                      <span className="text-xs text-gray-300">|</span>
                      <span className="text-xs text-gray-500">{pattern.structure}</span>
                      {pattern.chapter && (
                        <>
                          <span className="text-xs text-gray-300">|</span>
                          <span className="text-xs text-gray-500">Ch. {pattern.chapter}</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Badges */}
                  <div className="hidden sm:flex items-center gap-2 flex-shrink-0">
                    <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full border ${getDifficultyColor(pattern.difficulty)}`}>
                      {pattern.difficulty}
                    </span>
                    <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full border ${getTrendColor(pattern.trend)}`}>
                      {getTrendIcon(pattern.trend)} {pattern.trend}
                    </span>
                    <span className="text-xs font-medium text-purple-700 bg-purple-50 border border-purple-200 px-2 py-1 rounded-full">
                      {pattern.totalFrequency}x
                    </span>
                  </div>

                  {/* Priority Score */}
                  <div className="text-right flex-shrink-0">
                    <p className="text-lg font-bold text-blue-600">{pattern.priorityScore.toFixed(0)}</p>
                    <p className="text-[10px] text-gray-400 uppercase">Priority</p>
                  </div>
                </div>

                {/* Expanded Details */}
                {expandedPattern === pattern.id && (
                  <div className="mt-4 ml-12 space-y-3">
                    {/* Mobile badges */}
                    <div className="flex sm:hidden items-center gap-2 flex-wrap">
                      <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full border ${getDifficultyColor(pattern.difficulty)}`}>
                        {pattern.difficulty}
                      </span>
                      <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full border ${getTrendColor(pattern.trend)}`}>
                        {getTrendIcon(pattern.trend)} {pattern.trend}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-gray-500">
                      <span>Years: {pattern.yearsAppeared.join(', ')}</span>
                      {pattern.consistencyBonus > 0 && (
                        <span className="flex items-center gap-1 text-emerald-600">
                          <Award className="w-3 h-3" /> Consistent (+{pattern.consistencyBonus.toFixed(1)})
                        </span>
                      )}
                      {pattern.trend === 'RISING' && (
                        <span className="flex items-center gap-1 text-amber-600">
                          <TrendingUp className="w-3 h-3" /> Increasing frequency
                        </span>
                      )}
                    </div>

                    {pattern.sampleQuestions.length > 0 && (
                      <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                        <p className="text-xs font-semibold text-gray-700 mb-2">Sample Questions</p>
                        <ul className="space-y-1.5">
                          {pattern.sampleQuestions.slice(0, 2).map((q, i) => (
                            <li key={i} className="text-xs text-gray-600 flex items-start gap-2">
                              <span className="text-blue-600 font-semibold">{i + 1}.</span>
                              <span>{q}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* How to Use */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl p-6 text-white">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold mb-3">How to Use This Analysis</h3>
            <div className="grid sm:grid-cols-2 gap-2">
              {[
                { n: '1', text: 'Focus on patterns with priority score > 80' },
                { n: '2', text: 'Watch "RISING" trends for recent frequency' },
                { n: '3', text: 'Practice sample questions for each pattern' },
                { n: '4', text: 'Generate targeted practice exams from patterns' },
              ].map((item) => (
                <div key={item.n} className="flex items-start gap-2 text-sm text-blue-100">
                  <span className="w-5 h-5 bg-white/20 rounded flex items-center justify-center text-xs font-bold flex-shrink-0">{item.n}</span>
                  <span>{item.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
