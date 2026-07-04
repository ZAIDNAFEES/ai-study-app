/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Flame, 
  Sparkles, 
  BookOpen, 
  Clock, 
  Scan, 
  HelpCircle, 
  FileText, 
  Calendar, 
  Trophy, 
  ArrowRight, 
  Brain, 
  Zap, 
  Search, 
  Bell, 
  Play, 
  Pause, 
  CheckCircle, 
  Target,
  PenTool,
  ClipboardList,
  Layers,
  GraduationCap,
  X,
  Volume2,
  Award,
  ChevronDown,
  ChevronUp,
  Info,
  Gift,
  Star
} from 'lucide-react';
import { StudentProfile } from '../types';

interface DashboardProps {
  profile: StudentProfile;
  onNavigate: (tab: 'home' | 'study' | 'ai-teacher' | 'pdf-chat' | 'notes' | 'mcq' | 'flashcards' | 'pyq' | 'tasks' | 'habits' | 'focus' | 'scan' | 'profile') => void;
}

const getRankName = (level: number) => {
  if (level <= 1) return 'Novice Sage 📜';
  if (level === 2) return 'Thought Explorer 🗺️';
  if (level === 3) return 'Knowledge Seeker 🧠';
  if (level === 4) return 'Quantum Scholar 🌌';
  if (level === 5) return 'Syllabus Titan ⚡';
  return 'Supreme Archmage 🧙‍♂️';
};

const playSound = (type: 'check-in' | 'success' | 'level-up') => {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    
    if (type === 'check-in') {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      osc1.type = 'sine';
      osc2.type = 'triangle';
      
      osc1.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
      osc1.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1); // E5
      
      osc2.frequency.setValueAtTime(523.25 * 2, ctx.currentTime);
      osc2.frequency.setValueAtTime(659.25 * 2, ctx.currentTime + 0.1);
      
      gainNode.gain.setValueAtTime(0.12, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
      
      osc1.connect(gainNode);
      osc2.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      osc1.start();
      osc2.start();
      osc1.stop(ctx.currentTime + 0.35);
      osc2.stop(ctx.currentTime + 0.35);
    } else if (type === 'success') {
      const notes = [523.25, 659.25, 783.99, 1046.50];
      notes.forEach((freq, index) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.1, ctx.currentTime + index * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + index * 0.08 + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + index * 0.08);
        osc.stop(ctx.currentTime + index * 0.08 + 0.2);
      });
    } else if (type === 'level-up') {
      const chords = [261.63, 329.63, 392.00, 523.25];
      chords.forEach((freq) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.06, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.8);
      });
    }
  } catch (e) {
    console.warn("Audio Context blocked:", e);
  }
};

export default function Dashboard({ profile, onNavigate }: DashboardProps) {
  // 0. Gamification States
  const [isPerksOpen, setIsPerksOpen] = useState(false);
  const [hasCheckedIn, setHasCheckedIn] = useState(() => {
    try {
      return localStorage.getItem('study_daily_checkin') === new Date().toDateString();
    } catch {
      return false;
    }
  });
  const [floatingCoins, setFloatingCoins] = useState<Array<{ id: string; x: number; y: number; text: string }>>([]);

  // 1. Search Panel States
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // 2. Study Session Timer States
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);

  // 3. Today's Goal States
  const [goals, setGoals] = useState([
    { id: 'g1', text: 'Revise 10 memory cards', completed: false, xpReward: 20 },
    { id: 'g2', text: 'Complete Math Quiz Simulator', completed: false, xpReward: 35 },
    { id: 'g3', text: 'Log 25 minutes Pomodoro focus', completed: true, xpReward: 15 }
  ]);

  // 4. Notification States
  const [isBellOpen, setIsBellOpen] = useState(false);
  const notificationsList = [
    { id: 'n1', text: '🔥 Level 4 Milestone! You unlocked Midnight Oil badge.', time: '2h ago' },
    { id: 'n2', text: '📅 Graphics Midterm exam is in exactly 7 days.', time: '1d ago' },
    { id: 'n3', text: '🧠 Spaced recall deck has 5 cards ready for revision.', time: '2d ago' }
  ];

  const triggerNotification = (msg: string) => {
    window.dispatchEvent(new CustomEvent('android-notify', { detail: msg }));
  };

  // Live Timer Countdown Hook
  useEffect(() => {
    let interval: any = null;
    if (isTimerRunning) {
      interval = setInterval(() => {
        setTimerSeconds(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning]);

  const handleToggleTimer = () => {
    if (!isTimerRunning) {
      setIsTimerRunning(true);
      triggerNotification("⏱️ Study stopwatch started! Focus active.");
    } else {
      setIsTimerRunning(false);
      triggerNotification("⏱️ Study stopwatch paused.");
    }
  };

  const handleFinishTimer = () => {
    setIsTimerRunning(false);
    const completedMins = Math.floor(timerSeconds / 60);
    const xpReward = Math.max(5, completedMins * 10 + 10);
    const coinsReward = Math.max(2, completedMins * 2 + 5);
    
    setTimerSeconds(0);
    
    // Earn reward
    window.dispatchEvent(new CustomEvent('study-earn-xp', { detail: { xp: xpReward } }));
    window.dispatchEvent(new CustomEvent('study-earn-coins', { detail: { coins: coinsReward } }));
    playSound('level-up');
    triggerNotification(`🎉 Study Session Ended! Earned +${xpReward} XP & +${coinsReward} Coins!`);
  };

  const formatTimer = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // Toggle Goal status
  const handleToggleGoal = (id: string) => {
    setGoals(prev => prev.map(g => {
      if (g.id === id) {
        const nextState = !g.completed;
        if (nextState) {
          window.dispatchEvent(new CustomEvent('study-earn-xp', { detail: { xp: g.xpReward } }));
          playSound('success');
          triggerNotification(`🎯 Goal Achieved! +${g.xpReward} XP awarded.`);
        }
        return { ...g, completed: nextState };
      }
      return g;
    }));
  };

  // Calculate Goal completion percentage
  const goalPercentage = Math.round((goals.filter(g => g.completed).length / goals.length) * 100);

  // Global Search Database for Search panel
  const searchDB = [
    { type: 'Note', title: 'Newtonian Physics & Derivatives', desc: 'Newtonian Mechanics, derivatives calculations, forces equations solver', tab: 'notes' },
    { type: 'Note', title: 'Active Recall Intervals', desc: 'Chapter notes about spaced repetition Day 1, 3, 7 memorization schedules', tab: 'notes' },
    { type: 'PDF', title: 'Cellular_Biology_Module_1.pdf', desc: 'Eukaryotic cells nucleus membrane and citric Krebs cycle ATP', tab: 'pdf-chat' },
    { type: 'PDF', title: 'Quantum_Physics_Vol_2.pdf', desc: 'Schrodingers wave particle duality and uncertainty principles', tab: 'pdf-chat' },
    { type: 'Task', title: 'Review Electromagnetism Formula Sheet', desc: 'Prepare study notes before midterm exams', tab: 'tasks' },
    { type: 'AI Chat', title: 'Explain black holes using a metaphor', desc: 'ELI5 metaphor: bowling ball on a trampoline fabric', tab: 'ai-teacher' }
  ];

  const filteredSearchResults = searchDB.filter(item => 
    item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.desc.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex-1 flex flex-col bg-[#F8FAFC] overflow-y-auto px-4 py-5 space-y-5 scrollbar-thin pb-24 text-slate-800">
      
      {/* 1. TOP PREMIUM BAR: User, Streak, Coins, Bell */}
      <div className="flex justify-between items-center bg-white border border-slate-200/60 p-4 rounded-3xl shadow-sm">
        
        {/* User Profile Avatar block */}
        <div className="flex items-center gap-2.5">
          <div 
            onClick={() => onNavigate('profile')}
            className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-indigo-700 flex items-center justify-center text-xl cursor-pointer shadow-md select-none border-2 border-white"
          >
            {profile.avatar}
          </div>
          <div>
            <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">Play Store Scholar</span>
            <h3 className="text-xs font-black text-slate-800 leading-none mt-0.5">{profile.name}</h3>
          </div>
        </div>

        {/* Dynamic Streak, Coins, Notifications */}
        <div className="flex items-center gap-2">
          
          {/* Dynamic Coins */}
          <div className="bg-amber-50 border border-amber-200 px-2.5 py-1.5 rounded-xl flex items-center gap-1">
            <span className="text-xs">🪙</span>
            <span className="text-[10px] font-black text-amber-800 font-mono">{profile.coins || 240}</span>
          </div>

          {/* Study Streak */}
          <button 
            onClick={() => triggerNotification("🔥 Continuous Streak: Study every day to claim double multipliers!")}
            className="bg-orange-50 border border-orange-200 px-2.5 py-1.5 rounded-xl flex items-center gap-1 cursor-pointer transition-transform active:scale-95"
          >
            <Flame className="w-3.5 h-3.5 text-orange-500 fill-orange-500 animate-pulse" />
            <span className="text-[10px] font-black text-orange-800 font-mono">{profile.streak || 5}D</span>
          </button>

          {/* Notification bell panel triggers */}
          <div className="relative">
            <button 
              onClick={() => setIsBellOpen(!isBellOpen)}
              className="p-1.5 bg-slate-50 border border-slate-200/60 text-slate-600 rounded-xl hover:bg-slate-100 active:scale-90 transition-all cursor-pointer relative"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-0 right-0 w-2 h-2 bg-rose-500 rounded-full border-2 border-white animate-ping" />
            </button>

            {/* Notification Drawer Popover overlay */}
            {isBellOpen && (
              <div className="absolute right-0 mt-2.5 w-60 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 p-3 space-y-2">
                <div className="flex justify-between items-center pb-1.5 border-b border-slate-100">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">ALERTS</span>
                  <button onClick={() => setIsBellOpen(false)} className="text-slate-400 hover:text-slate-600">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {notificationsList.map(n => (
                    <div key={n.id} className="text-[9.5px] leading-relaxed p-2 bg-slate-50 border border-slate-100 rounded-xl">
                      <p className="font-semibold text-slate-800">{n.text}</p>
                      <span className="text-[8px] font-mono text-slate-400 mt-1 block">{n.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

        </div>

      </div>

      {/* 2. DYNAMIC GOAL & XP progress tracking bar */}
      <div className="bg-gradient-to-tr from-slate-900 via-indigo-950 to-slate-900 p-5 rounded-[2.2rem] text-white relative overflow-hidden shadow-xl border border-indigo-500/30 space-y-4 shadow-indigo-950/20">
        
        {/* Particle / Coin burst render layer */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-20">
          {floatingCoins.map(coin => (
            <div
              key={coin.id}
              className="absolute text-xs font-black text-amber-300 font-mono animate-floatUp select-none pointer-events-none drop-shadow-md bg-slate-900/60 backdrop-blur-sm px-1.5 py-0.5 rounded-lg border border-amber-400/20"
              style={{
                left: `${coin.x}px`,
                top: `${coin.y}px`,
              }}
            >
              {coin.text}
            </div>
          ))}
        </div>

        {/* Level badge header */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Elegant Medallion Circle */}
            <button 
              onClick={(e) => {
                playSound('success');
                setIsPerksOpen(!isPerksOpen);
              }}
              className="w-12 h-12 rounded-full bg-gradient-to-tr from-amber-400 via-yellow-500 to-amber-600 flex items-center justify-center text-xl cursor-pointer shadow-lg active:scale-95 transition-all relative group select-none hover:rotate-6 border-2 border-amber-200"
              title="Click to view Rank Perks!"
            >
              <Award className="w-6 h-6 text-slate-900 animate-pulse group-hover:scale-110 transition-transform" />
              <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-slate-900 text-[10px] font-black font-mono flex items-center justify-center text-amber-400 border border-amber-400">
                {profile.level}
              </div>
            </button>
            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5">
                <span className="text-[9px] uppercase font-black tracking-wider text-amber-400 flex items-center gap-0.5">
                  <Star className="w-2.5 h-2.5 fill-current" /> {getRankName(profile.level)}
                </span>
              </div>
              <h2 className="text-sm font-black tracking-tight text-white flex items-center gap-1">
                Active Scholar Milestone
              </h2>
            </div>
          </div>
          <button 
            onClick={() => setIsPerksOpen(!isPerksOpen)}
            className="p-2 bg-white/10 hover:bg-white/15 active:scale-90 text-indigo-200 rounded-xl transition-all cursor-pointer border border-white/5"
          >
            {isPerksOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>

        {/* Dynamic XP Gauge Bar */}
        <div className="relative z-10 space-y-1.5 bg-white/5 border border-white/10 p-3 rounded-2xl">
          <div className="flex justify-between items-center text-[10px] font-bold text-indigo-200 font-mono">
            <span className="flex items-center gap-1">
              <Trophy className="w-3 h-3 text-amber-400" /> NEXT: LEVEL {profile.level + 1}
            </span>
            <span className="bg-indigo-500/20 px-1.5 py-0.5 rounded text-[9px] text-indigo-300 font-bold">
              {profile.xp % 100} / 100 XP
            </span>
          </div>
          <div className="w-full h-3 bg-slate-950/40 rounded-full overflow-hidden border border-white/10 relative p-0.5">
            <div 
              className="h-full bg-gradient-to-r from-emerald-400 via-teal-300 to-indigo-400 transition-all duration-500 rounded-full relative shadow-inner"
              style={{ width: `${profile.xp % 100}%` }}
            >
              <span className="absolute right-0 top-0 bottom-0 w-1.5 bg-white shadow-md animate-pulse rounded-full" />
            </div>
          </div>
        </div>

        {/* Perks & Rank Unlocks Panel (Expandable) */}
        {isPerksOpen && (
          <div className="relative z-10 bg-slate-950/40 border border-indigo-500/20 p-3.5 rounded-2xl space-y-2.5 animate-fadeIn">
            <div className="flex items-center gap-1.5 pb-1 border-b border-white/10">
              <Info className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-[10px] font-black text-slate-200 uppercase tracking-wider">Level {profile.level} Unlocked Perks</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[9.5px]">
              <div className="p-2 bg-white/5 rounded-xl border border-white/5">
                <span className="font-extrabold text-amber-400 block mb-0.5">🔥 1.25x Streak Boost</span>
                <p className="text-slate-450">Earn multipliers on everyday continuous study.</p>
              </div>
              <div className="p-2 bg-white/5 rounded-xl border border-white/5">
                <span className="font-extrabold text-indigo-400 block mb-0.5">🤖 AI Advanced Tutor</span>
                <p className="text-slate-455">Full voice synth & conceptual notebook OCR.</p>
              </div>
              <div className="p-2 bg-white/5 rounded-xl border border-white/5 col-span-2">
                <span className="font-extrabold text-emerald-400 block mb-0.5">🪙 Gamified Store Perks</span>
                <p className="text-slate-455">Buy custom profile skins, background alarms & rare badges.</p>
              </div>
            </div>
          </div>
        )}

        {/* Daily Scholar Reward Check-in */}
        <div className="relative z-10">
          {hasCheckedIn ? (
            <div className="bg-emerald-500/10 border border-emerald-500/30 p-3 rounded-2xl flex items-center justify-between text-emerald-300">
              <div className="flex items-center gap-2">
                <Gift className="w-4 h-4 text-emerald-400" />
                <span className="text-[10px] font-black uppercase tracking-wider">Daily Scholar Booster Claimed</span>
              </div>
              <span className="text-[9px] font-mono font-bold bg-emerald-500/20 px-2 py-0.5 rounded-lg text-emerald-400">
                READY TOMORROW
              </span>
            </div>
          ) : (
            <button
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;

                // Create and trigger coin particles
                const newCoins = Array.from({ length: 4 }).map((_, i) => ({
                  id: `coin-${Date.now()}-${i}`,
                  x: x + (Math.random() * 80 - 40),
                  y: y - (Math.random() * 30 + 10),
                  text: Math.random() > 0.5 ? '🪙 +15 Coins' : '✨ +20 XP'
                }));

                setFloatingCoins(prev => [...prev, ...newCoins]);
                playSound('check-in');
                setHasCheckedIn(true);
                try {
                  localStorage.setItem('study_daily_checkin', new Date().toDateString());
                } catch {}

                // Dispatch event actions
                window.dispatchEvent(new CustomEvent('study-earn-xp', { detail: { xp: 20 } }));
                window.dispatchEvent(new CustomEvent('study-earn-coins', { detail: { coins: 15 } }));
                triggerNotification("🎁 Claimed Daily Study Reward! +20 XP & +15 Coins added.");

                setTimeout(() => {
                  setFloatingCoins(prev => prev.filter(c => !newCoins.some(nc => nc.id === c.id)));
                }, 1200);
              }}
              className="w-full relative overflow-hidden bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 border border-amber-400 text-slate-900 font-black text-[10px] uppercase tracking-wider py-3 px-4 rounded-2xl shadow-lg active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1.5 animate-pulse"
            >
              <Gift className="w-3.5 h-3.5" />
              <span>CLAIM DAILY SCHOLAR REWARD (+20 XP, +15 COINS)</span>
            </button>
          )}
        </div>

        {/* Today's Goal Tracker card */}
        <div className="relative z-10 bg-white/5 border border-white/10 p-3.5 rounded-2xl space-y-2.5">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-1.5">
              <Target className="w-4 h-4 text-emerald-400 animate-pulse" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-200">Daily Quest Tracker</span>
            </div>
            <span className="text-[10px] font-black text-emerald-400 font-mono">{goalPercentage}% COMPLETE</span>
          </div>

          <div className="space-y-1.5">
            {goals.map(g => (
              <button
                key={g.id}
                onClick={() => handleToggleGoal(g.id)}
                className="w-full flex items-center justify-between bg-white/5 hover:bg-white/10 border border-white/5 p-2 rounded-xl text-left cursor-pointer transition-all"
              >
                <span className={`text-[10px] font-semibold tracking-wide ${g.completed ? 'line-through text-slate-400' : 'text-slate-100'}`}>
                  • {g.text}
                </span>
                <span className={`text-[8px] font-extrabold px-1.5 py-0.5 rounded ${g.completed ? 'bg-emerald-500/20 text-emerald-400' : 'bg-indigo-500/20 text-indigo-300'}`}>
                  {g.completed ? 'DONE' : `+${g.xpReward} XP`}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Background gradient design details */}
        <div className="absolute top-[-30px] right-[-30px] w-36 h-36 bg-emerald-500/10 rounded-full blur-2xl animate-pulse" />
        <div className="absolute bottom-[-30px] left-[-30px] w-36 h-36 bg-indigo-500/10 rounded-full blur-2xl" />
      </div>

      {/* 3. LIVE STUDY TIMER stopwatch session widget */}
      <div className="bg-white border border-slate-200/80 p-4 rounded-3xl shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`p-3 rounded-2xl ${isTimerRunning ? 'bg-rose-50 text-rose-600 animate-pulse' : 'bg-slate-50 border border-slate-200 text-slate-500'}`}>
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Live Focus Stopwatch</h4>
            <div className="text-base font-black font-mono text-slate-800 leading-none mt-1">
              {formatTimer(timerSeconds)}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={handleToggleTimer}
            className={`px-3 py-1.5 rounded-xl font-bold text-[10px] uppercase transition-all shadow-md flex items-center gap-1 cursor-pointer ${
              isTimerRunning 
                ? 'bg-rose-50 border border-rose-100 text-rose-600 hover:bg-rose-100 active:scale-95' 
                : 'bg-indigo-600 text-white hover:bg-indigo-500 active:scale-95 shadow-indigo-100'
            }`}
          >
            {isTimerRunning ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
            <span>{isTimerRunning ? 'PAUSE' : 'START'}</span>
          </button>
          
          {timerSeconds > 0 && (
            <button
              onClick={handleFinishTimer}
              className="bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-bold text-[10px] px-3 py-1.5 rounded-xl cursor-pointer transition-all shadow-md shadow-emerald-100"
            >
              FINISH
            </button>
          )}
        </div>
      </div>

      {/* 4. ROUNDED GLOBAL SEARCH BAR */}
      <div className="relative">
        <button
          onClick={() => setIsSearchOpen(true)}
          className="w-full flex items-center gap-2.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-slate-400 text-xs text-left cursor-pointer shadow-sm focus:outline-none transition-all"
        >
          <Search className="w-4 h-4 text-indigo-500" />
          <span className="font-semibold text-slate-450">Search notes, pdfs, tasks, chats...</span>
        </button>

        {/* Global Search Interactive Full Modal overlay */}
        {isSearchOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex justify-center items-start p-4">
            <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden mt-10 animate-scaleUp">
              
              {/* Search Modal Toolbar header */}
              <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center gap-2.5">
                <Search className="w-4 h-4 text-indigo-600" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Type any keywords to search..."
                  className="flex-1 bg-transparent text-xs text-slate-800 placeholder-slate-400 focus:outline-none h-7"
                  autoFocus
                />
                <button 
                  onClick={() => {
                    setIsSearchOpen(false);
                    setSearchQuery('');
                  }} 
                  className="p-1 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Instant Search Results Panel */}
              <div className="p-3.5 space-y-2 max-h-[350px] overflow-y-auto">
                <div className="text-[9px] font-black tracking-widest text-slate-400 uppercase">Search Results ({filteredSearchResults.length})</div>
                
                {filteredSearchResults.length > 0 ? (
                  filteredSearchResults.map((res, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        onNavigate(res.tab as any);
                        setIsSearchOpen(false);
                        setSearchQuery('');
                        triggerNotification(`📂 Navigated to result: "${res.title}"`);
                      }}
                      className="w-full text-left p-3 rounded-2xl border border-slate-150 bg-white hover:border-indigo-300 hover:bg-indigo-50/20 cursor-pointer transition-all flex items-start gap-2.5"
                    >
                      <span className="text-xs shrink-0 bg-slate-100 border border-slate-200 font-mono font-bold text-indigo-600 px-1.5 py-0.5 rounded">
                        {res.type}
                      </span>
                      <div>
                        <h4 className="text-[10.5px] font-extrabold text-slate-800 truncate max-w-[200px]">{res.title}</h4>
                        <p className="text-[9px] text-slate-450 line-clamp-1 mt-0.5">{res.desc}</p>
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="text-center py-6 text-[10px] text-slate-400 font-semibold uppercase">No records found matching query</div>
                )}
              </div>

            </div>
          </div>
        )}
      </div>

      {/* 5. QUICK ACCESS GRADIENT LAUNCH CARDS BELOW */}
      <div className="space-y-3">
        <div className="flex justify-between items-center px-1">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Syllabus Launchpad</h3>
          <button 
            onClick={() => onNavigate('study')}
            className="text-[10px] text-indigo-600 font-bold hover:underline cursor-pointer flex items-center gap-0.5"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3">
          
          {/* A. AI TEACHER CHAT */}
          <button
            onClick={() => onNavigate('ai-teacher')}
            className="group w-full text-left bg-white border border-slate-200/60 p-4 rounded-[2rem] hover:border-indigo-300 hover:shadow-md transition-all active:scale-[0.99] shadow-sm relative overflow-hidden flex items-start gap-4 cursor-pointer"
          >
            <div className="p-3.5 bg-gradient-to-tr from-violet-600 to-indigo-700 text-white rounded-2xl shadow-md shrink-0">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div className="flex-1 space-y-1">
              <div className="flex justify-between items-center">
                <h4 className="text-xs font-black text-slate-800">AI Teacher Conversation</h4>
                <span className="text-[8px] font-black tracking-widest font-mono text-indigo-600 bg-indigo-50 border border-indigo-100 px-1.5 py-0.5 rounded">HERO MODULE</span>
              </div>
              <p className="text-[10px] text-slate-450 leading-relaxed font-medium">Explain complex syllabus concepts, resolve math doubts, code array filters, speak voice output.</p>
            </div>
            <div className="absolute right-[-10px] bottom-[-10px] text-indigo-500/5 group-hover:scale-110 transition-transform">
              <Brain className="w-20 h-20" />
            </div>
          </button>

          {/* B. PDF CHAT ASSISTANT */}
          <button
            onClick={() => onNavigate('pdf-chat')}
            className="group w-full text-left bg-white border border-slate-200/60 p-4 rounded-[2rem] hover:border-indigo-300 hover:shadow-md transition-all active:scale-[0.99] shadow-sm relative overflow-hidden flex items-start gap-4 cursor-pointer"
          >
            <div className="p-3.5 bg-gradient-to-tr from-blue-500 to-cyan-600 text-white rounded-2xl shadow-md shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div className="flex-1 space-y-1">
              <div className="flex justify-between items-center">
                <h4 className="text-xs font-black text-slate-800">PDF Chat Assistant</h4>
                <span className="text-[8px] font-black tracking-widest font-mono text-cyan-600 bg-cyan-50 border border-cyan-100 px-1.5 py-0.5 rounded">DOCUMENT</span>
              </div>
              <p className="text-[10px] text-slate-450 leading-relaxed font-medium">Interactive textbook uploads, automatic summaries, generate active memory cards and revision notes.</p>
            </div>
            <div className="absolute right-[-10px] bottom-[-10px] text-cyan-500/5 group-hover:scale-110 transition-transform">
              <FileText className="w-20 h-20" />
            </div>
          </button>

          {/* C. SCANNER */}
          <button
            onClick={() => onNavigate('scan')}
            className="group w-full text-left bg-white border border-slate-200/60 p-4 rounded-[2rem] hover:border-indigo-300 hover:shadow-md transition-all active:scale-[0.99] shadow-sm relative overflow-hidden flex items-start gap-4 cursor-pointer"
          >
            <div className="p-3.5 bg-gradient-to-tr from-pink-500 to-rose-600 text-white rounded-2xl shadow-md shrink-0">
              <Scan className="w-5 h-5" />
            </div>
            <div className="flex-1 space-y-1">
              <div className="flex justify-between items-center">
                <h4 className="text-xs font-black text-slate-800">Handwriting Snapshot OCR</h4>
                <span className="text-[8px] font-black tracking-widest font-mono text-pink-600 bg-pink-50 border border-pink-100 px-1.5 py-0.5 rounded">CAMERA</span>
              </div>
              <p className="text-[10px] text-slate-450 leading-relaxed font-medium">Scan handwritten notebook diagrams or formulas to convert images into structured smart study pages.</p>
            </div>
            <div className="absolute right-[-10px] bottom-[-10px] text-pink-500/5 group-hover:scale-110 transition-transform">
              <Scan className="w-20 h-20" />
            </div>
          </button>

          {/* D. MCQ GENERATOR */}
          <button
            onClick={() => onNavigate('mcq')}
            className="group w-full text-left bg-white border border-slate-200/60 p-4 rounded-[2rem] hover:border-indigo-300 hover:shadow-md transition-all active:scale-[0.99] shadow-sm relative overflow-hidden flex items-start gap-4 cursor-pointer"
          >
            <div className="p-3.5 bg-gradient-to-tr from-emerald-500 to-teal-600 text-white rounded-2xl shadow-md shrink-0">
              <ClipboardList className="w-5 h-5" />
            </div>
            <div className="flex-1 space-y-1">
              <div className="flex justify-between items-center">
                <h4 className="text-xs font-black text-slate-800">MCQ Timed Simulator</h4>
                <span className="text-[8px] font-black tracking-widest font-mono text-emerald-600 bg-emerald-50 border border-emerald-100 px-1.5 py-0.5 rounded">GRADED</span>
              </div>
              <p className="text-[10px] text-slate-450 leading-relaxed font-medium">Create customized exams, set timed timers, and practice negative marking penalties with solutions.</p>
            </div>
            <div className="absolute right-[-10px] bottom-[-10px] text-emerald-500/5 group-hover:scale-110 transition-transform">
              <ClipboardList className="w-20 h-20" />
            </div>
          </button>

          {/* E. FLASHCARDS */}
          <button
            onClick={() => onNavigate('flashcards')}
            className="group w-full text-left bg-white border border-slate-200/60 p-4 rounded-[2rem] hover:border-indigo-300 hover:shadow-md transition-all active:scale-[0.99] shadow-sm relative overflow-hidden flex items-start gap-4 cursor-pointer"
          >
            <div className="p-3.5 bg-gradient-to-tr from-purple-500 to-fuchsia-600 text-white rounded-2xl shadow-md shrink-0">
              <Layers className="w-5 h-5" />
            </div>
            <div className="flex-1 space-y-1">
              <div className="flex justify-between items-center">
                <h4 className="text-xs font-black text-slate-800">Spaced Memory Cards</h4>
                <span className="text-[8px] font-black tracking-widest font-mono text-purple-600 bg-purple-50 border border-purple-100 px-1.5 py-0.5 rounded">RECALL</span>
              </div>
              <p className="text-[10px] text-slate-450 leading-relaxed font-medium">Build spacing repetition cards with 3D double-sided flipping. Reschedule based on ease rating.</p>
            </div>
            <div className="absolute right-[-10px] bottom-[-10px] text-purple-500/5 group-hover:scale-110 transition-transform">
              <Layers className="w-20 h-20" />
            </div>
          </button>

          {/* F. NOTEBOOK EDITOR */}
          <button
            onClick={() => onNavigate('notes')}
            className="group w-full text-left bg-white border border-slate-200/60 p-4 rounded-[2rem] hover:border-indigo-300 hover:shadow-md transition-all active:scale-[0.99] shadow-sm relative overflow-hidden flex items-start gap-4 cursor-pointer"
          >
            <div className="p-3.5 bg-gradient-to-tr from-violet-500 to-purple-600 text-white rounded-2xl shadow-md shrink-0">
              <PenTool className="w-5 h-5" />
            </div>
            <div className="flex-1 space-y-1">
              <div className="flex justify-between items-center">
                <h4 className="text-xs font-black text-slate-800">Rich Text Notebooks</h4>
                <span className="text-[8px] font-black tracking-widest font-mono text-violet-600 bg-violet-50 border border-violet-100 px-1.5 py-0.5 rounded">EDITOR</span>
              </div>
              <p className="text-[10px] text-slate-450 leading-relaxed font-medium">Folders, tags filtering, canvas drawing pads, offline support, and saved lecture voice memo records.</p>
            </div>
            <div className="absolute right-[-10px] bottom-[-10px] text-violet-500/5 group-hover:scale-110 transition-transform">
              <PenTool className="w-20 h-20" />
            </div>
          </button>

          {/* G. UNIVERSITY PYQs & EXAM COUNTDOWNS */}
          <button
            onClick={() => onNavigate('pyq')}
            className="group w-full text-left bg-white border border-slate-200/60 p-4 rounded-[2rem] hover:border-indigo-300 hover:shadow-md transition-all active:scale-[0.99] shadow-sm relative overflow-hidden flex items-start gap-4 cursor-pointer"
          >
            <div className="p-3.5 bg-gradient-to-tr from-amber-500 to-orange-600 text-white rounded-2xl shadow-md shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div className="flex-1 space-y-1">
              <div className="flex justify-between items-center">
                <h4 className="text-xs font-black text-slate-800">University PYQ Solver</h4>
                <span className="text-[8px] font-black tracking-widest font-mono text-orange-600 bg-orange-50 border border-orange-100 px-1.5 py-0.5 rounded">PREPARATION</span>
              </div>
              <p className="text-[10px] text-slate-450 leading-relaxed font-medium">Review past years university test questions with comprehensive verified step-by-step solutions.</p>
            </div>
            <div className="absolute right-[-10px] bottom-[-10px] text-orange-500/5 group-hover:scale-110 transition-transform">
              <GraduationCap className="w-20 h-20" />
            </div>
          </button>

        </div>
      </div>

    </div>
  );
}
