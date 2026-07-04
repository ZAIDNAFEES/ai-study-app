/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import MobileFrame from './components/MobileFrame';
import Dashboard from './components/Dashboard';
import AITeacher from './components/AITeacher';
import PDFChat from './components/PDFChat';
import NotesEditor from './components/NotesEditor';
import MCQQuiz from './components/MCQQuiz';
import FlashcardsView from './components/FlashcardsView';
import PYQSolver from './components/PYQSolver';
import TaskManager from './components/TaskManager';
import HabitTracker from './components/HabitTracker';
import ExamMode from './components/ExamMode';
import Scanner from './components/Scanner';
import ProfileDashboard from './components/ProfileDashboard';

import StudyHub from './components/StudyHub';
import AuthManager from './components/AuthManager';

import { StudentProfile, AppSettings, AppTheme, StudyLanguage } from './types';
import { Home, Sparkles, FileText, ClipboardList, PenTool, CheckSquare, Zap, Timer, Scan, User, Award, GraduationCap, BookOpen, AlertCircle, WifiOff } from 'lucide-react';

export default function App() {
  // 1. App Auth & Session Persistence
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      return localStorage.getItem('study_user_session') !== null;
    } catch {
      return false;
    }
  });

  // 2. Global Student Profile State
  const [profile, setProfile] = useState<StudentProfile>(() => {
    try {
      const stored = localStorage.getItem('study_user_session');
      if (stored) {
        return JSON.parse(stored);
      }
    } catch {}
    return {
      name: 'Zaid Nafees',
      username: 'zaid_nafees',
      bio: 'Quantum physics enthusiast & computer science major. Striving for daily spaced repetition!',
      level: 4,
      xp: 340,
      streak: 5,
      lastActiveDate: new Date().toISOString(),
      studyHours: 18.5,
      totalQuizzes: 12,
      totalNotes: 5,
      coins: 240,
      avatar: '👨‍🎓',
      badges: [
        { id: 'b-1', name: 'Midnight Oil', description: 'Log studied hours after midnight sessions', icon: '🌙', targetXP: 100 },
        { id: 'b-2', name: 'Spaced Repetitor', description: 'Revise flashcards 3 days consecutively', icon: '🧠', targetXP: 150 },
        { id: 'b-3', name: 'Focus Master', description: 'Log 2 perfect Pomodoro focus slots', icon: '⏱️', targetXP: 200 }
      ],
      university: 'Delhi Technological University',
      college: 'DTU Engineering Wing B',
      semester: 'Semester 3',
      course: 'B.Tech Computer Science',
      subjects: 'Discrete Maths, DBMS, Computer Networks, Physics II',
      preferredLanguage: 'English',
      country: 'India',
      studyGoal: '2 hours',
      learningStyle: 'Visual & Hands-on',
      theme: 'Cosmic Slate'
    };
  });

  // 3. App Routing
  const [currentTab, setCurrentTab] = useState<'home' | 'study' | 'ai-teacher' | 'pdf-chat' | 'notes' | 'mcq' | 'flashcards' | 'pyq' | 'tasks' | 'habits' | 'focus' | 'scan' | 'profile'>('home');

  // 4. Maintenance, Offline, and Announcements States
  const [isUnderMaintenance, setIsUnderMaintenance] = useState(false);
  const [isOfflineMode, setIsOfflineMode] = useState(() => {
    try {
      return localStorage.getItem('study_offline_mode') === 'true';
    } catch {
      return false;
    }
  });
  const [announcement, setAnnouncement] = useState('Welcome back Zaid! Ready for Calculus quizzes?');

  // 5. Global App Settings State
  const [settings, setSettings] = useState<AppSettings>({
    theme: 'Cosmic Slate',
    isDarkMode: true,
    language: 'English',
    backupFrequency: 'Daily'
  });

  // Android System notification ticker toast state
  const [systemNotification, setSystemNotification] = useState<string | null>(null);

  // 4. Listeners for Global study rewards
  useEffect(() => {
    // Listener to earn XP
    const handleEarnXP = (e: Event) => {
      const customEvent = e as CustomEvent<{ xp: number }>;
      const earned = customEvent.detail?.xp || 0;
      
      setProfile(prev => {
        const totalXp = prev.xp + earned;
        const nextLevel = Math.floor(totalXp / 100) + 1;
        const isLeveledUp = nextLevel > prev.level;

        if (isLeveledUp) {
          triggerNotification(`🎉 LEVEL UP! You reached Level ${nextLevel}! Unlocked 100 bonus XP.`);
        }

        return {
          ...prev,
          xp: totalXp + (isLeveledUp ? 100 : 0),
          level: nextLevel,
          totalQuizzes: prev.totalQuizzes + 1
        };
      });
    };

    // Listener to earn Coins
    const handleEarnCoins = (e: Event) => {
      const customEvent = e as CustomEvent<{ coins: number }>;
      const earned = customEvent.detail?.coins || 0;
      setProfile(prev => ({
        ...prev,
        coins: (prev.coins || 0) + earned
      }));
    };

    // Listener to handle notification dispatches
    const handleNotification = (e: Event) => {
      const customEvent = e as CustomEvent<string>;
      const message = customEvent.detail || '';
      triggerNotification(message);
    };

    // Listeners for Maintenance, Offline Mode and Announcements
    const handleMaintenance = (e: Event) => {
      const customEvent = e as CustomEvent<boolean>;
      setIsUnderMaintenance(customEvent.detail);
    };

    const handleOffline = (e: Event) => {
      const customEvent = e as CustomEvent<boolean>;
      setIsOfflineMode(customEvent.detail);
    };

    const handleAnnouncement = (e: Event) => {
      const customEvent = e as CustomEvent<string>;
      setAnnouncement(customEvent.detail);
    };

    window.addEventListener('study-earn-xp', handleEarnXP);
    window.addEventListener('study-earn-coins', handleEarnCoins);
    window.addEventListener('android-notify', handleNotification);
    window.addEventListener('study-maintenance-toggle', handleMaintenance);
    window.addEventListener('study-offline-toggle', handleOffline);
    window.addEventListener('study-announcement-change', handleAnnouncement);

    return () => {
      window.removeEventListener('study-earn-xp', handleEarnXP);
      window.removeEventListener('study-earn-coins', handleEarnCoins);
      window.removeEventListener('android-notify', handleNotification);
      window.removeEventListener('study-maintenance-toggle', handleMaintenance);
      window.removeEventListener('study-offline-toggle', handleOffline);
      window.removeEventListener('study-announcement-change', handleAnnouncement);
    };
  }, []);

  const triggerNotification = (msg: string) => {
    setSystemNotification(msg);
    // Dismiss after 4 seconds
    setTimeout(() => {
      setSystemNotification(null);
    }, 4000);
  };

  // Callback utilities
  const updateSettings = (newSettings: Partial<AppSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  const updateProfileName = (newName: string) => {
    setProfile(prev => ({ ...prev, name: newName }));
  };

  const handleProfileUpdate = (updatedFields: Partial<StudentProfile>) => {
    setProfile(prev => {
      const next = { ...prev, ...updatedFields };
      localStorage.setItem('study_user_session', JSON.stringify(next));
      return next;
    });
  };

  const handleLogout = () => {
    localStorage.removeItem('study_user_session');
    setIsAuthenticated(false);
    triggerNotification("🔒 Signed out of session safely. See you soon!");
  };

  const handleDeleteAccount = () => {
    localStorage.clear();
    setIsAuthenticated(false);
    setProfile({
      name: 'Zaid Nafees',
      username: 'zaid_nafees',
      bio: 'Quantum physics enthusiast & computer science major. Striving for daily spaced repetition!',
      level: 1,
      xp: 10,
      streak: 1,
      lastActiveDate: new Date().toISOString(),
      studyHours: 0,
      totalQuizzes: 0,
      totalNotes: 0,
      coins: 100,
      avatar: '👨‍🎓',
      badges: []
    });
    triggerNotification("🗑️ Account wiped cleanly from StudyVerse database.");
  };

  // Navigation array defining exactly 5 premium tabs
  const mainTabs = [
    { key: 'home', label: 'Home', icon: Home },
    { key: 'study', label: 'Study', icon: BookOpen },
    { key: 'ai-teacher', label: 'AI Chat', icon: Sparkles },
    { key: 'tasks', label: 'Tasks', icon: CheckSquare },
    { key: 'profile', label: 'Profile', icon: User }
  ] as const;

  const isTabActive = (key: string) => {
    if (key === 'home') return currentTab === 'home';
    if (key === 'ai-teacher') return currentTab === 'ai-teacher';
    if (key === 'tasks') return currentTab === 'tasks';
    if (key === 'profile') return currentTab === 'profile';
    if (key === 'study') {
      return ['study', 'pdf-chat', 'notes', 'mcq', 'flashcards', 'pyq', 'scan', 'focus', 'habits'].includes(currentTab);
    }
    return false;
  };

  // Render active routing view content
  const renderActiveView = () => {
    switch (currentTab) {
      case 'home':
        return <Dashboard onNavigate={(tab) => setCurrentTab(tab)} profile={profile} />;
      case 'study':
        return <StudyHub onNavigate={(tab) => setCurrentTab(tab)} />;
      case 'ai-teacher':
        return <AITeacher />;
      case 'pdf-chat':
        return <PDFChat />;
      case 'notes':
        return <NotesEditor />;
      case 'mcq':
        return <MCQQuiz />;
      case 'flashcards':
        return <FlashcardsView />;
      case 'pyq':
        return <PYQSolver />;
      case 'tasks':
        return <TaskManager />;
      case 'habits':
        return <HabitTracker />;
      case 'focus':
        return <ExamMode />;
      case 'scan':
        return <Scanner />;
      case 'profile':
        return (
          <ProfileDashboard
            profile={profile}
            settings={settings}
            updateSettings={updateSettings}
            updateProfileName={updateProfileName}
            onProfileUpdate={handleProfileUpdate}
            onLogout={handleLogout}
            onDeleteAccount={handleDeleteAccount}
          />
        );
      default:
        return <Dashboard onNavigate={(tab) => setCurrentTab(tab)} profile={profile} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-slate-900 font-sans flex items-center justify-center p-0 md:p-6 select-none overflow-hidden">
      
      {/* Simulation Device Frame Container */}
      <MobileFrame>
        
        {/* Device Viewport Inner Screen */}
        <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#F8FAFC] relative">
          
          {isUnderMaintenance ? (
            /* Highly Polished System Maintenance Screen */
            <div className="flex-1 flex flex-col justify-center items-center p-6 text-center space-y-6 bg-slate-900 text-white animate-fadeIn">
              <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-full text-amber-500 animate-pulse">
                <AlertCircle className="w-12 h-12" />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-black tracking-tight">Cores Undergoing Maintenance</h3>
                <p className="text-xs text-slate-400 max-w-xs mx-auto leading-relaxed font-mono">
                  StudyVerse system nodes are undergoing active Firestore database migrations under DTU Academic Wing instructions.
                </p>
                <div className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl text-[10px] text-indigo-400 font-mono">
                  ERROR_CODE: SYS_DB_LOCK_503
                </div>
              </div>
              <button
                onClick={() => {
                  setIsUnderMaintenance(false);
                  triggerNotification("🔌 Reconnected core terminal servers!");
                }}
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer transition-all animate-bounce"
              >
                Retry Core Connection
              </button>
            </div>
          ) : !isAuthenticated ? (
            /* Interactive Authentication System */
            <AuthManager 
              onAuthSuccess={(newProfile) => {
                setProfile(newProfile);
                setIsAuthenticated(true);
              }} 
            />
          ) : (
            /* Standard Application Viewport */
            <div className="flex-1 flex flex-col overflow-hidden relative">
              
              {/* Dynamic Announcement Banner */}
              {announcement && (
                <div className="bg-indigo-600 text-white text-[10px] py-1.5 px-3 flex justify-between items-center shrink-0 shadow-sm font-semibold select-none z-20">
                  <span className="flex items-center gap-1.5 overflow-hidden text-ellipsis whitespace-nowrap">
                    <span className="font-mono bg-white/20 text-[9px] px-1 py-0.2 rounded">ANNOUNCEMENT</span>
                    <span>{announcement}</span>
                  </span>
                  <button 
                    onClick={() => setAnnouncement('')} 
                    className="p-0.5 hover:bg-white/10 rounded cursor-pointer"
                  >
                    <span className="text-[9px] font-bold">✕</span>
                  </button>
                </div>
              )}

              {/* Simulated Offline mode Warning Indicator */}
              {isOfflineMode && (
                <div className="bg-amber-500 text-white text-[9.5px] py-1 px-3 flex items-center gap-2 shrink-0 select-none z-20 font-bold">
                  <WifiOff className="w-3.5 h-3.5 animate-pulse" />
                  <span>Offline cache simulated. Dynamic sync will pause.</span>
                </div>
              )}

              {/* Active module screen render */}
              <div className="flex-1 flex flex-col overflow-hidden pb-16">
                {renderActiveView()}
              </div>
            </div>
          )}

          {/* Android Ticker notification toast drawer */}
          {systemNotification && (
            <div className="absolute top-12 left-3 right-3 bg-white border border-slate-200/80 text-xs text-slate-800 px-3.5 py-2.5 rounded-2xl shadow-xl z-50 flex items-center gap-2 animate-fadeIn">
              <span className="w-2 h-2 rounded-full bg-indigo-600 animate-ping" />
              <p className="font-semibold flex-1 leading-snug">{systemNotification}</p>
            </div>
          )}
 
          {/* Device Navigation exactly 5 premium tabs tray */}
          {isAuthenticated && !isUnderMaintenance && (
            <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-slate-100/80 px-4 py-2 flex justify-around items-center z-30 shadow-[0_-4px_12px_rgba(0,0,0,0.03)] rounded-t-3xl shrink-0">
              {mainTabs.map(item => {
                const IconComp = item.icon;
                const isSelected = isTabActive(item.key);
                return (
                  <button
                    key={item.key}
                    onClick={() => setCurrentTab(item.key)}
                    className={`flex flex-col items-center gap-1.5 py-1.5 cursor-pointer relative w-16 transition-all duration-300 ${
                      isSelected ? 'text-indigo-600 font-bold scale-105' : 'text-slate-400 hover:text-slate-600'
                    }`}
                    id={`nav-tab-${item.key}`}
                  >
                    <div className={`p-1 rounded-xl transition-all duration-300 ${isSelected ? 'bg-indigo-50' : 'bg-transparent'}`}>
                      <IconComp className={`w-4.5 h-4.5 transition-transform duration-300 ${isSelected ? 'stroke-2 scale-110' : 'stroke-1.5'}`} />
                    </div>
                    <span className="text-[8px] uppercase tracking-wider font-sans font-extrabold whitespace-nowrap">{item.label}</span>
                    
                    {/* Selected indicator slide line */}
                    {isSelected && (
                      <div className="absolute top-0 w-8 h-0.5 bg-indigo-600 rounded-full" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
 
        </div>
 
      </MobileFrame>
 
    </div>
  );
}
