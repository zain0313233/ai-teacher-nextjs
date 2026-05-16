'use client';

import { useState, useEffect } from 'react';
import { 
  Settings, 
  BookOpen, 
  GraduationCap, 
  Building2, 
  Save, 
  Plus, 
  Trash2,
  Edit2,
  CheckCircle,
  X
} from 'lucide-react';

interface Board {
  id: string;
  name: string;
  code: string;
  active: boolean;
}

interface Subject {
  id: string;
  name: string;
  code: string;
  active: boolean;
}

interface SystemConfig {
  maxUploadSize: number;
  allowedFileTypes: string[];
  enableOCR: boolean;
  enableVisionModel: boolean;
  defaultLanguage: string;
}

export default function AdminSettings() {
  const [activeTab, setActiveTab] = useState<'boards' | 'subjects' | 'system'>('boards');
  const [boards, setBoards] = useState<Board[]>([
    { id: '1', name: 'Punjab Board', code: 'punjab_board', active: true },
    { id: '2', name: 'Federal Board', code: 'federal_board', active: true },
    { id: '3', name: 'Sindh Board', code: 'sindh_board', active: true },
    { id: '4', name: 'KPK Board', code: 'kpk_board', active: true },
    { id: '5', name: 'Balochistan Board', code: 'balochistan_board', active: true },
  ]);

  const [subjects, setSubjects] = useState<Subject[]>([
    { id: '1', name: 'Mathematics', code: 'mathematics', active: true },
    { id: '2', name: 'Physics', code: 'physics', active: true },
    { id: '3', name: 'Chemistry', code: 'chemistry', active: true },
    { id: '4', name: 'Biology', code: 'biology', active: true },
    { id: '5', name: 'English', code: 'english', active: true },
    { id: '6', name: 'Urdu', code: 'urdu', active: true },
    { id: '7', name: 'Computer Science', code: 'computer_science', active: true },
    { id: '8', name: 'Islamiat', code: 'islamiat', active: true },
    { id: '9', name: 'Pakistan Studies', code: 'pakistan_studies', active: true },
  ]);

  const [systemConfig, setSystemConfig] = useState<SystemConfig>({
    maxUploadSize: 50,
    allowedFileTypes: ['pdf', 'jpg', 'jpeg', 'png'],
    enableOCR: true,
    enableVisionModel: true,
    defaultLanguage: 'english',
  });

  const [showAddBoard, setShowAddBoard] = useState(false);
  const [showAddSubject, setShowAddSubject] = useState(false);
  const [newBoard, setNewBoard] = useState({ name: '', code: '' });
  const [newSubject, setNewSubject] = useState({ name: '', code: '' });
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleAddBoard = () => {
    if (newBoard.name && newBoard.code) {
      setBoards([
        ...boards,
        {
          id: Date.now().toString(),
          name: newBoard.name,
          code: newBoard.code,
          active: true,
        },
      ]);
      setNewBoard({ name: '', code: '' });
      setShowAddBoard(false);
    }
  };

  const handleAddSubject = () => {
    if (newSubject.name && newSubject.code) {
      setSubjects([
        ...subjects,
        {
          id: Date.now().toString(),
          name: newSubject.name,
          code: newSubject.code,
          active: true,
        },
      ]);
      setNewSubject({ name: '', code: '' });
      setShowAddSubject(false);
    }
  };

  const handleToggleBoard = (id: string) => {
    setBoards(boards.map(board => 
      board.id === id ? { ...board, active: !board.active } : board
    ));
  };

  const handleToggleSubject = (id: string) => {
    setSubjects(subjects.map(subject => 
      subject.id === id ? { ...subject, active: !subject.active } : subject
    ));
  };

  const handleDeleteBoard = (id: string) => {
    if (confirm('Are you sure you want to delete this board?')) {
      setBoards(boards.filter(board => board.id !== id));
    }
  };

  const handleDeleteSubject = (id: string) => {
    if (confirm('Are you sure you want to delete this subject?')) {
      setSubjects(subjects.filter(subject => subject.id !== id));
    }
  };

  const handleSaveSettings = async () => {
    setSaving(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setSaving(false);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">System Settings</h1>
        <p className="text-gray-600">Manage boards, subjects, and system configuration</p>
      </div>

      {saveSuccess && (
        <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-green-600" />
          <p className="text-green-800">Settings saved successfully!</p>
        </div>
      )}

      {/* Tabs */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="border-b border-gray-200">
          <div className="flex">
            <button
              onClick={() => setActiveTab('boards')}
              className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors ${
                activeTab === 'boards'
                  ? 'text-purple-600 border-b-2 border-purple-600 bg-purple-50'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <Building2 className="w-5 h-5" />
              Education Boards
            </button>
            <button
              onClick={() => setActiveTab('subjects')}
              className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors ${
                activeTab === 'subjects'
                  ? 'text-purple-600 border-b-2 border-purple-600 bg-purple-50'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <BookOpen className="w-5 h-5" />
              Subjects
            </button>
            <button
              onClick={() => setActiveTab('system')}
              className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors ${
                activeTab === 'system'
                  ? 'text-purple-600 border-b-2 border-purple-600 bg-purple-50'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <Settings className="w-5 h-5" />
              System Config
            </button>
          </div>
        </div>

        <div className="p-6">
          {/* Boards Tab */}
          {activeTab === 'boards' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Education Boards</h2>
                <button
                  onClick={() => setShowAddBoard(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Add Board
                </button>
              </div>

              {showAddBoard && (
                <div className="mb-6 p-4 bg-purple-50 border border-purple-200 rounded-lg">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-medium text-purple-900">Add New Board</h3>
                    <button
                      onClick={() => setShowAddBoard(false)}
                      className="text-purple-600 hover:text-purple-800"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <input
                      type="text"
                      placeholder="Board Name (e.g., Punjab Board)"
                      value={newBoard.name}
                      onChange={(e) => setNewBoard({ ...newBoard, name: e.target.value })}
                      className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                    />
                    <input
                      type="text"
                      placeholder="Board Code (e.g., punjab_board)"
                      value={newBoard.code}
                      onChange={(e) => setNewBoard({ ...newBoard, code: e.target.value })}
                      className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                    />
                  </div>
                  <button
                    onClick={handleAddBoard}
                    className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                  >
                    Add Board
                  </button>
                </div>
              )}

              <div className="space-y-3">
                {boards.map((board) => (
                  <div
                    key={board.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <Building2 className="w-5 h-5 text-purple-600" />
                      <div>
                        <p className="font-medium text-gray-900">{board.name}</p>
                        <p className="text-sm text-gray-500">{board.code}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleToggleBoard(board.id)}
                        className={`px-3 py-1 rounded-full text-sm font-medium ${
                          board.active
                            ? 'bg-green-100 text-green-700'
                            : 'bg-gray-200 text-gray-600'
                        }`}
                      >
                        {board.active ? 'Active' : 'Inactive'}
                      </button>
                      <button
                        onClick={() => handleDeleteBoard(board.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Subjects Tab */}
          {activeTab === 'subjects' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Subjects</h2>
                <button
                  onClick={() => setShowAddSubject(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Add Subject
                </button>
              </div>

              {showAddSubject && (
                <div className="mb-6 p-4 bg-purple-50 border border-purple-200 rounded-lg">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-medium text-purple-900">Add New Subject</h3>
                    <button
                      onClick={() => setShowAddSubject(false)}
                      className="text-purple-600 hover:text-purple-800"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <input
                      type="text"
                      placeholder="Subject Name (e.g., Mathematics)"
                      value={newSubject.name}
                      onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })}
                      className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                    />
                    <input
                      type="text"
                      placeholder="Subject Code (e.g., mathematics)"
                      value={newSubject.code}
                      onChange={(e) => setNewSubject({ ...newSubject, code: e.target.value })}
                      className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                    />
                  </div>
                  <button
                    onClick={handleAddSubject}
                    className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                  >
                    Add Subject
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {subjects.map((subject) => (
                  <div
                    key={subject.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <BookOpen className="w-5 h-5 text-purple-600" />
                      <div>
                        <p className="font-medium text-gray-900">{subject.name}</p>
                        <p className="text-sm text-gray-500">{subject.code}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleToggleSubject(subject.id)}
                        className={`px-3 py-1 rounded-full text-sm font-medium ${
                          subject.active
                            ? 'bg-green-100 text-green-700'
                            : 'bg-gray-200 text-gray-600'
                        }`}
                      >
                        {subject.active ? 'Active' : 'Inactive'}
                      </button>
                      <button
                        onClick={() => handleDeleteSubject(subject.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* System Config Tab */}
          {activeTab === 'system' && (
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-6">System Configuration</h2>

              <div className="space-y-6">
                {/* Upload Settings */}
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h3 className="font-medium text-gray-900 mb-4">Upload Settings</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Max Upload Size (MB)
                      </label>
                      <input
                        type="number"
                        value={systemConfig.maxUploadSize}
                        onChange={(e) => setSystemConfig({ ...systemConfig, maxUploadSize: parseInt(e.target.value) })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Allowed File Types
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {['pdf', 'jpg', 'jpeg', 'png', 'doc', 'docx'].map((type) => (
                          <label key={type} className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={systemConfig.allowedFileTypes.includes(type)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSystemConfig({
                                    ...systemConfig,
                                    allowedFileTypes: [...systemConfig.allowedFileTypes, type],
                                  });
                                } else {
                                  setSystemConfig({
                                    ...systemConfig,
                                    allowedFileTypes: systemConfig.allowedFileTypes.filter(t => t !== type),
                                  });
                                }
                              }}
                              className="rounded text-purple-600 focus:ring-purple-600"
                            />
                            <span className="text-sm text-gray-700">.{type}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* AI Processing Settings */}
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h3 className="font-medium text-gray-900 mb-4">AI Processing Settings</h3>
                  <div className="space-y-4">
                    <label className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">Enable OCR</p>
                        <p className="text-sm text-gray-500">Use OCR for image-based PDFs</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={systemConfig.enableOCR}
                        onChange={(e) => setSystemConfig({ ...systemConfig, enableOCR: e.target.checked })}
                        className="w-12 h-6 rounded-full appearance-none bg-gray-300 checked:bg-purple-600 relative cursor-pointer transition-colors"
                      />
                    </label>
                    <label className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">Enable Vision Model</p>
                        <p className="text-sm text-gray-500">Use AI vision for complex layouts</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={systemConfig.enableVisionModel}
                        onChange={(e) => setSystemConfig({ ...systemConfig, enableVisionModel: e.target.checked })}
                        className="w-12 h-6 rounded-full appearance-none bg-gray-300 checked:bg-purple-600 relative cursor-pointer transition-colors"
                      />
                    </label>
                  </div>
                </div>

                {/* Language Settings */}
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h3 className="font-medium text-gray-900 mb-4">Language Settings</h3>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Default Language
                    </label>
                    <select
                      value={systemConfig.defaultLanguage}
                      onChange={(e) => setSystemConfig({ ...systemConfig, defaultLanguage: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                    >
                      <option value="english">English</option>
                      <option value="urdu">Urdu</option>
                      <option value="mixed">Mixed</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Save Button */}
      <div className="mt-6 flex justify-end">
        <button
          onClick={handleSaveSettings}
          disabled={saving}
          className="flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Saving...
            </>
          ) : (
            <>
              <Save className="w-5 h-5" />
              Save Settings
            </>
          )}
        </button>
      </div>
    </div>
  );
}
