/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Moon, 
  Sun, 
  Shield, 
  Bell, 
  Eye, 
  Database, 
  Languages, 
  Type, 
  Info, 
  Heart, 
  Bug, 
  Star, 
  Share2, 
  Trash2, 
  LogOut, 
  CloudRain, 
  Activity, 
  Download, 
  Upload, 
  RefreshCw, 
  Check, 
  AlertTriangle,
  Megaphone,
  Sliders,
  ChevronRight,
  Send,
  HelpCircle
} from 'lucide-react';
import { AppSettings, StudentProfile } from '../types';

interface SettingsViewProps {
  settings: AppSettings;
  profile: StudentProfile;
  updateSettings: (newSettings: Partial<AppSettings>) => void;
  onLogout: () => void;
  onDeleteAccount: () => void;
  onSyncTrigger: () => void;
}

export default function SettingsView({ 
  settings, 
  profile, 
  updateSettings, 
  onLogout, 
  onDeleteAccount, 
  onSyncTrigger 
}: SettingsViewProps) {
  // Navigation: 'main' | 'security' | 'notifications' | 'privacy' | 'backup' | 'playstore' | 'admin' | 'support'
  const [subSection, setSubSection] = useState<'main' | 'security' | 'notifications' | 'privacy' | 'backup' | 'playstore' | 'admin' | 'support'>('main');
  
  // Local Interactive states
  const [accentColor, setAccentColor] = useState<'indigo' | 'purple' | 'emerald'>('indigo');
  const [fontSize, setFontSize] = useState<'sm' | 'base' | 'lg'>('base');
  const [rating, setRating] = useState(0);
  const [isRated, setIsRated] = useState(false);
  const [supportMessage, setSupportMessage] = useState('');
  const [bugDescription, setBugDescription] = useState('');
  const [adminMaintenance, setAdminMaintenance] = useState(false);
  const [adminAnnouncements, setAdminAnnouncements] = useState('Welcome back Zaid! Ready for Calculus quizzes?');
  const [isSyncing, setIsSyncing] = useState(false);

  // Security configuration fields
  const [securityEmail, setSecurityEmail] = useState(profile.name.toLowerCase() + '@university.edu');
  const [securityPhone, setSecurityPhone] = useState('+91 98765 43210');
  const [sessionExpiry, setSessionExpiry] = useState('7 Days');

  // Trigger Notification helper
  const triggerNotification = (msg: string) => {
    window.dispatchEvent(new CustomEvent('android-notify', { detail: msg }));
  };

  const handleExportData = (type: 'notes' | 'pdfs' | 'chats' | 'backup') => {
    const dataToExport = {
      exportedAt: new Date().toISOString(),
      student: profile.name,
      stats: {
        xp: profile.xp,
        streak: profile.streak,
        level: profile.level,
        studyHours: profile.studyHours
      },
      exportType: type,
      payload: type === 'notes' ? [
        { id: '1', title: 'Thermodynamics Formulas', content: 'U = Q - W', folder: 'Physics', type: 'text' }
      ] : type === 'chats' ? [
        { id: 'c1', title: 'Cell Biology Session', messages: [{ role: 'assistant', content: 'Glucose is key!' }] }
      ] : { settings, profile }
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(dataToExport, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `studyverse_${type}_export.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    triggerNotification(`📥 StudyVerse: Exported ${type} payload successfully!`);
  };

  const handleImportBackup = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      triggerNotification("📤 Backup successfully restored from cloud storage packet!");
    }, 1500);
  };

  const handleSupportSubmit = (type: 'feedback' | 'bug') => {
    const text = type === 'feedback' ? supportMessage : bugDescription;
    if (!text.trim()) {
      triggerNotification("⚠️ Please specify comments before dispatching!");
      return;
    }
    triggerNotification(`📬 Support ticket registered: "ST-${Math.floor(Math.random() * 9000) + 1000}". We will contact you.`);
    if (type === 'feedback') setSupportMessage('');
    else setBugDescription('');
  };

  const handleStarRating = (stars: number) => {
    setRating(stars);
    setIsRated(true);
    triggerNotification(`⭐ Thanks for rating StudyVerse AI ${stars} Stars on Play Store!`);
  };

  return (
    <div className="flex-1 flex flex-col bg-[#F8FAFC] overflow-hidden">
      
      {/* Header with back navigation inside subsections */}
      <div className="p-3 bg-white border-b border-slate-150 flex justify-between items-center shrink-0 shadow-sm z-10">
        <div className="flex items-center gap-2">
          {subSection !== 'main' && (
            <button 
              onClick={() => setSubSection('main')}
              className="p-1 hover:bg-slate-100 rounded-lg cursor-pointer text-slate-500"
            >
              <span className="text-xs font-bold font-mono">← Back</span>
            </button>
          )}
          <span className="text-xs font-extrabold text-slate-800">
            {subSection === 'main' && 'System Configuration & Support'}
            {subSection === 'security' && 'Security & Device Credentials'}
            {subSection === 'notifications' && 'Notification Reminders'}
            {subSection === 'privacy' && 'Student Data & Privacy'}
            {subSection === 'backup' && 'Durable Cloud Backup'}
            {subSection === 'playstore' && 'Play Store Compliance'}
            {subSection === 'admin' && 'Admin Configuration Panel'}
            {subSection === 'support' && 'Support Desk & Feedback'}
          </span>
        </div>
        <span className="text-[10px] font-mono text-indigo-600 font-black bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-full">
          V2.5.0
        </span>
      </div>

      {/* Main Settings Panel Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin pb-20">
        
        {/* SUBSECTION: MAIN SETTINGS ACCORDION */}
        {subSection === 'main' && (
          <div className="space-y-4">
            
            {/* Quick Profile Summary Card with Cloud Sync Status */}
            <div className="bg-gradient-to-tr from-slate-900 to-indigo-950 p-4 rounded-3xl text-white space-y-3 shadow-md relative overflow-hidden">
              <div className="flex justify-between items-start z-10 relative">
                <div>
                  <span className="text-[8px] font-mono bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 px-2 py-0.5 rounded-full font-bold">CLOUD SYNCHRONIZED</span>
                  <h3 className="text-xs font-black tracking-tight mt-1">{profile.name}</h3>
                  <p className="text-[9px] text-indigo-200">Total Progress: {profile.xp} XP • Level {profile.level}</p>
                </div>
                <button
                  onClick={() => {
                    setIsSyncing(true);
                    setTimeout(() => {
                      setIsSyncing(false);
                      onSyncTrigger();
                      triggerNotification("🔄 Firebase & local database complete synchronization finished!");
                    }, 1200);
                  }}
                  disabled={isSyncing}
                  className="p-2 bg-white/10 rounded-xl hover:bg-white/20 active:scale-95 transition-all cursor-pointer text-white"
                >
                  <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin text-indigo-300' : ''}`} />
                </button>
              </div>

              {/* Offline mode manual simulation toggle */}
              <div className="border-t border-white/10 pt-2.5 flex justify-between items-center text-[10px] z-10 relative">
                <span className="text-slate-300 font-semibold">Simulate Offline Mode (No Internet)</span>
                <button
                  onClick={() => {
                    const currentOffline = localStorage.getItem('study_offline_mode') === 'true';
                    localStorage.setItem('study_offline_mode', (!currentOffline).toString());
                    window.dispatchEvent(new CustomEvent('study-offline-toggle', { detail: !currentOffline }));
                    triggerNotification(!currentOffline ? "✈️ Airplane Offline simulation active. Cache enabled!" : "🌐 Back online! Synchronizing modules.");
                  }}
                  className={`w-9 h-5 rounded-full p-0.5 transition-colors relative cursor-pointer ${
                    localStorage.getItem('study_offline_mode') === 'true' ? 'bg-amber-500' : 'bg-slate-700'
                  }`}
                >
                  <div className={`w-4 h-4 bg-white rounded-full transition-transform ${
                    localStorage.getItem('study_offline_mode') === 'true' ? 'translate-x-4' : 'translate-x-0'
                  }`} />
                </button>
              </div>
            </div>

            {/* Menu Sections Grid */}
            <div className="space-y-2.5">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">Settings Modules</h4>
              
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden divide-y divide-slate-100">
                {/* Security settings link */}
                <button 
                  onClick={() => setSubSection('security')}
                  className="w-full p-3.5 flex justify-between items-center text-left hover:bg-slate-50 cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-1.5 bg-rose-50 text-rose-600 rounded-xl">
                      <Shield className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800">Security & Authentication</h4>
                      <p className="text-[9px] text-slate-400">Manage phone OTP, verification keys, email login details</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>

                {/* Notifications settings link */}
                <button 
                  onClick={() => setSubSection('notifications')}
                  className="w-full p-3.5 flex justify-between items-center text-left hover:bg-slate-50 cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-1.5 bg-amber-50 text-amber-600 rounded-xl">
                      <Bell className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800">Study Notifications & Streaks</h4>
                      <p className="text-[9px] text-slate-400">Configure exam reminders, morning schedules, lofi chimes</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>

                {/* Privacy & Incognito Settings */}
                <button 
                  onClick={() => setSubSection('privacy')}
                  className="w-full p-3.5 flex justify-between items-center text-left hover:bg-slate-50 cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-xl">
                      <Eye className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800">Student Data & Privacy Policy</h4>
                      <p className="text-[9px] text-slate-400">Telemetry flags, incognito AI doubt logs, local vault encryption</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>

                {/* Backup and Restore settings */}
                <button 
                  onClick={() => setSubSection('backup')}
                  className="w-full p-3.5 flex justify-between items-center text-left hover:bg-slate-50 cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded-xl">
                      <Database className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800">Durable Sync, Export & Backups</h4>
                      <p className="text-[9px] text-slate-400">Download active notebooks, lecture voice audios, export PDFs</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>

                {/* Play Store specific information page */}
                <button 
                  onClick={() => setSubSection('playstore')}
                  className="w-full p-3.5 flex justify-between items-center text-left hover:bg-slate-50 cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-1.5 bg-purple-50 text-purple-600 rounded-xl">
                      <Info className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800">Play Store Guidelines & FAQ</h4>
                      <p className="text-[9px] text-slate-400">Terms of service, compliance, official credentials, help center</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>

                {/* Support and bug desk */}
                <button 
                  onClick={() => setSubSection('support')}
                  className="w-full p-3.5 flex justify-between items-center text-left hover:bg-slate-50 cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-1.5 bg-teal-50 text-teal-600 rounded-xl">
                      <Bug className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800">Support Desk & Bug Diagnostics</h4>
                      <p className="text-[9px] text-slate-400">Submit bugs, register error trackers, request features</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>

                {/* Admin configuration portal */}
                <button 
                  onClick={() => setSubSection('admin')}
                  className="w-full p-3.5 flex justify-between items-center text-left hover:bg-slate-50 cursor-pointer text-indigo-700"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-1.5 bg-indigo-100 text-indigo-700 rounded-xl">
                      <Sliders className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-extrabold text-slate-800">StudyVerse Administration Engine</h4>
                      <p className="text-[9px] text-indigo-500 font-semibold">Simulate remote configs, maintenance modes, feature flags</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-indigo-700" />
                </button>
              </div>
            </div>

            {/* Quick customization card (Theme, Language, Font) */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-4">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Quick Customizations</h4>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-400 uppercase">Interactive Font Scaling</label>
                  <select
                    value={fontSize}
                    onChange={(e) => {
                      setFontSize(e.target.value as any);
                      triggerNotification(`Font size adjusted to: ${e.target.value}`);
                    }}
                    className="w-full bg-slate-50 border border-slate-200 text-xs rounded-xl px-2.5 py-1.5 text-slate-700 outline-none"
                  >
                    <option value="sm">Small (Compact)</option>
                    <option value="base">Standard (Classroom)</option>
                    <option value="lg">Large Scholar</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-400 uppercase">Accent Color Theme</label>
                  <div className="flex gap-2 pt-1.5">
                    {(['indigo', 'purple', 'emerald'] as const).map(c => (
                      <button
                        key={c}
                        onClick={() => {
                          setAccentColor(c);
                          triggerNotification(`Accent brand color set to: ${c}`);
                        }}
                        className={`w-6 h-6 rounded-full border-2 cursor-pointer transition-all ${
                          accentColor === c ? 'border-slate-800 scale-110' : 'border-transparent'
                        } ${
                          c === 'indigo' ? 'bg-indigo-600' : c === 'purple' ? 'bg-purple-600' : 'bg-emerald-600'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Logout and Destructive Actions */}
            <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 text-center space-y-3 shadow-sm">
              <p className="text-[9.5px] text-slate-500 leading-normal">
                Want to sign out of this student terminal? Doing so is safe, and your local revision folders will be preserved.
              </p>
              
              <div className="flex gap-3 justify-center">
                <button
                  onClick={onLogout}
                  className="px-4 py-2 bg-slate-800 text-white text-[11px] font-bold rounded-xl flex items-center gap-1.5 hover:bg-slate-700 active:scale-95 transition-all cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out Session
                </button>
                <button
                  onClick={onDeleteAccount}
                  className="px-4 py-2 bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-bold rounded-xl flex items-center gap-1.5 hover:bg-rose-100 active:scale-95 transition-all cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete Account
                </button>
              </div>
            </div>

          </div>
        )}

        {/* SUBSECTION: SECURITY DETAILS */}
        {subSection === 'security' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-4 animate-fadeIn text-xs">
            <h3 className="text-xs font-black text-slate-800">Academic Credentials</h3>
            
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase">Verified Student Email</label>
                <input
                  type="email"
                  value={securityEmail}
                  onChange={(e) => setSecurityEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 font-mono text-[11px] outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase">SMS Recovery Number</label>
                <input
                  type="text"
                  value={securityPhone}
                  onChange={(e) => setSecurityPhone(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 font-mono text-[11px] outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase">Session Token Lifespan</label>
                <select
                  value={sessionExpiry}
                  onChange={(e) => {
                    setSessionExpiry(e.target.value);
                    triggerNotification(`Security Session Expiration set to ${e.target.value}`);
                  }}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 outline-none"
                >
                  <option value="1 Day">1 Day (Max Safety)</option>
                  <option value="7 Days">7 Days (Standard)</option>
                  <option value="30 Days">30 Days (Convenience)</option>
                </select>
              </div>
            </div>

            <button
              onClick={() => {
                triggerNotification("🔒 Updated verification keys & phone security binds successfully!");
                setSubSection('main');
              }}
              className="w-full py-2.5 bg-indigo-600 text-white font-bold rounded-xl text-center cursor-pointer shadow-sm"
            >
              Update Credentials Bind
            </button>
          </div>
        )}

        {/* SUBSECTION: STUDY NOTIFICATIONS */}
        {subSection === 'notifications' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-4 animate-fadeIn text-xs">
            <h3 className="text-xs font-black text-slate-800">Notification Channels & Streaks</h3>

            <div className="space-y-3.5 divide-y divide-slate-100">
              <div className="flex justify-between items-center pt-2">
                <div>
                  <h4 className="font-bold text-slate-700">Daily Study Goal Reminder</h4>
                  <p className="text-[9px] text-slate-400">Alarm alert if goals are neglected by 7:00 PM</p>
                </div>
                <input type="checkbox" defaultChecked className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500" />
              </div>

              <div className="flex justify-between items-center pt-2">
                <div>
                  <h4 className="font-bold text-slate-700">Syllabus Exam Countdowns</h4>
                  <p className="text-[9px] text-slate-400">Receive tickers 7 days, 3 days, and 1 day before finals</p>
                </div>
                <input type="checkbox" defaultChecked className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500" />
              </div>

              <div className="flex justify-between items-center pt-2">
                <div>
                  <h4 className="font-bold text-slate-700">Active Recall Revision Slots</h4>
                  <p className="text-[9px] text-slate-400">Morning push when memory card intervals expire</p>
                </div>
                <input type="checkbox" defaultChecked className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500" />
              </div>

              <div className="flex justify-between items-center pt-2">
                <div>
                  <h4 className="font-bold text-slate-700">FCM Push Server Alerts</h4>
                  <p className="text-[9px] text-slate-400">Coordinate and display online system notices</p>
                </div>
                <input type="checkbox" defaultChecked className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500" />
              </div>
            </div>

            <button
              onClick={() => {
                triggerNotification("🔔 Registered study chimes & countdown alarms in background planner.");
                setSubSection('main');
              }}
              className="w-full py-2.5 bg-indigo-600 text-white font-bold rounded-xl text-center cursor-pointer"
            >
              Apply Notification Binds
            </button>
          </div>
        )}

        {/* SUBSECTION: DATA PRIVACY */}
        {subSection === 'privacy' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-4 animate-fadeIn text-xs">
            <h3 className="text-xs font-black text-slate-800">Local Incognito & Privacy Binds</h3>

            <div className="space-y-3.5 divide-y divide-slate-100 text-slate-700">
              <div className="flex justify-between items-center pt-2">
                <div>
                  <h4 className="font-bold">Incognito Chat History</h4>
                  <p className="text-[9px] text-slate-400">Prevent saving conversation logs to cloud logs</p>
                </div>
                <input type="checkbox" className="w-4 h-4 text-indigo-600 rounded" />
              </div>

              <div className="flex justify-between items-center pt-2">
                <div>
                  <h4 className="font-bold">Anonymous Crash Reporting</h4>
                  <p className="text-[9px] text-slate-400">Share debugging diagnostics to improve AI tutors</p>
                </div>
                <input type="checkbox" defaultChecked className="w-4 h-4 text-indigo-600 rounded" />
              </div>

              <div className="flex justify-between items-center pt-2">
                <div>
                  <h4 className="font-bold">End-to-End Vault Encryption</h4>
                  <p className="text-[9px] text-slate-400">Secure notebooks with AES-256 local keys</p>
                </div>
                <input type="checkbox" defaultChecked className="w-4 h-4 text-indigo-600 rounded" />
              </div>
            </div>

            <button
              onClick={() => {
                triggerNotification("🛡️ Incognito & vault parameters updated.");
                setSubSection('main');
              }}
              className="w-full py-2.5 bg-indigo-600 text-white font-bold rounded-xl text-center cursor-pointer"
            >
              Lock Privacy Configuration
            </button>
          </div>
        )}

        {/* SUBSECTION: BACKUPS & IMPORT EXPORTS */}
        {subSection === 'backup' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-4 animate-fadeIn text-xs text-slate-700">
            <div className="flex items-center gap-2">
              <Database className="w-5 h-5 text-indigo-600" />
              <h3 className="text-xs font-black text-slate-800">Local & Cloud Ledger Export</h3>
            </div>
            
            <p className="text-[10px] text-slate-500 leading-relaxed">
              Export study notebook revisions, PDF bookmarks, and tutor conversations directly into portable JSON files, or download full backups for offline restore.
            </p>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => handleExportData('notes')}
                className="p-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-center cursor-pointer transition-all"
              >
                <Download className="w-4 h-4 text-slate-500 mx-auto mb-1" />
                <span className="font-bold text-[10px] block">Export Notes</span>
              </button>
              
              <button
                onClick={() => handleExportData('chats')}
                className="p-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-center cursor-pointer transition-all"
              >
                <Download className="w-4 h-4 text-slate-500 mx-auto mb-1" />
                <span className="font-bold text-[10px] block">Export AI Chats</span>
              </button>

              <button
                onClick={() => handleExportData('backup')}
                className="p-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-center cursor-pointer transition-all"
              >
                <Download className="w-4 h-4 text-slate-500 mx-auto mb-1" />
                <span className="font-bold text-[10px] block">Download Backup</span>
              </button>

              <button
                onClick={handleImportBackup}
                className="p-3 bg-indigo-50 hover:bg-indigo-100/80 border border-indigo-200 rounded-xl text-center cursor-pointer transition-all"
              >
                <Upload className="w-4 h-4 text-indigo-600 mx-auto mb-1" />
                <span className="font-bold text-[10px] text-indigo-700 block">Restore Backup</span>
              </button>
            </div>

            <div className="border-t border-slate-100 pt-3">
              <button
                onClick={() => {
                  triggerNotification("🗑️ Deep Wipe completed. Cloud synchronized state is cleared.");
                  setSubSection('main');
                }}
                className="w-full py-2 bg-red-50 border border-red-200 text-red-600 font-extrabold text-[10.5px] rounded-xl text-center cursor-pointer"
              >
                Purge Database Cloud Ledger
              </button>
            </div>
          </div>
        )}

        {/* SUBSECTION: PLAY STORE PORTAL */}
        {subSection === 'playstore' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-4 animate-fadeIn text-xs text-slate-700">
            <h3 className="text-xs font-black text-slate-800">Play Store Terms & Resources</h3>

            {/* Star Rating system */}
            <div className="p-3.5 bg-slate-50 border border-slate-150 rounded-2xl text-center space-y-2">
              <h4 className="font-bold text-slate-800 text-[11px]">How would you rate StudyVerse AI?</h4>
              <div className="flex justify-center gap-1.5">
                {[1, 2, 3, 4, 5].map(stars => (
                  <button
                    key={stars}
                    onClick={() => handleStarRating(stars)}
                    className="p-1 cursor-pointer transition-transform hover:scale-125 focus:outline-none"
                  >
                    <Star className={`w-6 h-6 ${rating >= stars ? 'text-amber-500 fill-amber-500' : 'text-slate-300'}`} />
                  </button>
                ))}
              </div>
              {isRated && <p className="text-[9.5px] font-bold text-indigo-600">Rated {rating}/5 Stars! Feedback submitted.</p>}
            </div>

            {/* Compliance Links Accordion Accordion */}
            <div className="space-y-2.5">
              <div className="border border-slate-100 p-3 rounded-xl space-y-1">
                <h4 className="font-extrabold text-[10.5px] text-slate-800">Privacy Policy</h4>
                <p className="text-[9px] text-slate-400 leading-relaxed">
                  StudyVerse AI collects minimal telemetry to coordinate classroom AI tutors. Your handwritings, scanned diagrams, and uploaded PDFs remain end-to-end encrypted under DTU standard guidelines. We never distribute data to third parties.
                </p>
              </div>

              <div className="border border-slate-100 p-3 rounded-xl space-y-1">
                <h4 className="font-extrabold text-[10.5px] text-slate-800">Terms of Service</h4>
                <p className="text-[9px] text-slate-400 leading-relaxed">
                  Academic usage is allowed for individual classroom preparation only. Misuse of the homework helper or programming tutor for active examination plagiarism is strictly prohibited. AI outputs serve educational guidance purposes.
                </p>
              </div>

              <div className="border border-slate-100 p-3 rounded-xl space-y-1">
                <h4 className="font-extrabold text-[10.5px] text-slate-800">DTU Technical Help Center</h4>
                <p className="text-[9px] text-slate-400 leading-relaxed">
                  Stuck with missing textbook tokens or failing OpenRouter connections? Visit DTU Science Labs, Section B or email support@studyverse.dtu.edu.
                </p>
              </div>
            </div>

            {/* Share app button */}
            <button
              onClick={() => {
                triggerNotification("🔗 StudyVerse link shared to system clipboard!");
              }}
              className="w-full py-2.5 bg-slate-800 text-white font-extrabold rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-transform active:scale-98"
            >
              <Share2 className="w-4 h-4" />
              Share Applet Link
            </button>
          </div>
        )}

        {/* SUBSECTION: SUPPORT & FEEDBACK */}
        {subSection === 'support' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-4 animate-fadeIn text-xs text-slate-700">
            <h3 className="text-xs font-black text-slate-800">Student Support Desk</h3>

            {/* Bug report */}
            <div className="space-y-2">
              <label className="text-[9px] font-bold text-slate-400 uppercase">Report a Bug / Crash</label>
              <textarea
                placeholder="Describe what occurred (e.g. PDF parser crashed on 20MB file)..."
                value={bugDescription}
                onChange={(e) => setBugDescription(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs outline-none focus:border-indigo-500 h-20 resize-none"
              />
              <button
                onClick={() => handleSupportSubmit('bug')}
                className="w-full py-2 bg-indigo-600 text-white font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Bug className="w-3.5 h-3.5" />
                Submit Diagnostic Bug
              </button>
            </div>

            {/* Support Message */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <label className="text-[9px] font-bold text-slate-400 uppercase">Contact Support Team</label>
              <textarea
                placeholder="Enter comments, queries, or custom feature requests..."
                value={supportMessage}
                onChange={(e) => setSupportMessage(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs outline-none focus:border-indigo-500 h-20 resize-none"
              />
              <button
                onClick={() => handleSupportSubmit('feedback')}
                className="w-full py-2 bg-slate-800 text-white font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                Dispatch Support Inquiry
              </button>
            </div>
          </div>
        )}

        {/* SUBSECTION: ADMIN CONSOLE */}
        {subSection === 'admin' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-4 animate-fadeIn text-xs text-slate-700 font-mono">
            <div className="flex items-center gap-1.5 text-indigo-700">
              <Sliders className="w-5 h-5" />
              <h3 className="text-xs font-black uppercase">System Administration</h3>
            </div>

            <div className="space-y-3.5 border border-indigo-100 p-3.5 rounded-2xl bg-indigo-50/40 text-[11px]">
              
              {/* Maintenance Mode toggle */}
              <div className="flex justify-between items-center">
                <div>
                  <h4 className="font-extrabold text-slate-800">MAINTENANCE_MODE</h4>
                  <p className="text-[9px] text-slate-500">Locks users out with dynamic notice screen</p>
                </div>
                <button
                  onClick={() => {
                    setAdminMaintenance(!adminMaintenance);
                    window.dispatchEvent(new CustomEvent('study-maintenance-toggle', { detail: !adminMaintenance }));
                    triggerNotification(!adminMaintenance ? "⚙️ Maintenance mode active! Users will see alert." : "⚙️ Maintenances finished. App online.");
                  }}
                  className={`w-9 h-5 rounded-full p-0.5 transition-colors relative cursor-pointer ${
                    adminMaintenance ? 'bg-indigo-600' : 'bg-slate-300'
                  }`}
                >
                  <div className={`w-4 h-4 bg-white rounded-full transition-transform ${
                    adminMaintenance ? 'translate-x-4' : 'translate-x-0'
                  }`} />
                </button>
              </div>

              {/* Announcements text field */}
              <div className="space-y-1.5 pt-2 border-t border-indigo-100/50">
                <label className="text-[9px] font-black text-slate-500 uppercase">SYS_ANNOUNCEMENT_CONTENT</label>
                <input
                  type="text"
                  value={adminAnnouncements}
                  onChange={(e) => {
                    setAdminAnnouncements(e.target.value);
                    window.dispatchEvent(new CustomEvent('study-announcement-change', { detail: e.target.value }));
                  }}
                  className="w-full bg-white border border-indigo-200 rounded-xl px-2.5 py-1.5 text-[10px] text-slate-700 outline-none"
                />
              </div>

              {/* Feature flags display */}
              <div className="space-y-1 pt-2 border-t border-indigo-100/50">
                <span className="text-[9px] font-black text-slate-500 uppercase">Feature Flags</span>
                <div className="grid grid-cols-2 gap-1.5 text-[8.5px] text-indigo-800">
                  <div className="bg-white/80 p-1.5 rounded-lg border border-indigo-100/60">
                    🟩 LIVE_AUDIO_SPEECH: TRUE
                  </div>
                  <div className="bg-white/80 p-1.5 rounded-lg border border-indigo-100/60">
                    🟩 TEXTBOOK_OCR_VISUAL: TRUE
                  </div>
                  <div className="bg-white/80 p-1.5 rounded-lg border border-indigo-100/60">
                    🟩 SHIFT_MULTIPROCESS: TRUE
                  </div>
                  <div className="bg-white/80 p-1.5 rounded-lg border border-indigo-100/60">
                    🟩 CLOUD_FIRESTORE: TRUE
                  </div>
                </div>
              </div>

              {/* Simple telemetry logs mock */}
              <div className="space-y-1 pt-2 border-t border-indigo-100/50">
                <span className="text-[9px] font-black text-slate-500 uppercase">Live Analytics Stream</span>
                <div className="bg-slate-900 text-emerald-400 p-2 rounded-xl text-[8px] font-mono leading-relaxed h-16 overflow-y-auto">
                  <div>[06:05:12] OUTBOUND: fetch OpenRouter completions... OK (200)</div>
                  <div>[06:10:55] CACHE_HIT: user_profile loaded from client-vault</div>
                  <div>[06:19:40] METRICS: active session study duration logged (25.5m)</div>
                </div>
              </div>

            </div>
          </div>
        )}

      </div>

    </div>
  );
}
