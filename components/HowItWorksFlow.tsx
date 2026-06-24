'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FileText, CheckCircle, Brain, Upload, Settings, Download, 
  ArrowRight, Zap, Eye
} from 'lucide-react';

const steps = [
  {
    id: 0,
    label: 'Upload',
    title: 'Upload Your Materials',
    description: 'Drag and drop your teaching notes, past papers, and model answers. Supports PDF, DOCX, and images.',
    icon: Upload,
    color: 'blue',
    accent: 'from-blue-500 to-cyan-500',
  },
  {
    id: 1,
    label: 'Analyze',
    title: 'AI Analyzes Content',
    description: 'Our AI reads and understands your question patterns, teaching style, difficulty levels, and marking preferences.',
    icon: Brain,
    color: 'indigo',
    accent: 'from-indigo-500 to-purple-500',
  },
  {
    id: 2,
    label: 'Generate',
    title: 'Generate Your Paper',
    description: 'Configure subject, class, and question types. The AI creates a complete exam paper matching your style.',
    icon: Zap,
    color: 'purple',
    accent: 'from-purple-500 to-pink-500',
  },
  {
    id: 3,
    label: 'Download',
    title: 'Review & Download',
    description: 'Preview the generated paper, make any adjustments, then export as professionally formatted PDF or Word.',
    icon: Download,
    color: 'emerald',
    accent: 'from-emerald-500 to-teal-500',
  },
];

export default function HowItWorksFlow() {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % 4);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="grid lg:grid-cols-5 gap-8 lg:gap-12 items-start">
      {/* Left: Step Cards */}
      <div className="lg:col-span-2 space-y-3">
        {steps.map((step) => (
          <button
            key={step.id}
            onClick={() => setActiveStep(step.id)}
            className={`w-full text-left p-4 rounded-xl border transition-all duration-300 group ${
              activeStep === step.id
                ? 'bg-white border-gray-200 shadow-lg shadow-gray-200/50'
                : 'bg-transparent border-transparent hover:bg-gray-50 hover:border-gray-100'
            }`}
          >
            <div className="flex items-start gap-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-all duration-300 ${
                activeStep === step.id
                  ? `bg-gradient-to-br ${step.accent} shadow-md`
                  : 'bg-gray-100 group-hover:bg-gray-200'
              }`}>
                <step.icon className={`w-5 h-5 ${activeStep === step.id ? 'text-white' : 'text-gray-500'}`} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-bold uppercase tracking-wider ${
                    activeStep === step.id ? 'text-blue-600' : 'text-gray-400'
                  }`}>
                    Step {step.id + 1}
                  </span>
                </div>
                <h4 className={`font-semibold mt-0.5 transition-colors ${
                  activeStep === step.id ? 'text-gray-900' : 'text-gray-600'
                }`}>
                  {step.title}
                </h4>
                {activeStep === step.id && (
                  <motion.p
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="text-sm text-gray-500 mt-1.5 leading-relaxed"
                  >
                    {step.description}
                  </motion.p>
                )}
              </div>
              {activeStep === step.id && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="w-2 h-2 rounded-full bg-blue-600 shrink-0 mt-3"
                />
              )}
            </div>
            {activeStep === step.id && (
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 3.8, ease: 'linear' }}
                className="h-0.5 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full mt-3 origin-left"
              />
            )}
          </button>
        ))}
      </div>

      {/* Right: Animation Preview */}
      <div className="lg:col-span-3">
        <div className="bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 rounded-2xl border border-gray-800 shadow-2xl overflow-hidden">
          {/* Browser chrome */}
          <div className="flex items-center gap-2 px-4 py-3 bg-gray-800/60 border-b border-gray-700/50">
            <div className="flex gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-red-400/70" />
              <div className="w-2.5 h-2.5 rounded-full bg-yellow-400/70" />
              <div className="w-2.5 h-2.5 rounded-full bg-green-400/70" />
            </div>
            <div className="flex-1 flex justify-center">
              <div className="bg-gray-700/40 rounded-md px-3 py-0.5 text-[11px] text-gray-500 font-mono">
                ai-teacher-assistant.com
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 lg:p-8 min-h-[360px] flex items-center justify-center">
            <AnimatePresence mode="wait">
              {activeStep === 0 && <UploadScene key="upload" />}
              {activeStep === 1 && <AnalyzeScene key="analyze" />}
              {activeStep === 2 && <GenerateScene key="generate" />}
              {activeStep === 3 && <DownloadScene key="download" />}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

function UploadScene() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.35 }}
      className="w-full"
    >
      <div className="border-2 border-dashed border-blue-400/30 rounded-2xl p-8 text-center relative overflow-hidden">
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
        >
          <div className="w-14 h-14 mx-auto bg-blue-500/15 rounded-2xl flex items-center justify-center mb-4">
            <Upload className="w-7 h-7 text-blue-400" />
          </div>
        </motion.div>
        <p className="text-white/90 font-medium text-sm mb-1">Drop your files here</p>
        <p className="text-gray-500 text-xs">PDF, DOCX, or images</p>

        {/* Flying documents */}
        {[
          { name: 'Physics_Notes.pdf', color: 'text-blue-400', delay: 0.3, fromX: 80, fromY: -40 },
          { name: 'Past_Paper_2024.pdf', color: 'text-purple-400', delay: 0.8, fromX: -70, fromY: 30 },
          { name: 'Model_Answers.docx', color: 'text-emerald-400', delay: 1.3, fromX: 60, fromY: 50 },
        ].map((doc) => (
          <motion.div
            key={doc.name}
            initial={{ x: doc.fromX, y: doc.fromY, opacity: 0, scale: 0.8 }}
            animate={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            transition={{ delay: doc.delay, duration: 0.7, ease: 'easeOut' }}
            className="inline-flex items-center gap-1.5 bg-white/8 border border-white/10 rounded-lg px-2.5 py-1.5 m-1.5"
          >
            <FileText className={`w-3.5 h-3.5 ${doc.color}`} />
            <span className="text-[11px] text-gray-300">{doc.name}</span>
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: doc.delay + 0.7 }}
            >
              <CheckCircle className="w-3 h-3 text-emerald-400" />
            </motion.div>
          </motion.div>
        ))}

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.2 }}
          className="mt-4 text-emerald-400 text-xs font-medium"
        >
          ✓ 3 files uploaded successfully
        </motion.div>
      </div>
    </motion.div>
  );
}

function AnalyzeScene() {
  const tasks = [
    'Analyzing question patterns',
    'Identifying teaching style',
    'Mapping difficulty levels',
    'Learning marking schemes',
  ];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.35 }}
      className="w-full"
    >
      {/* Pulsing brain */}
      <div className="flex justify-center mb-6">
        <motion.div
          animate={{ 
            scale: [1, 1.08, 1],
            boxShadow: ['0 0 0 0 rgba(99,102,241,0.2)', '0 0 0 15px rgba(99,102,241,0)', '0 0 0 0 rgba(99,102,241,0)']
          }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center"
        >
          <Brain className="w-8 h-8 text-white" />
        </motion.div>
      </div>

      {/* Task list */}
      <div className="space-y-2.5 max-w-sm mx-auto">
        {tasks.map((task, i) => (
          <motion.div
            key={task}
            initial={{ opacity: 0, x: -15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.5, duration: 0.3 }}
            className="flex items-center gap-3 bg-white/5 border border-white/8 rounded-lg px-4 py-2.5"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: i * 0.5 + 0.6, type: 'spring' }}
            >
              <CheckCircle className="w-4 h-4 text-emerald-400" />
            </motion.div>
            <span className="text-sm text-gray-300 flex-1">{task}</span>
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.5 + 0.6 }}
              className="text-[10px] text-emerald-400 font-medium"
            >
              Done
            </motion.span>
          </motion.div>
        ))}
      </div>

      <motion.p
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="text-center mt-5 text-indigo-400 text-xs font-medium"
      >
        AI is learning your style...
      </motion.p>
    </motion.div>
  );
}

function GenerateScene() {
  const questions = [
    'Q1. A body of mass 5kg is dropped from a height of 10m...',
    'Q2. Calculate the wavelength of a photon with energy...',
    'Q3. State and explain Newton\'s third law with examples...',
  ];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.35 }}
      className="w-full"
    >
      {/* Config chips */}
      <div className="flex flex-wrap justify-center gap-2 mb-6">
        {[
          { label: 'Physics', icon: '📐' },
          { label: '12th Grade', icon: '🎓' },
          { label: '15 MCQs', icon: '✓' },
          { label: '5 Long Q', icon: '📝' },
        ].map((chip, i) => (
          <motion.div
            key={chip.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.15 }}
            className="flex items-center gap-1.5 bg-white/8 border border-white/10 rounded-full px-3 py-1.5"
          >
            <span className="text-xs">{chip.icon}</span>
            <span className="text-xs text-gray-300 font-medium">{chip.label}</span>
          </motion.div>
        ))}
      </div>

      {/* Generating questions */}
      <div className="bg-white/5 border border-white/8 rounded-xl p-5">
        <div className="flex items-center gap-2.5 mb-4">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
            className="w-5 h-5 border-2 border-blue-400 border-t-transparent rounded-full"
          />
          <span className="text-sm text-white/80 font-medium">Generating questions...</span>
        </div>
        <div className="space-y-2">
          {questions.map((q, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 + i * 0.6, duration: 0.4 }}
              className="bg-gray-700/20 rounded-lg px-3 py-2"
            >
              <span className="text-xs text-gray-300">{q}</span>
            </motion.div>
          ))}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0.2, 0.5, 0.2] }}
            transition={{ delay: 2.4, duration: 1.5, repeat: Infinity }}
            className="bg-gray-700/20 rounded-lg px-3 py-2"
          >
            <span className="text-xs text-gray-600">Q4. ████████████████████...</span>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}

function DownloadScene() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.35 }}
      className="w-full"
    >
      {/* Success */}
      <div className="flex items-center justify-center gap-2.5 mb-5">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200 }}
          className="w-10 h-10 bg-emerald-500/15 rounded-full flex items-center justify-center"
        >
          <CheckCircle className="w-5 h-5 text-emerald-400" />
        </motion.div>
        <div>
          <p className="text-white font-semibold text-sm">Paper Ready!</p>
          <p className="text-gray-400 text-xs">20 questions • 75 marks</p>
        </div>
      </div>

      {/* Mini paper preview */}
      <motion.div
        initial={{ y: 20 }}
        animate={{ y: 0 }}
        transition={{ delay: 0.3, duration: 0.4 }}
        className="bg-white rounded-xl p-5 shadow-lg max-w-sm mx-auto relative"
      >
        <div className="text-center mb-3 pb-2 border-b border-gray-100">
          <p className="text-gray-900 font-bold text-xs">ANNUAL EXAMINATION 2026</p>
          <p className="text-gray-500 text-[10px]">Physics | Class 12 | 75 Marks</p>
        </div>
        <div className="space-y-1.5 text-[10px] text-gray-600">
          <p className="font-semibold text-gray-800">Section A — MCQs (15 × 1 = 15)</p>
          <p className="pl-2">1. A body of mass 5kg is dropped...</p>
          <p className="pl-2">2. The wavelength of a photon...</p>
          <p className="pl-2 text-gray-300">... 13 more</p>
          <p className="font-semibold text-gray-800 pt-1">Section B — Short Q (8 × 4 = 32)</p>
          <p className="pl-2">16. Define electromagnetic induction...</p>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-white to-transparent rounded-b-xl" />
      </motion.div>

      {/* Download buttons */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="flex gap-2.5 mt-5 justify-center"
      >
        <motion.button
          animate={{ y: [0, -2, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-xs font-medium hover:bg-blue-700 transition-colors"
        >
          <Download className="w-3.5 h-3.5" /> PDF
        </motion.button>
        <button className="flex items-center gap-2 bg-gray-700 text-gray-200 px-4 py-2 rounded-lg text-xs font-medium hover:bg-gray-600 transition-colors">
          <Download className="w-3.5 h-3.5" /> Word
        </button>
        <button className="flex items-center gap-2 bg-gray-700 text-gray-200 px-4 py-2 rounded-lg text-xs font-medium hover:bg-gray-600 transition-colors">
          <Eye className="w-3.5 h-3.5" /> Preview
        </button>
      </motion.div>
    </motion.div>
  );
}
