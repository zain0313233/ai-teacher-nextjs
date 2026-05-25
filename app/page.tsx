'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import HowItWorksFlow from '@/components/HowItWorksFlow';
import NeuralBackground from '@/components/NeuralBackground';
import { 
  GraduationCap, FileText, Sparkles, CheckCircle, ArrowRight, 
  Clock, Users, BookOpen, Shield, Star, ChevronDown, Brain,
  Upload, Settings, Download, Play, TrendingUp, MessageCircle,
  Lightbulb, BookMarked, HelpCircle
} from 'lucide-react';

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0, 0, 0.2, 1] as const } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.15 } }
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.5, ease: [0, 0, 0.2, 1] as const } }
};

export default function Landing() {
  const [scrolled, setScrolled] = useState(false);
  const { scrollYProgress } = useScroll();
  const heroOpacity = useTransform(scrollYProgress, [0, 0.15], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.15], [1, 0.95]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-white overflow-x-hidden">
      {/* Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled 
          ? 'bg-white/80 backdrop-blur-xl border-b border-gray-200/50 shadow-sm' 
          : 'bg-transparent'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16 lg:h-20">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center">
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">AI Teacher Assistant</span>
            </div>
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">Features</a>
              <a href="#ustaad" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">Ustaad AI</a>
              <a href="#how-it-works" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">How It Works</a>
              <a href="#pricing" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">Pricing</a>
              <a href="#faq" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">FAQ</a>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/login" className="text-sm font-medium text-gray-600 hover:text-gray-900 px-4 py-2 transition-colors">
                Log in
              </Link>
              <Link 
                href="/signup" 
                className="bg-gray-900 text-white text-sm font-medium px-5 py-2.5 rounded-full hover:bg-gray-800 transition-all hover:shadow-lg hover:shadow-gray-900/20"
              >
                Get Started Free
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 lg:pt-40 pb-20 lg:pb-32 overflow-hidden">
        {/* Gradient blobs */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1200px] h-[600px] bg-gradient-to-b from-blue-50/80 via-indigo-50/40 to-transparent rounded-full blur-3xl" />
          <div className="absolute top-20 right-0 w-72 h-72 bg-purple-100/30 rounded-full blur-3xl" />
          <div className="absolute top-40 left-0 w-72 h-72 bg-blue-100/30 rounded-full blur-3xl" />
        </div>
        {/* Neural Network / Vector DB animated background */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <NeuralBackground />
        </div>

        <motion.div 
          style={{ opacity: heroOpacity, scale: heroScale }}
          className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 bg-blue-50 border border-blue-100 rounded-full px-4 py-1.5 mb-8"
          >
            <Sparkles className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-medium text-blue-700">Powered by Advanced AI</span>
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-gray-900 mb-6 leading-[1.1]"
          >
            Create Exam Papers
            <br />
            <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
              in Minutes, Not Hours
            </span>
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            Teachers — generate exam papers in minutes. Students — learn with your own AI tutor. 
            One platform that empowers both sides of education.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          >
            <Link 
              href="/signup" 
              className="group bg-blue-600 text-white px-8 py-4 rounded-full font-semibold text-lg hover:bg-blue-700 transition-all hover:shadow-xl hover:shadow-blue-600/25 flex items-center gap-2"
            >
              Start Free Trial
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <a 
              href="#how-it-works" 
              className="group flex items-center gap-2 text-gray-700 font-medium text-lg hover:text-gray-900 transition-colors px-6 py-4"
            >
              <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center group-hover:bg-gray-200 transition-colors">
                <Play className="w-4 h-4 text-gray-700 ml-0.5" />
              </div>
              See How It Works
            </a>
          </motion.div>

          {/* Trust indicators */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="mt-16 flex flex-col items-center gap-4"
          >
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-5 h-5 text-yellow-400 fill-yellow-400" />
              ))}
              <span className="ml-2 text-sm text-gray-600 font-medium">4.9/5 from 500+ educators & students</span>
            </div>
            <p className="text-sm text-gray-500">No credit card required • Free plan available</p>
          </motion.div>
        </motion.div>
      </section>

      {/* Stats Section */}
      <section className="py-16 border-y border-gray-100 bg-gray-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="grid grid-cols-2 md:grid-cols-4 gap-8"
          >
            {[
              { number: '10,000+', label: 'Exams Generated', icon: FileText },
              { number: '2,500+', label: 'Teachers & Students', icon: Users },
              { number: '10hrs', label: 'Saved Per Week', icon: Clock },
              { number: '98%', label: 'Satisfaction Rate', icon: TrendingUp },
            ].map((stat) => (
              <motion.div key={stat.label} variants={fadeInUp} className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 rounded-xl mb-3">
                  <stat.icon className="w-6 h-6 text-blue-600" />
                </div>
                <div className="text-3xl sm:text-4xl font-bold text-gray-900 mb-1">{stat.number}</div>
                <div className="text-sm text-gray-600">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="text-center mb-16 lg:mb-20"
          >
            <span className="text-sm font-semibold text-blue-600 uppercase tracking-wider">Features</span>
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mt-3 mb-5">
              Everything You Need to Create
              <br className="hidden sm:block" /> Perfect Assessments
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Our AI understands your teaching style and generates papers that feel like you wrote them yourself.
            </p>
          </motion.div>

          <motion.div 
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8"
          >
            {[
              {
                icon: Upload,
                title: 'Smart Document Upload',
                description: 'Upload PDFs, Word docs, or images. Our AI extracts and understands your teaching content, question patterns, and marking schemes.',
                iconBg: 'bg-blue-100',
                iconColor: 'text-blue-600'
              },
              {
                icon: Brain,
                title: 'AI-Powered Generation',
                description: 'Advanced AI creates MCQs, short questions, and long questions that match your teaching style, difficulty level, and syllabus coverage.',
                iconBg: 'bg-purple-100',
                iconColor: 'text-purple-600'
              },
              {
                icon: Settings,
                title: 'Full Customization',
                description: 'Control every aspect — marks distribution, question types, difficulty balance, chapter coverage, and paper format to your exact needs.',
                iconBg: 'bg-indigo-100',
                iconColor: 'text-indigo-600'
              },
              {
                icon: BookOpen,
                title: 'Pattern Recognition',
                description: 'AI learns from your past papers to maintain consistency in question style, language, and formatting across all your assessments.',
                iconBg: 'bg-emerald-100',
                iconColor: 'text-emerald-600'
              },
              {
                icon: Shield,
                title: 'Quality Assurance',
                description: 'Every generated question is validated for accuracy, clarity, and alignment with your curriculum standards before delivery.',
                iconBg: 'bg-amber-100',
                iconColor: 'text-amber-600'
              },
              {
                icon: Download,
                title: 'Instant Export',
                description: 'Download ready-to-print papers in PDF or Word format with proper formatting, headers, and professional layout.',
                iconBg: 'bg-rose-100',
                iconColor: 'text-rose-600'
              }
            ].map((feature) => (
              <motion.div 
                key={feature.title}
                variants={fadeInUp}
                className="group relative bg-white border border-gray-200 rounded-2xl p-8 hover:border-gray-300 hover:shadow-xl hover:shadow-gray-100 transition-all duration-300"
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-5 ${feature.iconBg}`}>
                  <feature.icon className={`w-6 h-6 ${feature.iconColor}`} />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Ustaad AI - Student Feature */}
      <section id="ustaad" className="py-24 lg:py-32 bg-gradient-to-br from-indigo-950 via-blue-950 to-purple-950 relative overflow-hidden">
        {/* Background decorations */}
        <div className="absolute inset-0">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-purple-500/10 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-500/5 rounded-full blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            {/* Left - Content */}
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
            >
              <motion.div variants={fadeInUp} className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-400/20 rounded-full px-4 py-1.5 mb-6">
                <MessageCircle className="w-4 h-4 text-blue-400" />
                <span className="text-sm font-medium text-blue-300">For Students</span>
              </motion.div>

              <motion.h2 variants={fadeInUp} className="text-4xl lg:text-5xl font-bold text-white mb-6 leading-tight">
                Meet <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-emerald-400 bg-clip-text text-transparent">Ustaad AI</span>
                <br />Your Personal Tutor
              </motion.h2>

              <motion.p variants={fadeInUp} className="text-lg text-blue-100/80 mb-8 leading-relaxed">
                Struggling with a concept? Ustaad AI is like having a brilliant teacher available 24/7. 
                It doesn&apos;t just give answers — it explains the <em>why</em> behind every logic, 
                breaks down complex topics into simple steps, and adapts to your learning pace.
              </motion.p>

              <motion.div variants={staggerContainer} className="space-y-4 mb-10">
                {[
                  { icon: Lightbulb, text: 'Explains concepts step-by-step like a real teacher', color: 'text-yellow-400' },
                  { icon: Brain, text: 'Understands your weak areas and adapts explanations', color: 'text-purple-400' },
                  { icon: HelpCircle, text: 'Ask anything — from basic doubts to complex problems', color: 'text-cyan-400' },
                  { icon: BookMarked, text: 'Covers all subjects with curriculum-aligned guidance', color: 'text-emerald-400' },
                ].map((item) => (
                  <motion.div key={item.text} variants={fadeInUp} className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shrink-0 mt-0.5">
                      <item.icon className={`w-4 h-4 ${item.color}`} />
                    </div>
                    <span className="text-blue-100/90 text-sm leading-relaxed">{item.text}</span>
                  </motion.div>
                ))}
              </motion.div>

              <motion.div variants={fadeInUp}>
                <Link 
                  href="/signup" 
                  className="group inline-flex items-center gap-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold px-7 py-3.5 rounded-full hover:shadow-xl hover:shadow-blue-500/25 transition-all"
                >
                  Try Ustaad AI Free
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </motion.div>
            </motion.div>

            {/* Right - Chat Preview */}
            <motion.div
              variants={scaleIn}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              className="relative"
            >
              <UstaadChatAnimation />

              {/* Floating badges */}
              <div className="absolute -top-4 -right-4 bg-emerald-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
                24/7 Available
              </div>
              <div className="absolute -bottom-3 -left-3 bg-purple-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
                All Subjects
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* How It Works - Animated Visual Flow */}
      <section id="how-it-works" className="py-24 lg:py-32 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="text-center mb-16 lg:mb-20"
          >
            <span className="text-sm font-semibold text-blue-600 uppercase tracking-wider">How It Works</span>
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mt-3 mb-5">
              See It in Action
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Watch how your documents transform into professional exam papers in seconds.
            </p>
          </motion.div>

          {/* Animated Flow Visualization */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7 }}
          >
            <HowItWorksFlow />
          </motion.div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="text-center mb-16"
          >
            <span className="text-sm font-semibold text-blue-600 uppercase tracking-wider">Testimonials</span>
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mt-3 mb-5">
              Loved by Educators Everywhere
            </h2>
          </motion.div>

          <motion.div 
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="grid md:grid-cols-3 gap-8"
          >
            {[
              {
                quote: "This tool has completely transformed how I create assessments. What used to take me an entire weekend now takes just 15 minutes.",
                name: "Sarah Ahmed",
                role: "Physics Teacher",
                school: "City Grammar School"
              },
              {
                quote: "The AI perfectly captures my question style. My students can't tell the difference between papers I wrote manually and AI-generated ones.",
                name: "Prof. Khalid Mahmood",
                role: "Mathematics HOD",
                school: "National College"
              },
              {
                quote: "As a school admin, this has standardized our exam quality across all departments. Every teacher now produces professional-grade papers.",
                name: "Dr. Fatima Hassan",
                role: "Vice Principal",
                school: "Elite Academy"
              }
            ].map((testimonial) => (
              <motion.div 
                key={testimonial.name}
                variants={fadeInUp}
                className="bg-white border border-gray-200 rounded-2xl p-8 hover:shadow-lg transition-shadow duration-300"
              >
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-700 leading-relaxed mb-6 italic">&ldquo;{testimonial.quote}&rdquo;</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-semibold text-sm">
                    {testimonial.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900 text-sm">{testimonial.name}</div>
                    <div className="text-xs text-gray-500">{testimonial.role}, {testimonial.school}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 lg:py-32 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="text-center mb-16"
          >
            <span className="text-sm font-semibold text-blue-600 uppercase tracking-wider">Pricing</span>
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mt-3 mb-5">
              Simple, Transparent Pricing
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Start free, upgrade when you&apos;re ready. No hidden fees, cancel anytime.
            </p>
          </motion.div>

          <motion.div 
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto"
          >
            {/* Free Plan */}
            <motion.div variants={fadeInUp} className="bg-white border border-gray-200 rounded-2xl p-8 hover:shadow-lg transition-shadow duration-300">
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Starter</h3>
              <p className="text-sm text-gray-500 mb-6">Perfect for trying out</p>
              <div className="mb-8">
                <span className="text-5xl font-bold text-gray-900">$0</span>
                <span className="text-gray-500 ml-1">/month</span>
              </div>
              <ul className="space-y-4 mb-8">
                {['5 exam papers/month', 'Up to 10 documents', 'PDF export', 'Basic question types', 'Email support'].map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                    <span className="text-gray-600 text-sm">{item}</span>
                  </li>
                ))}
              </ul>
              <Link 
                href="/signup" 
                className="block w-full text-center bg-gray-100 text-gray-900 font-semibold px-6 py-3.5 rounded-xl hover:bg-gray-200 transition-colors"
              >
                Get Started Free
              </Link>
            </motion.div>

            {/* Pro Plan */}
            <motion.div variants={fadeInUp} className="relative bg-white border-2 border-blue-600 rounded-2xl p-8 shadow-xl shadow-blue-600/10">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wide">
                Most Popular
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Professional</h3>
              <p className="text-sm text-gray-500 mb-6">For dedicated educators</p>
              <div className="mb-8">
                <span className="text-5xl font-bold text-gray-900">$19</span>
                <span className="text-gray-500 ml-1">/month</span>
              </div>
              <ul className="space-y-4 mb-8">
                {['Unlimited exam papers', 'Unlimited documents', 'PDF & Word export', 'All question types', 'AI style matching', 'Priority support', 'Paper patterns library'].map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                    <span className="text-gray-600 text-sm">{item}</span>
                  </li>
                ))}
              </ul>
              <Link 
                href="/signup" 
                className="block w-full text-center bg-blue-600 text-white font-semibold px-6 py-3.5 rounded-xl hover:bg-blue-700 transition-all hover:shadow-lg hover:shadow-blue-600/25"
              >
                Start Free Trial
              </Link>
            </motion.div>

            {/* Institution Plan */}
            <motion.div variants={fadeInUp} className="bg-white border border-gray-200 rounded-2xl p-8 hover:shadow-lg transition-shadow duration-300">
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Institution</h3>
              <p className="text-sm text-gray-500 mb-6">For schools & colleges</p>
              <div className="mb-8">
                <span className="text-5xl font-bold text-gray-900">$99</span>
                <span className="text-gray-500 ml-1">/month</span>
              </div>
              <ul className="space-y-4 mb-8">
                {['Everything in Professional', 'Up to 50 teachers', 'Shared document library', 'Admin dashboard', 'Custom branding', 'Dedicated account manager', 'API access'].map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                    <span className="text-gray-600 text-sm">{item}</span>
                  </li>
                ))}
              </ul>
              <Link 
                href="/signup" 
                className="block w-full text-center bg-gray-100 text-gray-900 font-semibold px-6 py-3.5 rounded-xl hover:bg-gray-200 transition-colors"
              >
                Contact Sales
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-24 lg:py-32">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="text-center mb-16"
          >
            <span className="text-sm font-semibold text-blue-600 uppercase tracking-wider">FAQ</span>
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mt-3 mb-5">
              Common Questions
            </h2>
          </motion.div>

          <motion.div 
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="space-y-4"
          >
            {[
              {
                q: 'How does the AI learn my teaching style?',
                a: 'When you upload your past papers and teaching materials, our AI analyzes your question patterns, language style, difficulty levels, and formatting preferences. The more materials you provide, the better it matches your unique approach.'
              },
              {
                q: 'What subjects and boards are supported?',
                a: 'We support all major subjects and examination boards including Cambridge, Matric, FSc/FA, and more. The AI adapts to any curriculum structure and examination format you work with.'
              },
              {
                q: 'Can I edit the generated papers?',
                a: 'Absolutely! Every generated paper is fully editable. You can modify questions, rearrange sections, adjust marks, and make any changes before exporting the final version.'
              },
              {
                q: 'Is my content secure and private?',
                a: 'Yes. All uploaded materials are encrypted and stored securely. Your content is never shared with other users or used to train models for others. You retain full ownership of your materials.'
              },
              {
                q: 'Can I cancel my subscription anytime?',
                a: 'Yes, you can cancel your subscription at any time with no penalties. Your data remains accessible for 30 days after cancellation, and you can export everything before leaving.'
              }
            ].map((faq, index) => (
              <FAQItem key={index} question={faq.q} answer={faq.a} />
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            variants={scaleIn}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="relative bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 rounded-3xl p-12 lg:p-20 text-center overflow-hidden"
          >
            {/* Background decoration */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl translate-x-1/2 -translate-y-1/2" />
              <div className="absolute bottom-0 left-0 w-96 h-96 bg-white rounded-full blur-3xl -translate-x-1/2 translate-y-1/2" />
            </div>
            
            <div className="relative z-10">
              <h2 className="text-4xl lg:text-5xl font-bold text-white mb-6 leading-tight">
                Ready to Transform How You
                <br className="hidden sm:block" /> Create Assessments?
              </h2>
              <p className="text-lg text-blue-100 max-w-2xl mx-auto mb-10">
                Join thousands of educators who are saving hours every week and creating 
                better, more consistent exam papers with AI assistance.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <Link 
                  href="/signup" 
                  className="group bg-white text-blue-700 font-semibold px-8 py-4 rounded-full hover:shadow-xl hover:shadow-black/10 transition-all flex items-center gap-2"
                >
                  Start Your Free Trial
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <span className="text-blue-200 text-sm">No credit card required</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-950 text-gray-400 pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-8 pb-12 border-b border-gray-800">
            <div className="lg:col-span-2">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
                  <GraduationCap className="w-5 h-5 text-white" />
                </div>
                <span className="text-white font-bold text-lg">AI Teacher Assistant</span>
              </div>
              <p className="text-sm leading-relaxed max-w-xs mb-6">
                Empowering educators with AI-powered tools to create professional assessments faster and more consistently.
              </p>
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                ))}
                <span className="ml-2 text-xs text-gray-500">Rated 4.9/5</span>
              </div>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4 text-sm">Product</h4>
              <ul className="space-y-3 text-sm">
                <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
                <li><a href="#pricing" className="hover:text-white transition-colors">Pricing</a></li>
                <li><a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a></li>
                <li><a href="#faq" className="hover:text-white transition-colors">FAQ</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4 text-sm">Company</h4>
              <ul className="space-y-3 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">About Us</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4 text-sm">Legal</h4>
              <ul className="space-y-3 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Cookie Policy</a></li>
              </ul>
            </div>
          </div>
          <div className="pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-gray-500">&copy; 2026 AI Teacher Assistant. All rights reserved.</p>
            <p className="text-sm text-gray-500">Made with dedication for educators worldwide.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FAQItem({ question, answer }: { question: string; answer: string }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <motion.div 
      variants={fadeInUp}
      className="border border-gray-200 rounded-xl overflow-hidden hover:border-gray-300 transition-colors"
    >
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-6 text-left"
      >
        <span className="font-semibold text-gray-900 pr-4">{question}</span>
        <ChevronDown className={`w-5 h-5 text-gray-500 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      <motion.div
        initial={false}
        animate={{ height: isOpen ? 'auto' : 0, opacity: isOpen ? 1 : 0 }}
        transition={{ duration: 0.2 }}
        className="overflow-hidden"
      >
        <p className="px-6 pb-6 text-gray-600 leading-relaxed">{answer}</p>
      </motion.div>
    </motion.div>
  );
}

function UstaadChatAnimation() {
  const [chatStep, setChatStep] = useState(0);
  const [typingText, setTypingText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const conversation = [
    { type: 'typing-input', text: 'How do I solve quadratic equations?' },
    { type: 'student', text: 'How do I solve quadratic equations?' },
    { type: 'thinking' },
    { 
      type: 'ustaad', 
      lines: [
        'Great question! Let me break it down simply 🎯',
        '',
        'A quadratic equation looks like: ax² + bx + c = 0',
        '',
        'You have 3 methods:',
        '1. Factoring (fastest when possible)',
        '2. Quadratic Formula (works always)',
        '3. Completing the Square',
        '',
        'Let\'s try: x² + 5x + 6 = 0',
        'Find two numbers that multiply to 6 and add to 5...',
        'That\'s 2 and 3! So: (x+2)(x+3) = 0',
        'Answer: x = -2 or x = -3 ✓',
      ]
    },
    { type: 'typing-input', text: 'What if I can\'t factor it?' },
    { type: 'student', text: 'What if I can\'t factor it?' },
    { type: 'thinking' },
    {
      type: 'ustaad',
      lines: [
        'Then use the Quadratic Formula! 🚀',
        '',
        'x = (-b ± √(b²-4ac)) / 2a',
        '',
        'Just plug in a, b, c from your equation.',
        'It works EVERY time — it\'s your backup plan!',
        '',
        'Want me to solve one step-by-step?',
      ]
    },
  ];

  useEffect(() => {
    let timeout: NodeJS.Timeout;

    const runStep = () => {
      if (chatStep >= conversation.length) {
        timeout = setTimeout(() => {
          setChatStep(0);
          setTypingText('');
          setIsTyping(false);
        }, 4000);
        return;
      }

      const current = conversation[chatStep];

      if (current.type === 'typing-input') {
        setIsTyping(true);
        let i = 0;
        const text = current.text!;
        const typeChar = () => {
          if (i <= text.length) {
            setTypingText(text.slice(0, i));
            i++;
            timeout = setTimeout(typeChar, 50);
          } else {
            timeout = setTimeout(() => {
              setIsTyping(false);
              setTypingText('');
              setChatStep(prev => prev + 1);
            }, 300);
          }
        };
        typeChar();
      } else if (current.type === 'thinking') {
        timeout = setTimeout(() => setChatStep(prev => prev + 1), 1500);
      } else {
        timeout = setTimeout(() => setChatStep(prev => prev + 1), 2500);
      }
    };

    runStep();
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chatStep]);

  const visibleMessages = conversation.slice(0, chatStep + 1).filter(
    m => m.type === 'student' || m.type === 'ustaad'
  );

  const showThinking = conversation[chatStep]?.type === 'thinking';

  return (
    <div className="bg-gray-900/80 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl shadow-black/20">
      {/* Chat header */}
      <div className="flex items-center gap-3 pb-4 border-b border-white/10 mb-4">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
          <GraduationCap className="w-5 h-5 text-white" />
        </div>
        <div className="flex-1">
          <div className="text-white font-semibold text-sm">Ustaad AI</div>
          <div className="text-emerald-400 text-xs flex items-center gap-1">
            <motion.div 
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-1.5 h-1.5 bg-emerald-400 rounded-full" 
            />
            Always online
          </div>
        </div>
        <div className="text-gray-500 text-xs">now</div>
      </div>

      {/* Chat messages area */}
      <div className="space-y-3 min-h-[280px] max-h-[320px] overflow-hidden relative">
        <AnimatePresence>
          {visibleMessages.map((msg, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 15, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              {msg.type === 'student' && (
                <div className="flex justify-end">
                  <div className="bg-blue-600 text-white text-sm px-4 py-2.5 rounded-2xl rounded-br-sm max-w-[80%]">
                    {msg.text}
                  </div>
                </div>
              )}
              {msg.type === 'ustaad' && (
                <div className="flex justify-start">
                  <div className="bg-white/10 text-blue-50 text-sm px-4 py-3 rounded-2xl rounded-bl-sm max-w-[88%]">
                    {msg.lines?.map((line, i) => (
                      <motion.p
                        key={i}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.08 }}
                        className={line === '' ? 'h-1.5' : ''}
                      >
                        {line}
                      </motion.p>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Typing indicator */}
        {showThinking && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-start"
          >
            <div className="bg-white/10 text-blue-50 text-sm px-4 py-3 rounded-2xl rounded-bl-sm flex items-center gap-1.5">
              <motion.span animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 0.8, repeat: Infinity, delay: 0 }} className="w-2 h-2 bg-blue-400 rounded-full" />
              <motion.span animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 0.8, repeat: Infinity, delay: 0.2 }} className="w-2 h-2 bg-blue-400 rounded-full" />
              <motion.span animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 0.8, repeat: Infinity, delay: 0.4 }} className="w-2 h-2 bg-blue-400 rounded-full" />
            </div>
          </motion.div>
        )}

        {/* Fade at bottom for overflow */}
        <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-gray-900/80 to-transparent pointer-events-none" />
      </div>

      {/* Input area with typing animation */}
      <div className="mt-4 flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-4 py-3">
        <span className="text-sm flex-1 min-h-[20px]">
          {isTyping ? (
            <span className="text-white">
              {typingText}
              <motion.span
                animate={{ opacity: [1, 0] }}
                transition={{ duration: 0.5, repeat: Infinity }}
                className="inline-block w-0.5 h-4 bg-blue-400 ml-0.5 align-middle"
              />
            </span>
          ) : (
            <span className="text-gray-500">Ask Ustaad anything...</span>
          )}
        </span>
        <motion.div 
          animate={isTyping ? { scale: [1, 1.1, 1], backgroundColor: ['#2563eb', '#3b82f6', '#2563eb'] } : {}}
          transition={{ duration: 0.8, repeat: Infinity }}
          className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center"
        >
          <ArrowRight className="w-4 h-4 text-white" />
        </motion.div>
      </div>
    </div>
  );
}
