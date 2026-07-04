/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Timer, Play, Pause, RefreshCw, Volume2, Shield, ShieldAlert, Sparkles, AlertCircle, VolumeX, Moon, BookOpen } from 'lucide-react';

export default function ExamMode() {
  const [minutes, setMinutes] = useState(25);
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [selectedDuration, setSelectedDuration] = useState(25);

  // Ambient Audio Simulation
  const [ambientSound, setAmbientSound] = useState<'none' | 'lofi' | 'rain' | 'white'>('none');
  const [volume, setVolume] = useState(60);

  // Distraction Blocker Overlay
  const [distractionBlocker, setDistractionBlocker] = useState(false);

  const triggerNotification = (msg: string) => {
    window.dispatchEvent(new CustomEvent('android-notify', { detail: msg }));
  };

  // Main countdown timer loop
  useEffect(() => {
    let interval: any = null;

    if (isActive) {
      interval = setInterval(() => {
        if (seconds > 0) {
          setSeconds(seconds - 1);
        } else if (seconds === 0) {
          if (minutes === 0) {
            // Timer expired!
            setIsActive(false);
            const finishedMode = isBreak ? "break" : "study focus";
            triggerNotification(`🎉 ${finishedMode === 'break' ? 'Break finished! Time to study.' : 'Focus session completed! Take a 5m break.'}`);
            
            // Toggle break state
            setIsBreak(!isBreak);
            setMinutes(!isBreak ? 5 : selectedDuration);
            setSeconds(0);

            // Award XP on successful study focus completion
            if (!isBreak) {
              window.dispatchEvent(new CustomEvent('study-earn-xp', { detail: { xp: 50 } }));
            }
          } else {
            setMinutes(minutes - 1);
            setSeconds(59);
          }
        }
      }, 1000);
    } else {
      clearInterval(interval);
    }

    return () => clearInterval(interval);
  }, [isActive, minutes, seconds, isBreak, selectedDuration]);

  const handleToggleTimer = () => {
    setIsActive(!isActive);
    triggerNotification(isActive ? "⏸️ Focus timer paused" : "🔥 Focus session commenced! Distractions filtered.");
  };

  const handleResetTimer = () => {
    setIsActive(false);
    setMinutes(selectedDuration);
    setSeconds(0);
    setIsBreak(false);
    triggerNotification("🔄 Focus timer reset");
  };

  const handleSetDuration = (m: number) => {
    setIsActive(false);
    setSelectedDuration(m);
    setMinutes(m);
    setSeconds(0);
    setIsBreak(false);
  };

  // Play/Mute simulated sounds
  const handleToggleSound = (sound: 'none' | 'lofi' | 'rain' | 'white') => {
    setAmbientSound(sound);
    if (sound === 'none') {
      triggerNotification("🔇 Ambient white noise muted");
    } else {
      triggerNotification(`🔊 Playing ambient sound: ${sound.toUpperCase()} beats`);
    }
  };

  return (
    <div className={`flex-1 flex flex-col overflow-hidden pb-20 transition-all duration-500 relative ${
      distractionBlocker ? 'bg-[#0F172A]' : 'bg-[#F8FAFC]'
    }`}>
      
      {/* 1. DISTRACTION BLOCKER OVERLAY SYSTEM */}
      {distractionBlocker && (
        <div className="absolute inset-0 bg-[#0F172A]/95 z-40 p-6 flex flex-col justify-center items-center text-center space-y-6">
          <Shield className="w-16 h-16 text-indigo-400 animate-pulse" />
          
          <div className="space-y-2 max-w-xs">
            <h2 className="text-lg font-black text-white uppercase tracking-widest">Syllabus Shield Active</h2>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              All social notifications are currently blocked. App drawer locks enabled. Focus solely on active recall.
            </p>
          </div>

          {/* Concentrated custom visual timer inside distraction overlay */}
          <div className="text-4xl font-mono font-black text-white tracking-wider">
            {minutes < 10 ? '0' : ''}{minutes}:{(seconds < 10) ? '0' : ''}{seconds}
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleToggleTimer}
              className={`px-6 py-2.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                isActive ? 'bg-amber-600 text-white' : 'bg-indigo-600 text-white animate-bounce'
              }`}
            >
              {isActive ? 'PAUSE FOCUS' : 'RESUME TIMER'}
            </button>
            <button
              onClick={() => {
                setDistractionBlocker(false);
                triggerNotification("🔓 Distraction Blocker Shield deactivated.");
              }}
              className="bg-slate-800 text-slate-300 text-xs px-6 py-2.5 rounded-full font-medium"
            >
              EXIT SHIELD
            </button>
          </div>
        </div>
      )}

      {/* Main Focus Layout */}
      <div className="p-3 bg-white border-b border-slate-100 flex justify-between items-center shrink-0 z-10 shadow-sm">
        <div className="flex items-center gap-2">
          <Timer className="w-4 h-4 text-indigo-600" />
          <span className="text-xs font-bold text-slate-800">Exam Pomodoro Arena</span>
        </div>

        <button
          onClick={() => {
            setDistractionBlocker(true);
            triggerNotification("🛡️ Distraction Blocker Shield deployed! All calls and alerts silenced.");
          }}
          className="flex items-center gap-1.5 bg-rose-50 border border-rose-100 text-rose-600 font-bold text-[10px] px-2.5 py-1.5 rounded-xl transition-all hover:bg-rose-100 active:scale-95 cursor-pointer"
        >
          <ShieldAlert className="w-3.5 h-3.5 animate-pulse" />
          <span>BLOCK NOTIFICATIONS</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-thin flex flex-col justify-between z-10">
        
        {/* Preset Durations */}
        <div className="grid grid-cols-3 gap-2">
          {[15, 25, 50].map(m => (
            <button
              key={m}
              onClick={() => handleSetDuration(m)}
              className={`py-2 text-[10px] font-bold rounded-xl border transition-all cursor-pointer ${
                selectedDuration === m && !isBreak
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-600'
                  : 'bg-white border-slate-100 text-slate-400'
              }`}
            >
              {m} MIN FOCUS
            </button>
          ))}
        </div>

        {/* Big Circular Visual Countdown display */}
        <div className="flex flex-col items-center justify-center py-6 space-y-4">
          <div className="relative w-48 h-48 flex items-center justify-center">
            
            {/* SVG Visual progress ring */}
            <svg className="w-full h-full transform -rotate-90 absolute">
              <circle
                cx="96"
                cy="96"
                r="82"
                stroke="#F1F5F9"
                strokeWidth="6"
                fill="transparent"
              />
              <circle
                cx="96"
                cy="96"
                r="82"
                stroke={isBreak ? '#10b981' : '#4f46e5'}
                strokeWidth="6"
                fill="transparent"
                strokeDasharray={`${2 * Math.PI * 82}`}
                strokeDashoffset={`${2 * Math.PI * 82 * (1 - (minutes * 60 + seconds) / (selectedDuration * 60))}`}
                className="transition-all duration-1000"
              />
            </svg>

            <div className="text-center z-10 space-y-1">
              <div className="text-3xl font-mono font-black text-slate-800 tracking-wider">
                {minutes < 10 ? '0' : ''}{minutes}:{(seconds < 10) ? '0' : ''}{seconds}
              </div>
              <p className={`text-[9px] font-bold uppercase tracking-widest ${isBreak ? 'text-emerald-600' : 'text-indigo-600'}`}>
                {isBreak ? '☕ BREAK INTERVAL' : '🔥 STUDY FORCE'}
              </p>
            </div>
          </div>

          {/* Action buttons controls */}
          <div className="flex items-center gap-3">
            <button
              onClick={handleToggleTimer}
              className={`p-4 rounded-full shadow-lg text-white transition-transform hover:scale-105 active:scale-95 cursor-pointer ${
                isActive ? 'bg-amber-600 shadow-amber-100' : 'bg-indigo-600 shadow-indigo-100'
              }`}
            >
              {isActive ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current" />}
            </button>

            <button
              onClick={handleResetTimer}
              className="p-3.5 rounded-full bg-white border border-slate-200 text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-all cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Ambient Study sound deck */}
        <div className="bg-white border border-slate-100 p-4 rounded-2xl space-y-3.5 shadow-sm">
          <div className="flex justify-between items-center px-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Synthesized Audio Ambience</span>
            <span className="text-[9px] font-mono font-bold text-indigo-600">SELECT STATION</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleToggleSound(ambientSound === 'lofi' ? 'none' : 'lofi')}
              className={`py-2 text-[10px] font-bold rounded-xl border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                ambientSound === 'lofi'
                  ? 'bg-purple-50 border-purple-200 text-purple-600 shadow-sm'
                  : 'bg-slate-50 border-slate-100 text-slate-400 hover:bg-slate-100'
              }`}
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>LOFI BEATS</span>
            </button>

            <button
              onClick={() => handleToggleSound(ambientSound === 'rain' ? 'none' : 'rain')}
              className={`py-2 text-[10px] font-bold rounded-xl border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                ambientSound === 'rain'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-600 shadow-sm'
                  : 'bg-slate-50 border-slate-100 text-slate-400 hover:bg-slate-100'
              }`}
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>HEAVY RAIN</span>
            </button>
          </div>

          {ambientSound !== 'none' && (
            <div className="flex items-center gap-2 pt-1">
              <span className="text-[9px] text-slate-400 font-bold">VOLUME</span>
              <input
                type="range"
                min="0"
                max="100"
                value={volume}
                onChange={(e) => setVolume(parseInt(e.target.value))}
                className="flex-1 accent-indigo-600"
              />
              <span className="text-[9px] font-mono text-slate-500 font-bold">{volume}%</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 text-[9px] text-indigo-600 bg-indigo-50/50 p-2.5 border border-indigo-100 rounded-xl leading-relaxed">
          <AlertCircle className="w-4.5 h-4.5 text-indigo-500 shrink-0" />
          <span>Complete this focus interval to claim a **50 XP study achievement badge**!</span>
        </div>

      </div>

    </div>
  );
}
