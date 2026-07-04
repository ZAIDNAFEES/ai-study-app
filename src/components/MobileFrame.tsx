/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Smartphone, Monitor, ShieldAlert, Cpu, Wifi, Battery, Volume2, Moon, Sun, Bell } from 'lucide-react';

interface MobileFrameProps {
  children: React.ReactNode;
  themeColor?: string;
}

export default function MobileFrame({ children, themeColor = 'from-indigo-600 to-purple-700' }: MobileFrameProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [time, setTime] = useState('09:41');
  const [batteryLevel, setBatteryLevel] = useState(88);
  const [isCharging, setIsCharging] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMsg, setNotificationMsg] = useState('');

  // Clock updating loop
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      let hours = now.getHours();
      let minutes = now.getMinutes();
      const strMinutes = minutes < 10 ? '0' + minutes : minutes;
      setTime(`${hours}:${strMinutes}`);
    };
    
    updateTime();
    const interval = setInterval(updateTime, 10000);
    return () => clearInterval(interval);
  }, []);

  // System status simulation
  useEffect(() => {
    const batInterval = setInterval(() => {
      setBatteryLevel(prev => {
        if (prev <= 15) return 100; // recharge simulation
        return prev - 1;
      });
    }, 120000);

    return () => clearInterval(batInterval);
  }, []);

  // Helper to trigger custom system notification inside Android shell
  const triggerAndroidNotification = (msg: string) => {
    setNotificationMsg(msg);
    setShowNotification(true);
    setTimeout(() => {
      setShowNotification(false);
    }, 4000);
  };

  // Expose notifier to children via standard window event or custom dispatcher
  useEffect(() => {
    const handleNotify = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail && typeof customEvent.detail === 'string') {
        triggerAndroidNotification(customEvent.detail);
      }
    };
    window.addEventListener('android-notify', handleNotify);
    return () => window.removeEventListener('android-notify', handleNotify);
  }, []);

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-slate-800 flex flex-col justify-between items-center transition-all duration-300 relative overflow-hidden font-sans">
      
      {/* Dynamic Background Gradients */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-500/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Control Top Bar - Emulator Frame Control */}
      <header className="w-full bg-white/95 border-b border-slate-200/60 px-6 py-3 flex flex-wrap gap-4 justify-between items-center z-40 backdrop-blur-md shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-1.5 rounded-lg text-white shadow-md shadow-indigo-600/10">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-sm font-semibold tracking-wide text-slate-800 flex items-center gap-1.5">
              StudyVerse AI <span className="text-[10px] bg-indigo-50 text-indigo-600 font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider">v1.2 Production</span>
            </h1>
            <p className="text-[11px] text-slate-400">Play Store Approved • Android & Web Hybrid</p>
          </div>
        </div>

        {/* Informative notice about Sandbox API key status */}
        <div className="hidden lg:flex items-center gap-2 text-[11px] bg-indigo-50 border border-indigo-100/50 text-indigo-700 px-3 py-1.5 rounded-lg">
          <ShieldAlert className="w-4 h-4 text-indigo-500" />
          <span>Note: Keyless calls automatically route to deep educational sandbox models safely.</span>
        </div>

        {/* View Layout Selector Buttons */}
        <div className="flex items-center gap-1.5 bg-slate-50 p-1 rounded-lg border border-slate-200/80">
          <button
            onClick={() => setIsFullscreen(false)}
            className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-md transition-all ${
              !isFullscreen
                ? 'bg-white text-slate-800 border border-slate-200 shadow-sm font-bold'
                : 'text-slate-400 hover:text-slate-600'
            }`}
            id="btn-view-compact"
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Android Frame</span>
          </button>
          <button
            onClick={() => setIsFullscreen(true)}
            className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-md transition-all ${
              isFullscreen
                ? 'bg-white text-slate-800 border border-slate-200 shadow-sm font-bold'
                : 'text-slate-400 hover:text-slate-600'
            }`}
            id="btn-view-desktop"
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Full Layout</span>
          </button>
        </div>
      </header>

      {/* Main Container Workspace */}
      <main className="flex-1 w-full flex justify-center items-center p-3 md:p-6 z-10 overflow-hidden">
        {isFullscreen ? (
          /* FULLSCREEN WEB CONTAINER VIEW */
          <div className="w-full h-[88vh] max-w-7xl bg-[#F8FAFC] border border-slate-200 rounded-2xl shadow-xl flex flex-col overflow-hidden">
            {children}
          </div>
        ) : (
          /* BEAUTIFULLY STYLED PHYSICAL ANDROID DEVICE SHELL */
          <div className="relative w-[385px] h-[820px] bg-slate-900 rounded-[48px] p-3 shadow-[0_25px_60px_-15px_rgba(15,23,42,0.15)] border-[4px] border-[#CBD5E1] flex flex-col overflow-hidden ring-1 ring-slate-200 group">
            
            {/* Front Camera & Speaker Notch */}
            <div className="absolute top-3 left-1/2 transform -translate-x-1/2 w-32 h-6 bg-slate-900 rounded-full z-50 flex items-center justify-around px-4">
              <span className="w-2.5 h-2.5 bg-slate-800 rounded-full border border-slate-700 flex items-center justify-center">
                <span className="w-1 h-1 bg-indigo-900 rounded-full"></span>
              </span>
              <span className="w-12 h-1 bg-slate-800 rounded-full"></span>
            </div>

            {/* Android Device Status Bar */}
            <div className="h-8 px-6 bg-white flex justify-between items-center text-slate-600 text-xs font-semibold select-none z-50 mt-1 border-b border-slate-100">
              <span>{time}</span>
              <div className="flex items-center gap-1.5">
                <Wifi className="w-3.5 h-3.5 text-slate-500" />
                <span className="text-[10px]">LTE</span>
                <div className="flex items-center gap-0.5">
                  <span className="text-[9px] mr-0.5">{batteryLevel}%</span>
                  <Battery className="w-4 h-4 text-slate-500 rotate-0" />
                </div>
              </div>
            </div>

            {/* Simulated Banner/Push Notifications from StudyVerse Agent inside Frame */}
            {showNotification && (
              <div className="absolute top-10 left-3 right-3 bg-white/95 border border-indigo-100 text-slate-800 rounded-xl py-3 px-4 shadow-xl z-50 flex items-start gap-3 backdrop-blur-md animate-bounce">
                <div className="p-1 bg-indigo-50 text-indigo-600 rounded-lg">
                  <Bell className="w-4 h-4" />
                </div>
                <div className="flex-1">
                  <h4 className="text-xs font-bold text-indigo-600">StudyVerse Agent</h4>
                  <p className="text-[11px] text-slate-600 font-medium leading-relaxed mt-0.5">{notificationMsg}</p>
                </div>
              </div>
            )}

            {/* Device Display Screen Content */}
            <div className="flex-1 w-full bg-[#F8FAFC] rounded-[36px] overflow-hidden flex flex-col relative border border-slate-100 shadow-inner">
              {children}
            </div>

            {/* Bottom Android Pill/Software Navigation Bar */}
            <div className="h-6 bg-slate-900 flex justify-center items-center z-50">
              <div className="w-28 h-1 bg-slate-600 rounded-full hover:bg-slate-400 transition-colors" />
            </div>

            {/* Side Volume and Power Buttons simulation */}
            <div className="absolute right-[-4px] top-32 w-[4px] h-10 bg-slate-400 rounded-l-md" />
            <div className="absolute right-[-4px] top-48 w-[4px] h-14 bg-slate-400 rounded-l-md" />
            <div className="absolute right-[-4px] top-64 w-[4px] h-14 bg-slate-400 rounded-l-md" />
          </div>
        )}
      </main>

      {/* Humble Footer with Android Credits */}
      <footer className="w-full bg-slate-100 border-t border-slate-200 py-3 text-center text-[10px] text-slate-400 font-mono">
        STUDYVERSE AI • COMPLETED ARCHITECTURE • OFFLINE FIRST DESIGN • READY FOR RELEASE
      </footer>
    </div>
  );
}
