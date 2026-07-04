/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Calendar, Clock, CheckSquare, Square, Plus, Trash2, Tag, Bell, BellOff, RefreshCw, Star, Play } from 'lucide-react';
import { Task, TaskPriority } from '../types';

export default function TaskManager() {
  const [tasks, setTasks] = useState<Task[]>([
    { id: 'task-1', title: 'Submit Computer Graphics assignment', priority: 'high', deadline: '2026-07-05', isCompleted: false, isRecurring: false },
    { id: 'task-2', title: 'Review Physics formula flashcards', priority: 'medium', deadline: '2026-07-03', isCompleted: true, isRecurring: true, recurringDays: ['Mon', 'Fri'] },
    { id: 'task-3', title: 'Chemistry practice mock quiz test', priority: 'low', deadline: '2026-07-08', isCompleted: false, isRecurring: false }
  ]);

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newPriority, setNewPriority] = useState<TaskPriority>('medium');
  const [newDeadline, setNewDeadline] = useState('2026-07-03');
  const [isRecurring, setIsRecurring] = useState(false);

  // Reminders toggle
  const [reminders, setReminders] = useState<{ [key: string]: boolean }>({
    'task-1': true
  });

  // July 2026 Calendar simulation
  const daysInJuly = 31;
  const startOffsetDay = 3; // July 1st, 2026 is a Wednesday (offset index 3)
  const calendarDays = Array.from({ length: daysInJuly }, (_, i) => i + 1);

  const triggerNotification = (msg: string) => {
    window.dispatchEvent(new CustomEvent('android-notify', { detail: msg }));
  };

  const handleAddTask = () => {
    if (!newTaskTitle.trim()) {
      triggerNotification("⚠️ Please enter a task objective!");
      return;
    }

    const newTask: Task = {
      id: 'task-' + Date.now(),
      title: newTaskTitle,
      priority: newPriority,
      deadline: newDeadline,
      isCompleted: false,
      isRecurring: isRecurring,
      recurringDays: isRecurring ? ['Mon', 'Thu'] : undefined
    };

    setTasks(prev => [newTask, ...prev]);
    setNewTaskTitle('');
    setIsRecurring(false);
    triggerNotification(`📅 Study task scheduled: "${newTask.title}"`);
  };

  const handleToggleTask = (id: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id === id) {
        const nextState = !t.isCompleted;
        triggerNotification(nextState ? "✅ Task completed! +10 XP" : "↩️ Task marked incomplete");
        if (nextState) {
          // Award XP directly to user stats
          window.dispatchEvent(new CustomEvent('study-earn-xp', { detail: { xp: 10 } }));
        }
        return { ...t, isCompleted: nextState };
      }
      return t;
    }));
  };

  const handleDeleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
    triggerNotification("🗑️ Study task removed!");
  };

  const handleToggleReminder = (id: string) => {
    setReminders(prev => {
      const nextState = !prev[id];
      triggerNotification(nextState ? "🔔 Notification alert set 10m before deadline!" : "🔕 Alert muted");
      return { ...prev, [id]: nextState };
    });
  };

  // Check if a specific calendar date in July 2026 has deadlines
  const getTasksForDate = (dayNum: number) => {
    const formattedDate = `2026-07-${dayNum < 10 ? '0' : ''}${dayNum}`;
    return tasks.filter(t => t.deadline === formattedDate);
  };

  return (
    <div className="flex-1 flex flex-col bg-[#F8FAFC] overflow-hidden pb-20">
      
      {/* Top Header toolbar */}
      <div className="p-3 bg-white border-b border-slate-150 flex justify-between items-center shrink-0 shadow-sm">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-indigo-600" />
          <span className="text-xs font-bold text-slate-800">Task Board & Planner</span>
        </div>
        <span className="text-[10px] font-mono text-slate-500 bg-slate-50 border border-slate-200 px-2 py-1 rounded-lg">July 2026</span>
      </div>

      {/* Main Container Scroll Workspace */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5 scrollbar-thin">
        
        {/* July 2026 Integrated Mini Calendar Widget */}
        <div className="bg-white border border-slate-200 p-3.5 rounded-2xl shadow-sm">
          <div className="flex justify-between items-center mb-2 px-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Academic Calendar</span>
            <span className="text-[9px] font-mono font-bold text-indigo-600 uppercase">JULY 2026</span>
          </div>

          {/* Days of week */}
          <div className="grid grid-cols-7 gap-1 text-center text-[8px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
            <span>S</span><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span>
          </div>

          {/* Days grid layout */}
          <div className="grid grid-cols-7 gap-1 text-center">
            {/* Start offset days empty spacers */}
            {Array.from({ length: startOffsetDay }).map((_, i) => (
              <span key={`empty-${i}`} className="h-6" />
            ))}

            {calendarDays.map(day => {
              const dayTasks = getTasksForDate(day);
              const hasTasks = dayTasks.length > 0;
              const hasHighPriority = dayTasks.some(t => t.priority === 'high');
              const isToday = day === 3; // July 3rd is current local time day!

              return (
                <button
                  key={day}
                  onClick={() => {
                    if (hasTasks) {
                      triggerNotification(`📅 Deadlines on Jul ${day}: ${dayTasks.map(t => t.title).join(', ')}`);
                    } else {
                      setNewDeadline(`2026-07-${day < 10 ? '0' : ''}${day}`);
                      triggerNotification(`Selected date: Jul ${day}. Ready to create task!`);
                    }
                  }}
                  className={`h-6 text-[9px] font-mono font-bold rounded-lg flex flex-col items-center justify-center relative cursor-pointer ${
                    isToday
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : hasTasks
                        ? hasHighPriority
                          ? 'bg-rose-50 text-rose-600 border border-rose-200 shadow-sm'
                          : 'bg-indigo-50 text-indigo-600 border border-indigo-200 shadow-sm'
                        : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
                  }`}
                >
                  <span>{day}</span>
                  {/* Little status indicator dots */}
                  {hasTasks && (
                    <span className={`w-1 h-1 rounded-full absolute bottom-0.5 ${
                      hasHighPriority ? 'bg-rose-500' : 'bg-indigo-400'
                    }`} />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Task Creator form overlay */}
        <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-sm space-y-3.5">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Add Study Task</span>
            <span className="text-[9px] font-mono text-indigo-600 font-bold">Deadline: {newDeadline}</span>
          </div>

          <div className="space-y-3">
            <input
              type="text"
              placeholder="e.g. Solve chemistry past papers..."
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 transition-all"
            />

            {/* Priority Selector & Recurrence Toggles */}
            <div className="flex gap-2">
              <div className="flex-1 flex bg-slate-50 border border-slate-200 p-1 rounded-xl">
                {(['low', 'medium', 'high'] as const).map(p => (
                  <button
                    key={p}
                    onClick={() => setNewPriority(p)}
                    className={`flex-1 py-1 text-[9px] font-bold rounded-lg uppercase transition-all cursor-pointer ${
                      newPriority === p
                        ? p === 'high'
                          ? 'bg-rose-50 text-rose-600 border border-rose-200 shadow-sm font-bold'
                          : p === 'medium'
                            ? 'bg-amber-50 text-amber-600 border border-amber-200 shadow-sm font-bold'
                            : 'bg-emerald-50 text-emerald-600 border border-emerald-200 shadow-sm font-bold'
                        : 'text-slate-400 hover:text-slate-700'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>

              {/* Recurrence Toggle button */}
              <button
                onClick={() => {
                  setIsRecurring(!isRecurring);
                  triggerNotification(isRecurring ? "Muted task repetition" : "Task automatically repeats on Mondays / Thursdays");
                }}
                className={`px-3 py-1 text-[9px] font-bold rounded-xl border transition-all flex items-center gap-1 shrink-0 cursor-pointer ${
                  isRecurring
                    ? 'bg-purple-50 border-purple-200 text-purple-600 shadow-sm font-bold'
                    : 'bg-slate-50 border-slate-200 text-slate-400'
                }`}
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{isRecurring ? 'RECURRING' : 'ONCE'}</span>
              </button>
            </div>

            <button
              onClick={handleAddTask}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-xs font-bold py-2.5 rounded-xl text-white shadow-md shadow-indigo-100 cursor-pointer"
            >
              SAVE TASK OBJECTIVE
            </button>
          </div>
        </div>

        {/* Task lists panels */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Uncompleted Deadlines</h3>
          {tasks.filter(t => !t.isCompleted).map(t => (
            <div key={t.id} className="bg-white border border-slate-200 p-3 rounded-2xl flex items-center justify-between gap-3 shadow-sm hover:border-slate-300 transition-all">
              <div className="flex items-start gap-2.5 flex-1 min-w-0">
                <button
                  onClick={() => handleToggleTask(t.id)}
                  className="text-slate-300 hover:text-indigo-600 transition-colors shrink-0 mt-0.5 cursor-pointer"
                >
                  <Square className="w-5 h-5" />
                </button>
                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-slate-800 leading-tight truncate">{t.title}</h4>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded uppercase ${
                      t.priority === 'high' ? 'bg-rose-50 text-rose-600' : t.priority === 'medium' ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'
                    }`}>
                      {t.priority}
                    </span>
                    <span className="text-[9px] font-mono text-slate-400 flex items-center gap-0.5">
                      <Clock className="w-3 h-3" />
                      {t.deadline}
                    </span>
                    {t.isRecurring && (
                      <span className="text-[8px] bg-purple-50 text-purple-600 font-bold px-1 py-0.2 rounded font-mono">
                        REPEATS
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Action buttons (Trash and Notification Reminder toggle) */}
              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleToggleReminder(t.id)}
                  className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                    reminders[t.id]
                      ? 'bg-amber-50 border-amber-200 text-amber-600 font-bold shadow-sm'
                      : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                  }`}
                  title="Toggle deadline alerts"
                >
                  {reminders[t.id] ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
                </button>

                <button
                  onClick={() => handleDeleteTask(t.id)}
                  className="p-1.5 rounded-lg border bg-slate-50 border-slate-200 text-rose-500 hover:bg-rose-50 hover:border-rose-200 transition-all cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}

          {/* Completed history */}
          {tasks.some(t => t.isCompleted) && (
            <div className="space-y-2 pt-2">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Completed Tasks</h3>
              {tasks.filter(t => t.isCompleted).map(t => (
                <div key={t.id} className="bg-slate-50 border border-slate-200 p-2.5 rounded-xl flex items-center justify-between gap-3 opacity-70">
                  <div className="flex items-center gap-2.5 flex-1 min-w-0">
                    <button onClick={() => handleToggleTask(t.id)} className="shrink-0 cursor-pointer">
                      <CheckSquare className="w-5 h-5 text-emerald-500" />
                    </button>
                    <h4 className="text-xs font-medium text-slate-400 line-through truncate leading-tight flex-1">{t.title}</h4>
                  </div>
                  <button onClick={() => handleDeleteTask(t.id)} className="text-rose-400/60 hover:text-rose-600 cursor-pointer">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
