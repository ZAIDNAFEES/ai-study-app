/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Award, Flame, Calendar, Plus, CheckCircle, Clock, Zap, Star, Sparkles, Trophy, Trash2 } from 'lucide-react';
import { Habit } from '../types';

export default function HabitTracker() {
  const [habits, setHabits] = useState<Habit[]>([
    { id: 'hab-1', title: 'Complete 2 Pomodoro sessions', streak: 4, completions: ['2026-06-29', '2026-06-30', '2026-07-01', '2026-07-02'], goal: 'daily', target: 2 },
    { id: 'hab-2', title: 'Revise 5 vocabulary cards', streak: 7, completions: ['2026-06-27', '2026-06-28', '2026-06-29', '2026-06-30', '2026-07-01', '2026-07-02', '2026-07-03'], goal: 'daily', target: 1 },
    { id: 'hab-3', title: 'Resolve 1 university PYQ', streak: 1, completions: ['2026-07-03'], goal: 'weekly', target: 3 }
  ]);

  const [newTitle, setNewTitle] = useState('');
  const [newGoal, setNewGoal] = useState<'daily' | 'weekly'>('daily');

  // Simulated week dates for completions (July 2026 current week)
  const weekDays = [
    { label: 'Mon', date: '2026-06-29' },
    { label: 'Tue', date: '2026-06-30' },
    { label: 'Wed', date: '2026-07-01' },
    { label: 'Thu', date: '2026-07-02' },
    { label: 'Fri', date: '2026-07-03' }, // Today!
    { label: 'Sat', date: '2026-07-04' },
    { label: 'Sun', date: '2026-07-05' }
  ];

  const triggerNotification = (msg: string) => {
    window.dispatchEvent(new CustomEvent('android-notify', { detail: msg }));
  };

  const handleCreateHabit = () => {
    if (!newTitle.trim()) {
      triggerNotification("⚠️ Please enter a habit title!");
      return;
    }

    const newHab: Habit = {
      id: 'hab-' + Date.now(),
      title: newTitle,
      streak: 0,
      completions: [],
      goal: newGoal,
      target: newGoal === 'daily' ? 1 : 3
    };

    setHabits(prev => [newHab, ...prev]);
    setNewTitle('');
    triggerNotification(`🌸 Habit active: "${newHab.title}"`);
  };

  // Toggle habit completions for a specific date
  const handleToggleCompletion = (id: string, dateStr: string) => {
    setHabits(prev => prev.map(h => {
      if (h.id === id) {
        const index = h.completions.indexOf(dateStr);
        let updatedCompletions = [...h.completions];
        let nextStreak = h.streak;

        if (index > -1) {
          // Remove completion
          updatedCompletions.splice(index, 1);
          nextStreak = Math.max(0, h.streak - 1);
          triggerNotification("↩️ Habit completion checked off");
        } else {
          // Add completion
          updatedCompletions.push(dateStr);
          nextStreak = h.streak + 1;
          triggerNotification(`🔥 Habit accomplished! Streak: ${nextStreak} days (+5 XP)`);
          
          // Award XP directly to user stats
          window.dispatchEvent(new CustomEvent('study-earn-xp', { detail: { xp: 5 } }));
        }

        return { ...h, completions: updatedCompletions, streak: nextStreak };
      }
      return h;
    }));
  };

  const handleDeleteHabit = (id: string) => {
    setHabits(prev => prev.filter(h => h.id !== id));
    triggerNotification("🗑️ Habit deactivated!");
  };

  // Calculate overall metrics (average completions)
  const totalCompletionsThisWeek = habits.reduce((acc, h) => {
    const weekComps = h.completions.filter(c => weekDays.some(w => w.date === c));
    return acc + weekComps.length;
  }, 0);

  const maxPossibleThisWeek = habits.length * 7;
  const completionPercentage = maxPossibleThisWeek > 0 
    ? Math.round((totalCompletionsThisWeek / maxPossibleThisWeek) * 100) 
    : 0;

  return (
    <div className="flex-1 flex flex-col bg-[#F8FAFC] overflow-hidden pb-20">
      
      {/* Top Header */}
      <div className="p-3 bg-white border-b border-slate-100 flex justify-between items-center shrink-0 shadow-sm">
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-indigo-600" />
          <span className="text-xs font-bold text-slate-800">Habit Streaks Tracker</span>
        </div>
        <span className="text-[10px] font-mono text-slate-500 bg-slate-50 border border-slate-150 px-2 py-1 rounded-lg">Week 27</span>
      </div>

      {/* Scrollable workspace */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5 scrollbar-thin">
        
        {/* SVG Radial Completion Gauge */}
        <div className="bg-white border border-slate-200 p-4 rounded-2xl flex items-center justify-between gap-4 shadow-sm">
          <div className="space-y-1 flex-1">
            <h3 className="text-xs font-extrabold text-slate-800">Syllabus Habits Summary</h3>
            <p className="text-[9px] text-slate-400 leading-relaxed">You earned +35 XP this week. Keep up the consistency!</p>
            <div className="flex items-center gap-1.5 pt-1.5">
              <Flame className="w-4 h-4 text-amber-500 fill-amber-500 animate-pulse" />
              <span className="text-[11px] font-bold text-amber-600">Perfect streak: 7 Days</span>
            </div>
          </div>

          {/* Glowing Radial Ring using native SVG */}
          <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="32"
                cy="32"
                r="26"
                stroke="#F1F5F9"
                strokeWidth="4"
                fill="transparent"
              />
              <circle
                cx="32"
                cy="32"
                r="26"
                stroke="#4f46e5"
                strokeWidth="4"
                fill="transparent"
                strokeDasharray={`${2 * Math.PI * 26}`}
                strokeDashoffset={`${2 * Math.PI * 26 * (1 - completionPercentage / 100)}`}
                className="transition-all duration-500"
              />
            </svg>
            <span className="absolute text-[11px] font-mono font-black text-slate-800">{completionPercentage}%</span>
          </div>
        </div>

        {/* Create Habit Form */}
        <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-sm space-y-3.5">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Configure Habit Goal</span>
            <span className="text-[9px] font-mono text-indigo-600 font-bold uppercase">{newGoal} GOALS</span>
          </div>

          <div className="space-y-3">
            <input
              type="text"
              placeholder="e.g. Solve 5 Spaced Repetition cards"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
            />

            <div className="flex gap-2">
              <div className="flex-1 flex bg-slate-50 border border-slate-200 p-1 rounded-xl">
                {(['daily', 'weekly'] as const).map(goal => (
                  <button
                    key={goal}
                    onClick={() => setNewGoal(goal)}
                    className={`flex-1 py-1 text-[9px] font-bold rounded-lg uppercase transition-all cursor-pointer ${
                      newGoal === goal
                        ? 'bg-white border border-indigo-100 text-indigo-600 shadow-sm'
                        : 'text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    {goal}
                  </button>
                ))}
              </div>

              <button
                onClick={handleCreateHabit}
                className="bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-xs font-bold text-white px-5 py-2 rounded-xl transition-all shadow-md shadow-indigo-100 cursor-pointer"
              >
                SAVE GOAL
              </button>
            </div>
          </div>
        </div>

        {/* Interactive Habit checklist lists */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Weekly Habits Track</h3>
          
          {habits.map(h => (
            <div key={h.id} className="bg-white border border-slate-200 p-3.5 rounded-2xl space-y-3 shadow-sm hover:border-slate-300 transition-all">
              
              {/* Header metadata */}
              <div className="flex justify-between items-start gap-3">
                <div className="flex items-center gap-2">
                  <span className="flex items-center justify-center bg-amber-50 text-amber-600 rounded-lg p-1 bg-opacity-10">
                    <Flame className="w-4 h-4 fill-amber-500" />
                  </span>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 leading-tight">{h.title}</h4>
                    <p className="text-[8px] text-slate-400 uppercase mt-0.5 font-bold tracking-widest">{h.goal} target: {h.target} review cycles</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-mono text-amber-600 font-bold">{h.streak}d streak</span>
                  <button
                    onClick={() => handleDeleteHabit(h.id)}
                    className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Weekly completions nodes */}
              <div className="grid grid-cols-7 gap-1">
                {weekDays.map(day => {
                  const isCompleted = h.completions.includes(day.date);
                  const isToday = day.label === 'Fri'; // July 3rd, 2026 is Friday!
                  return (
                    <button
                      key={day.date}
                      onClick={() => handleToggleCompletion(h.id, day.date)}
                      className={`h-11 rounded-xl flex flex-col justify-between p-1.5 transition-all cursor-pointer ${
                        isCompleted
                          ? 'bg-emerald-50 border border-emerald-200 text-emerald-600 shadow-sm'
                          : isToday
                            ? 'bg-slate-800 text-white font-bold'
                            : 'bg-slate-50 border border-slate-100 text-slate-400 hover:bg-slate-100'
                      }`}
                    >
                      <span className="text-[8px] font-bold uppercase block text-center w-full">{day.label}</span>
                      <span className="text-[9px] font-mono font-black block text-center w-full">
                        {isCompleted ? '✓' : day.date.slice(-2)}
                      </span>
                    </button>
                  );
                })}
              </div>

            </div>
          ))}
        </div>

      </div>

    </div>
  );
}
