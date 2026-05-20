'use client';

import { useState } from 'react';
import { 
  Globe, 
  Play, 
  Pause, 
  CheckCircle, 
  AlertCircle,
  Download,
  RefreshCw,
  Database,
  TrendingUp,
  BookOpen,
  Microscope
} from 'lucide-react';

interface ScrapingJob {
  id: string;
  subject: string;
  tier: string;
  source: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  progress: number;
  itemsScraped: number;
  startedAt?: string;
  completedAt?: string;
}

export default function AdminScraping() {
  const [activeTab, setActiveTab] = useState<'scrape' | 'history' | 'stats'>('scrape');
  const [selectedSubject, setSelectedSubject] = useState('physics');
  const [selectedTier, setSelectedTier] = useState<'conceptual' | 'research' | 'all'>('conceptual');
  const [jobs, setJobs] = useState<ScrapingJob[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const subjects = [
    { value: 'physics', label: 'Physics', icon: '⚛️' },
    { value: 'chemistry', label: 'Chemistry', icon: '🧪' },
    { value: 'mathematics', label: 'Mathematics', icon: '📐' },
    { value: 'biology', label: 'Biology', icon: '🧬' },
  ];

  const sources = {
    conceptual: [
      { name: 'Wikipedia', domain: 'wikipedia.org', trust: 0.85, status: 'active' },
      { name: 'Khan Academy', domain: 'khanacademy.org', trust: 0.95, status: 'active' },
      { name: 'MIT OpenCourseWare', domain: 'mit.edu', trust: 0.95, status: 'planned' },
      { name: 'Britannica', domain: 'britannica.com', trust: 0.90, status: 'planned' },
    ],
    research: [
      { name: 'NASA', domain: 'nasa.gov', trust: 1.0, status: 'active' },
      { name: 'CERN', domain: 'cern.ch', trust: 1.0, status: 'planned' },
      { name: 'NIH', domain: 'nih.gov', trust: 1.0, status: 'planned' },
      { name: 'Nature Education', domain: 'nature.com', trust: 0.95, status: 'planned' },
    ],
  };

  const stats = {
    totalScraped: 1247,
    conceptual: 856,
    research: 391,
    avgTrustScore: 0.89,
    lastUpdate: '2 hours ago',
  };

  const handleStartScraping = async () => {
    setIsRunning(true);
    
    try {
      // Get auth token
      const token = localStorage.getItem('accessToken');
      
      if (!token) {
        alert('Please login first');
        setIsRunning(false);
        return;
      }
      
      // Call backend API to start scraping
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
      const response = await fetch(`${API_URL}/admin/scraping/start`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          subject: selectedSubject,
          tier: selectedTier,
        }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to start scraping');
      }
      
      console.log('Scraping started:', data);
      
      // Create new job with real job ID from backend
      const newJob: ScrapingJob = {
        id: data.jobId || Date.now().toString(),
        subject: selectedSubject,
        tier: selectedTier,
        source: selectedTier === 'conceptual' ? 'Wikipedia + Khan Academy' : 'NASA',
        status: 'running',
        progress: 0,
        itemsScraped: 0,
        startedAt: new Date().toISOString(),
      };
      
      setJobs([newJob, ...jobs]);
      
      alert(`✅ Scraping started!\n\nJob ID: ${data.jobId}\n\nCheck the backend console for progress.\n\nEstimated time: ${data.estimatedTime}`);
      
      // Simulate progress (since we don't have real-time updates yet)
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 10;
        if (progress >= 100) {
          progress = 100;
          clearInterval(interval);
          
          // Update job status
          setJobs(prev => prev.map(job => 
            job.id === newJob.id 
              ? { ...job, status: 'completed', progress: 100, itemsScraped: Math.floor(Math.random() * 50) + 20, completedAt: new Date().toISOString() }
              : job
          ));
          setIsRunning(false);
        } else {
          setJobs(prev => prev.map(job => 
            job.id === newJob.id 
              ? { ...job, progress: Math.floor(progress), itemsScraped: Math.floor(progress / 5) }
              : job
          ));
        }
      }, 3000); // Slower progress since real scraping takes 5-10 minutes
      
    } catch (error) {
      console.error('Scraping error:', error);
      alert(`❌ Failed to start scraping: ${error instanceof Error ? error.message : 'Unknown error'}`);
      setIsRunning(false);
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Content Scraping</h1>
        <p className="text-gray-600">Scrape educational content from trusted sources</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <Database className="w-8 h-8 text-blue-600" />
            <span className="text-2xl font-bold text-gray-900">{stats.totalScraped}</span>
          </div>
          <p className="text-sm text-gray-600">Total Content</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <BookOpen className="w-8 h-8 text-green-600" />
            <span className="text-2xl font-bold text-gray-900">{stats.conceptual}</span>
          </div>
          <p className="text-sm text-gray-600">Conceptual</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <Microscope className="w-8 h-8 text-purple-600" />
            <span className="text-2xl font-bold text-gray-900">{stats.research}</span>
          </div>
          <p className="text-sm text-gray-600">Research</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <TrendingUp className="w-8 h-8 text-orange-600" />
            <span className="text-2xl font-bold text-gray-900">{stats.avgTrustScore}</span>
          </div>
          <p className="text-sm text-gray-600">Avg Trust Score</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="border-b border-gray-200">
          <div className="flex">
            <button
              onClick={() => setActiveTab('scrape')}
              className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors ${
                activeTab === 'scrape'
                  ? 'text-purple-600 border-b-2 border-purple-600 bg-purple-50'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <Play className="w-5 h-5" />
              Start Scraping
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors ${
                activeTab === 'history'
                  ? 'text-purple-600 border-b-2 border-purple-600 bg-purple-50'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <RefreshCw className="w-5 h-5" />
              Scraping History
            </button>
            <button
              onClick={() => setActiveTab('stats')}
              className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors ${
                activeTab === 'stats'
                  ? 'text-purple-600 border-b-2 border-purple-600 bg-purple-50'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <Globe className="w-5 h-5" />
              Sources
            </button>
          </div>
        </div>

        <div className="p-6">
          {/* Start Scraping Tab */}
          {activeTab === 'scrape' && (
            <div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                {/* Subject Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Select Subject
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {subjects.map((subject) => (
                      <button
                        key={subject.value}
                        onClick={() => setSelectedSubject(subject.value)}
                        className={`p-4 border-2 rounded-lg transition-all ${
                          selectedSubject === subject.value
                            ? 'border-purple-600 bg-purple-50'
                            : 'border-gray-300 hover:border-gray-400'
                        }`}
                      >
                        <div className="text-3xl mb-2">{subject.icon}</div>
                        <div className="font-medium">{subject.label}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tier Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Content Tier
                  </label>
                  <div className="space-y-3">
                    <button
                      onClick={() => setSelectedTier('conceptual')}
                      className={`w-full p-4 border-2 rounded-lg text-left transition-all ${
                        selectedTier === 'conceptual'
                          ? 'border-green-600 bg-green-50'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <BookOpen className="w-6 h-6 text-green-600" />
                        <div>
                          <div className="font-medium">Conceptual Knowledge</div>
                          <div className="text-sm text-gray-600">Wikipedia, Khan Academy</div>
                        </div>
                      </div>
                    </button>

                    <button
                      onClick={() => setSelectedTier('research')}
                      className={`w-full p-4 border-2 rounded-lg text-left transition-all ${
                        selectedTier === 'research'
                          ? 'border-purple-600 bg-purple-50'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Microscope className="w-6 h-6 text-purple-600" />
                        <div>
                          <div className="font-medium">Research Content</div>
                          <div className="text-sm text-gray-600">NASA, CERN, NIH</div>
                        </div>
                      </div>
                    </button>

                    <button
                      onClick={() => setSelectedTier('all')}
                      className={`w-full p-4 border-2 rounded-lg text-left transition-all ${
                        selectedTier === 'all'
                          ? 'border-blue-600 bg-blue-50'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Database className="w-6 h-6 text-blue-600" />
                        <div>
                          <div className="font-medium">All Tiers</div>
                          <div className="text-sm text-gray-600">Comprehensive scraping</div>
                        </div>
                      </div>
                    </button>
                  </div>
                </div>
              </div>

              <button
                onClick={handleStartScraping}
                disabled={isRunning}
                className="w-full bg-purple-600 text-white py-4 rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-lg font-medium"
              >
                {isRunning ? (
                  <>
                    <RefreshCw className="w-6 h-6 animate-spin" />
                    Scraping in Progress...
                  </>
                ) : (
                  <>
                    <Play className="w-6 h-6" />
                    Start Scraping
                  </>
                )}
              </button>

              {/* Info Box */}
              <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-medium text-blue-900 mb-2">What will be scraped?</h3>
                <ul className="space-y-1 text-sm text-blue-800">
                  <li>• Subject: <strong>{subjects.find(s => s.value === selectedSubject)?.label}</strong></li>
                  <li>• Tier: <strong>{selectedTier === 'conceptual' ? 'Conceptual Knowledge' : selectedTier === 'research' ? 'Research Content' : 'All Tiers'}</strong></li>
                  <li>• Sources: <strong>{selectedTier === 'conceptual' ? 'Wikipedia, Khan Academy' : selectedTier === 'research' ? 'NASA' : 'All Active Sources'}</strong></li>
                  <li>• Estimated time: <strong>5-10 minutes</strong></li>
                </ul>
              </div>
            </div>
          )}

          {/* History Tab */}
          {activeTab === 'history' && (
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Scraping Jobs</h2>
              
              {jobs.length === 0 ? (
                <div className="text-center py-12">
                  <RefreshCw className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">No scraping jobs yet</p>
                  <p className="text-sm text-gray-400">Start a scraping job to see history</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {jobs.map((job) => (
                    <div key={job.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            job.status === 'completed' ? 'bg-green-100' :
                            job.status === 'running' ? 'bg-blue-100' :
                            job.status === 'failed' ? 'bg-red-100' : 'bg-gray-100'
                          }`}>
                            {job.status === 'completed' ? <CheckCircle className="w-6 h-6 text-green-600" /> :
                             job.status === 'running' ? <RefreshCw className="w-6 h-6 text-blue-600 animate-spin" /> :
                             job.status === 'failed' ? <AlertCircle className="w-6 h-6 text-red-600" /> :
                             <Pause className="w-6 h-6 text-gray-600" />}
                          </div>
                          <div>
                            <h3 className="font-medium text-gray-900">{job.subject.charAt(0).toUpperCase() + job.subject.slice(1)} - {job.tier}</h3>
                            <p className="text-sm text-gray-500">{job.source}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className={`text-sm font-medium ${
                            job.status === 'completed' ? 'text-green-600' :
                            job.status === 'running' ? 'text-blue-600' :
                            job.status === 'failed' ? 'text-red-600' : 'text-gray-600'
                          }`}>
                            {job.status.toUpperCase()}
                          </div>
                          <div className="text-sm text-gray-500">{job.itemsScraped} items</div>
                        </div>
                      </div>
                      
                      {job.status === 'running' && (
                        <div className="mb-2">
                          <div className="flex items-center justify-between text-sm text-gray-600 mb-1">
                            <span>Progress</span>
                            <span>{job.progress}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${job.progress}%` }}
                            ></div>
                          </div>
                        </div>
                      )}
                      
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>Started: {job.startedAt ? new Date(job.startedAt).toLocaleString() : 'N/A'}</span>
                        {job.completedAt && <span>Completed: {new Date(job.completedAt).toLocaleString()}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Sources Tab */}
          {activeTab === 'stats' && (
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Content Sources</h2>
              
              {/* Conceptual Sources */}
              <div className="mb-8">
                <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-green-600" />
                  Conceptual Knowledge Sources
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {sources.conceptual.map((source) => (
                    <div key={source.domain} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium text-gray-900">{source.name}</h4>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          source.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                        }`}>
                          {source.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 mb-2">{source.domain}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Trust Score</span>
                        <span className="text-sm font-medium text-gray-900">{source.trust.toFixed(2)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Research Sources */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2">
                  <Microscope className="w-5 h-5 text-purple-600" />
                  Research Content Sources
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {sources.research.map((source) => (
                    <div key={source.domain} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium text-gray-900">{source.name}</h4>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          source.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                        }`}>
                          {source.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 mb-2">{source.domain}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Trust Score</span>
                        <span className="text-sm font-medium text-gray-900">{source.trust.toFixed(2)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
