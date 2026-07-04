/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Award, 
  Trophy, 
  User, 
  Settings, 
  ShieldAlert, 
  BookOpen, 
  Clock, 
  Layers, 
  Star, 
  Moon, 
  Sun, 
  Languages, 
  Eye, 
  HelpCircle, 
  Save, 
  Check, 
  MapPin, 
  GraduationCap, 
  Edit3, 
  Activity, 
  Calendar,
  Sparkles,
  Volume2
} from 'lucide-react';
import { StudentProfile, AppSettings, AppTheme, StudyLanguage } from '../types';
import SettingsView from './SettingsView';

interface ProfileDashboardProps {
  profile: StudentProfile;
  settings: AppSettings;
  updateSettings: (newSettings: Partial<AppSettings>) => void;
  updateProfileName: (name: string) => void;
  onLogout: () => void;
  onDeleteAccount: () => void;
  onProfileUpdate: (updatedFields: Partial<StudentProfile>) => void;
}

export default function ProfileDashboard({ 
  profile, 
  settings, 
  updateSettings, 
  updateProfileName, 
  onLogout, 
  onDeleteAccount,
  onProfileUpdate
}: ProfileDashboardProps) {
  
  // Segment Switcher: 'profile' | 'settings'
  const [activeSegment, setActiveSegment] = useState<'profile' | 'settings'>('profile');
  
  // Editing States
  const [isEditing, setIsEditing] = useState(false);
  const [editFields, setEditFields] = useState({
    name: profile.name,
    username: profile.username || 'zaid_nafees',
    bio: profile.bio || 'Quantum physics enthusiast & computer science major. Striving for daily spaced repetition!',
    country: profile.country || 'India',
    language: profile.preferredLanguage || 'English',
    university: profile.university || 'Delhi Technological University',
    college: profile.college || 'DTU Engineering Wing B',
    semester: profile.semester || 'Semester 3',
    course: profile.course || 'B.Tech Computer Science',
    subjects: profile.subjects || 'Discrete Maths, DBMS, Computer Networks, Physics II',
    avatar: profile.avatar || '👨‍🎓'
  });

  const triggerNotification = (msg: string) => {
    window.dispatchEvent(new CustomEvent('android-notify', { detail: msg }));
  };

  const handleSaveProfile = () => {
    if (!editFields.name.trim()) {
      triggerNotification("⚠️ Full Name cannot be blank.");
      return;
    }
    
    // Save to global state & update
    onProfileUpdate({
      name: editFields.name,
      username: editFields.username,
      bio: editFields.bio,
      country: editFields.country,
      preferredLanguage: editFields.language as StudyLanguage,
      university: editFields.university,
      college: editFields.college,
      semester: editFields.semester,
      course: editFields.course,
      subjects: editFields.subjects,
      avatar: editFields.avatar
    });
    
    setIsEditing(false);
    triggerNotification("✨ Academic Profile synchronized and saved securely!");
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        const ctx = new AudioContextClass();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(659.25, ctx.currentTime); // E5
        gain.gain.setValueAtTime(0.06, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.25);
      }
    } catch {}
  };

  const handleBadgeClick = (badgeName: string) => {
    triggerNotification(`🏆 Achievement Unlocked: "${badgeName}". Milestone registered in ledger.`);
  };

  const handleCloudSync = () => {
    triggerNotification("🔄 Uploading local notebooks & streak counters to Firestore node...");
  };

  // Static chart values for high fidelity layout
  const weeklyHours = [3.5, 4.2, 2.8, 5.0, 3.8, 1.2, 2.5]; // Mon - Sun
  const weekdays = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const monthlyHours = [12.5, 14.8, 18.2, 22.0, 16.5, 19.4]; // Jan - Jun
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];

  return (
    <div className="flex-1 flex flex-col bg-[#F8FAFC] overflow-hidden pb-12">
      
      {/* Dynamic Segment Switcher Toolbar */}
      <div className="bg-white border-b border-slate-100 p-2 shrink-0 flex gap-1 shadow-sm z-15">
        <button
          onClick={() => setActiveSegment('profile')}
          className={`flex-1 py-2 text-xs font-black tracking-wider uppercase rounded-xl transition-all cursor-pointer ${
            activeSegment === 'profile'
              ? 'bg-indigo-50 border border-indigo-200/50 text-indigo-700 shadow-sm'
              : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          👤 Student Profile
        </button>
        <button
          onClick={() => setActiveSegment('settings')}
          className={`flex-1 py-2 text-xs font-black tracking-wider uppercase rounded-xl transition-all cursor-pointer ${
            activeSegment === 'settings'
              ? 'bg-indigo-50 border border-indigo-200/50 text-indigo-700 shadow-sm'
              : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          ⚙️ Settings & Support
        </button>
      </div>

      {/* VIEWPORT AREA */}
      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {activeSegment === 'settings' ? (
          <SettingsView
            settings={settings}
            profile={profile}
            updateSettings={updateSettings}
            onLogout={onLogout}
            onDeleteAccount={onDeleteAccount}
            onSyncTrigger={handleCloudSync}
          />
        ) : (
          <div className="p-4 space-y-5">
            
            {/* profile basic overview card */}
            <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm space-y-4 text-center relative overflow-hidden">
              <div className="absolute top-2 right-2 flex gap-1">
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className="p-1.5 bg-slate-50 border border-slate-150 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-all cursor-pointer"
                  title="Modify Profile Credentials"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Avatar Selector Dropdown inside Editing Mode */}
              <div className="relative w-20 h-20 mx-auto">
                {isEditing ? (
                  <select
                    value={editFields.avatar}
                    onChange={(e) => setEditFields({ ...editFields, avatar: e.target.value })}
                    className="w-full h-full rounded-full bg-indigo-50 border-2 border-dashed border-indigo-400 text-3xl flex items-center justify-center outline-none appearance-none cursor-pointer text-center"
                  >
                    <option value="👨‍🎓">👨‍🎓</option>
                    <option value="👩‍🎓">👩‍🎓</option>
                    <option value="🧠">🧠</option>
                    <option value="🦉">🦉</option>
                    <option value="🚀">🚀</option>
                    <option value="⚡">⚡</option>
                  </select>
                ) : (
                  <div className="w-full h-full rounded-full bg-indigo-50 border border-indigo-200 flex items-center justify-center text-3xl select-none">
                    {profile.avatar}
                  </div>
                )}
                <span className="absolute bottom-0 right-0 w-6 h-6 bg-indigo-600 text-white font-bold text-[10px] rounded-full flex items-center justify-center border-2 border-white font-mono">
                  {profile.level}
                </span>
              </div>

              <div className="space-y-1 max-w-sm mx-auto">
                {isEditing ? (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={editFields.name}
                      onChange={(e) => setEditFields({ ...editFields, name: e.target.value })}
                      placeholder="Full Name"
                      className="w-full bg-slate-50 border border-slate-200 text-xs rounded-xl px-2.5 py-1.5 text-center text-slate-800 outline-none"
                    />
                    <input
                      type="text"
                      value={editFields.username}
                      onChange={(e) => setEditFields({ ...editFields, username: e.target.value })}
                      placeholder="Username (@zaid_nafees)"
                      className="w-full bg-slate-50 border border-slate-200 text-xs rounded-xl px-2.5 py-1.5 text-center text-slate-800 outline-none font-mono"
                    />
                  </div>
                ) : (
                  <>
                    <h3 className="text-sm font-extrabold text-slate-800 flex items-center justify-center gap-1.5">
                      <span>{profile.name}</span>
                      <span className="text-[10px] font-mono font-bold text-indigo-600 bg-indigo-50 border border-indigo-150 px-1.5 py-0.5 rounded-md">
                        @{profile.username || 'zaid_nafees'}
                      </span>
                    </h3>
                    <p className="text-[10px] text-slate-400 font-medium">Class Rank Scholar • Level {profile.level} Student</p>
                  </>
                )}
              </div>

              {/* XP Gauge Progress Bar */}
              <div className="space-y-1">
                <div className="flex justify-between items-center text-[9px] font-bold text-slate-400 font-mono px-1">
                  <span>LEVEL PROGRESSION</span>
                  <span className="text-indigo-600">{profile.xp % 100} / 100 XP</span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                  <div 
                    className="h-full bg-indigo-600 transition-all duration-500 rounded-full"
                    style={{ width: `${profile.xp % 100}%` }}
                  />
                </div>
              </div>
            </div>

            {/* EDITABLE DETAILED CREDENTIALS CARD */}
            {isEditing ? (
              <div className="bg-white border border-slate-200/80 p-4 rounded-3xl space-y-4 shadow-sm text-xs text-slate-700 animate-fadeIn">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-100 pb-2">
                  <GraduationCap className="w-4 h-4 text-indigo-600" />
                  <span>Configure Student Credentials</span>
                </h4>

                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-slate-400 uppercase">Bio / Academic Motto</label>
                    <textarea
                      value={editFields.bio}
                      onChange={(e) => setEditFields({ ...editFields, bio: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 text-xs outline-none focus:border-indigo-500 h-16 resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-400 uppercase">Country</label>
                      <input
                        type="text"
                        value={editFields.country}
                        onChange={(e) => setEditFields({ ...editFields, country: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-400 uppercase">Language</label>
                      <input
                        type="text"
                        value={editFields.language}
                        onChange={(e) => setEditFields({ ...editFields, language: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-slate-400 uppercase">University Name</label>
                    <input
                      type="text"
                      value={editFields.university}
                      onChange={(e) => setEditFields({ ...editFields, university: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-slate-400 uppercase">Department / College wing</label>
                    <input
                      type="text"
                      value={editFields.college}
                      onChange={(e) => setEditFields({ ...editFields, college: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-400 uppercase">Course / Program</label>
                      <input
                        type="text"
                        value={editFields.course}
                        onChange={(e) => setEditFields({ ...editFields, course: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-400 uppercase">Semester</label>
                      <input
                        type="text"
                        value={editFields.semester}
                        onChange={(e) => setEditFields({ ...editFields, semester: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-slate-400 uppercase">Enrolled Syllabus Subjects</label>
                    <input
                      type="text"
                      value={editFields.subjects}
                      onChange={(e) => setEditFields({ ...editFields, subjects: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 outline-none"
                    />
                  </div>
                </div>

                <div className="flex gap-2.5 pt-2">
                  <button
                    onClick={() => setIsEditing(false)}
                    className="flex-1 py-2 bg-slate-100 hover:bg-slate-250 text-slate-700 font-bold rounded-xl text-center cursor-pointer transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveProfile}
                    className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-center cursor-pointer transition-all shadow-md"
                  >
                    Sync & Save Changes
                  </button>
                </div>
              </div>
            ) : (
              /* PUBLIC VIEW OF ACADEMY DETAILS */
              <div className="bg-white border border-slate-200/80 p-4 rounded-3xl space-y-4 shadow-sm text-xs text-slate-700">
                <div className="space-y-1.5 border-b border-slate-100 pb-3">
                  <h4 className="text-[9px] font-bold text-indigo-600 uppercase tracking-widest font-mono">Student Motto / Bio</h4>
                  <p className="text-[11px] font-medium leading-relaxed text-slate-600 italic">
                    "{profile.bio || 'Quantum physics enthusiast & computer science major. Striving for daily spaced repetition!'}"
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-y-3.5 gap-x-2.5">
                  <div className="space-y-0.5">
                    <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Enrollment Wing</span>
                    <span className="text-[11px] font-extrabold text-slate-800 block">{profile.university || 'Delhi Technological University'}</span>
                    <span className="text-[9px] text-slate-400 font-medium block">{profile.college || 'DTU Engineering Wing B'}</span>
                  </div>

                  <div className="space-y-0.5">
                    <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Program Details</span>
                    <span className="text-[11px] font-extrabold text-slate-800 block">{profile.course || 'B.Tech Computer Science'}</span>
                    <span className="text-[9.5px] text-indigo-600 font-bold block">{profile.semester || 'Semester 3'}</span>
                  </div>

                  <div className="space-y-0.5 col-span-2">
                    <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Assigned Syllabus Subjects</span>
                    <div className="flex flex-wrap gap-1.5">
                      {(profile.subjects || 'Discrete Maths, DBMS, Computer Networks, Physics II').split(',').map((subj, index) => (
                        <span 
                          key={index}
                          className="bg-slate-50 border border-slate-200/60 px-2.5 py-1 rounded-xl text-[9.5px] font-bold text-slate-600"
                        >
                          📚 {subj.trim()}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-0.5">
                    <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Country Location</span>
                    <span className="text-[11px] font-extrabold text-slate-700 block flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-rose-500" />
                      {profile.country || 'India'}
                    </span>
                  </div>

                  <div className="space-y-0.5">
                    <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Preffered Lexicon</span>
                    <span className="text-[11px] font-extrabold text-slate-700 block flex items-center gap-1">
                      <Languages className="w-3 h-3 text-indigo-500" />
                      {profile.preferredLanguage || 'English'}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* CURRICULUM STATISTICS SUMMARY */}
            <div className="space-y-3">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">Academy Progress Gauges</h4>
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-white border border-slate-200/85 p-3.5 rounded-2xl text-center shadow-sm relative overflow-hidden">
                  <Clock className="w-5 h-5 text-indigo-600 mx-auto mb-1.5" />
                  <span className="text-[8px] text-slate-400 font-bold uppercase block">Time Studied</span>
                  <span className="text-xs font-black text-slate-800 font-mono mt-0.5 block">{profile.studyHours}h</span>
                </div>
                <div className="bg-white border border-slate-200/85 p-3.5 rounded-2xl text-center shadow-sm relative overflow-hidden">
                  <BookOpen className="w-5 h-5 text-emerald-500 mx-auto mb-1.5" />
                  <span className="text-[8px] text-slate-400 font-bold uppercase block">Quizzes Taken</span>
                  <span className="text-xs font-black text-slate-800 font-mono mt-0.5 block">{profile.totalQuizzes}</span>
                </div>
                <div className="bg-white border border-slate-200/85 p-3.5 rounded-2xl text-center shadow-sm relative overflow-hidden">
                  <Layers className="w-5 h-5 text-purple-500 mx-auto mb-1.5" />
                  <span className="text-[8px] text-slate-400 font-bold uppercase block">Total Notes</span>
                  <span className="text-xs font-black text-slate-800 font-mono mt-0.5 block">{profile.totalNotes}</span>
                </div>
              </div>
            </div>

            {/* INTERACTIVE WEEKLY & MONTHLY CHARTS (HTML BARS) */}
            <div className="bg-white border border-slate-200/80 p-4 rounded-3xl shadow-sm space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
                <Activity className="w-4 h-4 text-emerald-500" />
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Dynamic Study Tracking</h3>
              </div>

              {/* Weekly study hours chart */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-[9px] font-black text-slate-400 uppercase tracking-wider">
                  <span>Weekly Study Durations</span>
                  <span className="text-emerald-600">Goal: 20h/wk</span>
                </div>

                <div className="flex justify-between items-end h-20 pt-2 px-1">
                  {weeklyHours.map((hours, idx) => {
                    const percent = (hours / 6.0) * 100;
                    return (
                      <div key={idx} className="flex flex-col items-center gap-1.5 w-6 group relative">
                        {/* Tooltip on hover */}
                        <span className="absolute -top-6 bg-slate-900 text-white font-mono text-[8px] px-1 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity z-10 whitespace-nowrap">
                          {hours}h
                        </span>
                        
                        <div className="w-3.5 bg-slate-100 rounded-full h-14 overflow-hidden relative">
                          <div 
                            className="bg-indigo-600 rounded-full absolute bottom-0 left-0 right-0 transition-all duration-700" 
                            style={{ height: `${percent}%` }}
                          />
                        </div>
                        <span className="text-[8px] font-mono font-bold text-slate-400">{weekdays[idx]}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Monthly study hours chart */}
              <div className="space-y-2 pt-3 border-t border-slate-100">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">Monthly Study Accumulation</span>
                
                <div className="space-y-2">
                  {monthlyHours.map((hours, idx) => {
                    const percent = (hours / 30.0) * 100;
                    return (
                      <div key={idx} className="space-y-1">
                        <div className="flex justify-between items-center text-[8.5px] font-mono font-bold text-slate-500">
                          <span>{months[idx]}</span>
                          <span>{hours} hrs</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden relative border border-slate-150">
                          <div 
                            className="bg-emerald-500 rounded-full h-full transition-all duration-700" 
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* UNLOCKED BADGES milestone showcase */}
            <div className="space-y-3">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">Classroom Badges Case</h4>
              <div className="grid grid-cols-2 gap-3">
                {profile.badges.map(b => (
                  <button
                    key={b.id}
                    onClick={() => handleBadgeClick(b.name)}
                    className="bg-white border border-slate-200 p-3 rounded-2xl flex items-center gap-2.5 text-left transition-transform hover:scale-[1.02] active:scale-98 cursor-pointer shadow-sm"
                  >
                    <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl shrink-0">
                      <span className="text-lg">{b.icon}</span>
                    </div>
                    <div>
                      <h4 className="text-[10px] font-bold text-slate-800">{b.name}</h4>
                      <p className="text-[8px] text-slate-400 mt-0.5 leading-tight">{b.description}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

          </div>
        )}
      </div>

    </div>
  );
}
