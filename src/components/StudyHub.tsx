/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  PenTool, 
  Layers, 
  ClipboardList, 
  FileText, 
  GraduationCap, 
  Scan, 
  Timer, 
  Zap, 
  Sparkles,
  BookOpen,
  ArrowRight
} from 'lucide-react';

interface StudyHubProps {
  onNavigate: (tab: 'home' | 'ai-teacher' | 'pdf-chat' | 'notes' | 'mcq' | 'flashcards' | 'pyq' | 'tasks' | 'habits' | 'focus' | 'scan' | 'profile') => void;
}

export default function StudyHub({ onNavigate }: StudyHubProps) {
  const studyModules = [
    {
      id: 'notes',
      title: 'Notebook Studio',
      description: 'Rich text journals, folders, tags, canvas sketching, and voice memo lecture recordings.',
      icon: PenTool,
      gradient: 'from-violet-500 to-indigo-600',
      badge: 'PRO EDITOR',
      stat: '5 notebooks active'
    },
    {
      id: 'pdf-chat',
      title: 'PDF Doc Assistant',
      description: 'Upload textbooks, drag & drop, bookmarked pages. Ask AI, generate high-speed summary & recall decks.',
      icon: FileText,
      gradient: 'from-blue-500 to-cyan-600',
      badge: 'DOC PARSER',
      stat: '3 materials loaded'
    },
    {
      id: 'mcq',
      title: 'AI MCQ Test Simulator',
      description: 'Interactive graded quizzes with custom topics, timed mode, negative marking, and detailed solutions.',
      icon: ClipboardList,
      gradient: 'from-emerald-500 to-teal-600',
      badge: 'REAL EXAM',
      stat: '12 sessions graded'
    },
    {
      id: 'flashcards',
      title: 'Spaced Memory Cards',
      description: 'Spaced repetition decks with 3D double-sided flipping cards. AI generated smart memorization.',
      icon: Layers,
      gradient: 'from-purple-500 to-fuchsia-600',
      badge: 'ACTIVE RECALL',
      stat: '3 default decks'
    },
    {
      id: 'pyq',
      title: 'University PYQs',
      description: 'Solve past year questions, verify answers with professional step-by-step solutions.',
      icon: GraduationCap,
      gradient: 'from-amber-500 to-orange-600',
      badge: 'EXAM PREP',
      stat: 'Curriculum ready'
    },
    {
      id: 'scan',
      title: 'Handwriting OCR Scan',
      description: 'Scan physics diagrams or textbook snaps to convert handwritten notes into structured AI revisions.',
      icon: Scan,
      gradient: 'from-pink-500 to-rose-600',
      badge: 'CAMERA INPUT',
      stat: 'Physics / Biology active'
    },
    {
      id: 'focus',
      title: 'Pomodoro Focus Space',
      description: 'Launch customizable countdown planners, focus slots, dynamic lofi ambience, and exam mode timers.',
      icon: Timer,
      gradient: 'from-red-500 to-rose-700',
      badge: 'FOCUS FLOW',
      stat: 'Lofi Ambient'
    },
    {
      id: 'habits',
      title: 'Habit Streak Flame',
      description: 'Build robust repetition rituals. Track streaks, daily logs, level up milestones, and earn coins.',
      icon: Zap,
      gradient: 'from-orange-500 to-amber-600',
      badge: 'GAMIFIED',
      stat: 'Streak + Streak XP'
    }
  ] as const;

  return (
    <div className="flex-1 flex flex-col bg-[#F8FAFC] overflow-hidden pb-20">
      
      {/* Premium Hub Toolbar Header */}
      <div className="px-6 py-4 bg-white border-b border-slate-100 flex justify-between items-center shrink-0 shadow-sm">
        <div>
          <span className="text-[10px] font-black tracking-widest text-indigo-600 uppercase">Interactive Workspace</span>
          <h2 className="text-base font-extrabold text-slate-800 tracking-tight mt-0.5">StudyVerse AI Hub</h2>
        </div>
        <div className="flex items-center gap-1.5 bg-indigo-50 border border-indigo-100/50 text-indigo-700 px-3 py-1.5 rounded-full shadow-inner">
          <Sparkles className="w-3.5 h-3.5 text-indigo-500 animate-pulse" />
          <span className="text-[10px] font-bold font-mono">₹999/YR ACTIVE</span>
        </div>
      </div>

      {/* Grid List Container */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 scrollbar-thin">
        
        {/* Welcome Section */}
        <div className="bg-gradient-to-tr from-slate-900 to-slate-800 p-5 rounded-[2rem] text-white flex justify-between items-center shadow-md relative overflow-hidden">
          <div className="z-10 space-y-1 max-w-[70%]">
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-300">Smart Academic Tools</h3>
            <p className="text-[11px] text-slate-300 leading-relaxed font-medium">Select any premium module below. All tools are fully connected, offline-safe, and powered by Gemini AI.</p>
          </div>
          <div className="p-3 bg-white/10 rounded-2xl z-10">
            <BookOpen className="w-8 h-8 text-indigo-300" />
          </div>
          <div className="absolute -right-12 -bottom-12 w-32 h-32 bg-indigo-500/10 rounded-full blur-xl" />
        </div>

        {/* Modules Grid */}
        <div className="grid grid-cols-1 gap-3">
          {studyModules.map((module) => {
            const IconComponent = module.icon;
            return (
              <button
                key={module.id}
                onClick={() => onNavigate(module.id)}
                className="group w-full text-left bg-white border border-slate-200/60 p-4 rounded-3xl hover:border-indigo-300 transition-all active:scale-[0.99] shadow-sm relative overflow-hidden flex items-start gap-4 cursor-pointer"
                id={`study-module-${module.id}`}
              >
                {/* Colored Icon box with background gradient matching theme */}
                <div className={`p-3.5 bg-gradient-to-tr ${module.gradient} text-white rounded-2xl shadow-md shrink-0 group-hover:scale-105 transition-transform`}>
                  <IconComponent className="w-5 h-5" />
                </div>

                <div className="flex-1 space-y-1">
                  <div className="flex justify-between items-center">
                    <h3 className="text-xs font-extrabold text-slate-800 group-hover:text-indigo-600 transition-colors">
                      {module.title}
                    </h3>
                    <span className="text-[8px] font-black tracking-widest font-mono text-slate-400 bg-slate-100 border border-slate-200/50 px-1.5 py-0.5 rounded-md">
                      {module.badge}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-450 leading-relaxed font-medium">
                    {module.description}
                  </p>
                  <div className="flex items-center gap-1.5 text-[8.5px] font-semibold text-slate-400 font-mono pt-1">
                    <span>{module.stat}</span>
                    <span>•</span>
                    <span className="text-indigo-600 group-hover:translate-x-0.5 transition-transform inline-flex items-center gap-0.5 font-bold">
                      Launch <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>

                {/* Subtle light overlay */}
                <div className="absolute inset-0 bg-indigo-500/0 group-hover:bg-indigo-500/[0.01] transition-colors pointer-events-none" />
              </button>
            );
          })}
        </div>

      </div>

    </div>
  );
}
