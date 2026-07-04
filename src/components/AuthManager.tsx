/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Mail, 
  Lock, 
  Phone, 
  User, 
  Globe, 
  BookOpen, 
  Clock, 
  Check, 
  Shield, 
  Smartphone, 
  ArrowRight, 
  ChevronRight, 
  Activity, 
  LogOut, 
  Info,
  Layers,
  ArrowLeft,
  Key
} from 'lucide-react';
import { StudentProfile } from '../types';

interface AuthManagerProps {
  onAuthSuccess: (profile: StudentProfile) => void;
}

export default function AuthManager({ onAuthSuccess }: AuthManagerProps) {
  // Navigation Steps: 'splash' | 'login' | 'register' | 'forgot' | 'otp' | 'verification_pending' | 'onboarding'
  const [step, setStep] = useState<'splash' | 'login' | 'register' | 'forgot' | 'otp' | 'verification_pending' | 'onboarding'>('splash');
  const [rememberMe, setRememberMe] = useState(true);
  
  // Auth Form Fields(AFT=aff+user input system from ui and otp programs)
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [otpCode, setOtpCode] = useState(['', '', '', '', '', '']);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Onboarding Quiz Fields
  const [onboardName, setOnboardName] = useState('');
  const [onboardCourse, setOnboardCourse] = useState('Computer Science');
  const [onboardSemester, setOnboardSemester] = useState('Semester 3');
  const [onboardUniversity, setOnboardUniversity] = useState('Delhi Technological University');
  const [onboardSubjects, setOnboardSubjects] = useState('Discrete Maths, Database Management Systems, Computer Networks');
  const [onboardStudyGoal, setOnboardStudyGoal] = useState('2 hours');
  const [onboardLanguage, setOnboardLanguage] = useState<'English' | 'Hindi' | 'Hinglish'>('English');
  const [onboardStyle, setOnboardStyle] = useState('Visual & Hands-on');
  const [onboardTheme, setOnboardTheme] = useState<'Cosmic Slate' | 'Amethyst Violet' | 'Emerald Forest'>('Cosmic Slate');

  // Timer for Splash Screen auto-progress or onboarding transitions()
  useEffect(() => {
    if (step === 'splash') {
      const timer = setTimeout(() => {
        // Auto-check if token exists in localStorage to simulate Remember Me / Auto Login
        const storedProfile = localStorage.getItem('study_user_session');
        if (storedProfile) {
          try {
            const parsed = JSON.parse(storedProfile);
            triggerNotification(`Welcome back, ${parsed.name}! Auto-logging you in.`);
            onAuthSuccess(parsed);
            return;
          } catch (e) {
            console.error("Auto login parse error", e);
          }
        }
        setStep('login');
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [step]);

  const triggerNotification = (msg: string) => {
    window.dispatchEvent(new CustomEvent('android-notify', { detail: msg }));
  };

  const playSystemChime = () => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.1); // A5
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } catch {}
  };

  // Login handler
  const handleEmailLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!email.includes('@') || email.length < 5) {
      setAuthError('Please enter a valid academic email address.');
      return;
    }
    if (password.length < 6) {
      setAuthError('Password must contain at least 6 characters.');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      playSystemChime();
      triggerNotification("🔐 Login successful! Let's load your workspace.");
      
      const newProfile: StudentProfile = {
        name: email.split('@')[0].toUpperCase(),
        level: 1,
        xp: 10,
        streak: 1,
        lastActiveDate: new Date().toISOString(),
        studyHours: 0,
        totalQuizzes: 0,
        totalNotes: 0,
        coins: 100,
        avatar: '🎓',
        badges: []
      };

      if (rememberMe) {
        localStorage.setItem('study_user_session', JSON.stringify(newProfile));
      }
      onAuthSuccess(newProfile);
    }, 1200);
  };

  // Sign up handler
  const handleEmailRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!email.includes('@')) {
      setAuthError('Please enter a valid email.');
      return;
    }
    if (password.length < 6) {
      setAuthError('Password must be 6+ characters.');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setStep('verification_pending');
      triggerNotification("✉️ Verification link dispatched to your inbox!");
    }, 1200);
  };

  // Phone registration / login
  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (phone.length < 10) {
      setAuthError('Please specify a valid 10-digit mobile number.');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setStep('otp');
      triggerNotification("💬 6-Digit OTP security code dispatched via SMS!");
    }, 1200);
  };

  // OTP verify handler
  const handleOTPVerify = () => {
    const fullCode = otpCode.join('');
    if (fullCode.length < 6) {
      setAuthError('Please fill in all 6 numbers.');
      return;
    }
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      playSystemChime();
      triggerNotification("📱 Phone authentication completed successfully!");
      setStep('onboarding');
    }, 1200);
  };

  // Forgot password
  const handleForgotPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) {
      setAuthError('Please specify your registered account email.');
      return;
    }
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      triggerNotification("📨 Password restoration checklist dispatched to inbox.");
      setStep('login');
    }, 1250);
  };

  // Social & Google / Apple logins
  const handleSocialAuth = (provider: 'google' | 'apple' | 'guest') => {
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      playSystemChime();
      
      if (provider === 'guest') {
        triggerNotification("🕊️ Continuing as Guest Scholar.");
        setStep('onboarding');
      } else {
        triggerNotification(`🔗 Verified identity via Secure ${provider === 'google' ? 'Google Account' : 'Apple ID'}!`);
        setStep('onboarding');
      }
    }, 1000);
  };

  // Onboarding Complete Handler
  const handleOnboardingComplete = () => {
    const finalProfile: StudentProfile = {
      name: onboardName.trim() || 'Study Scholar',
      level: 1,
      xp: 50, // bonus onboarding completion
      streak: 1,
      lastActiveDate: new Date().toISOString(),
      studyHours: 0,
      totalQuizzes: 0,
      totalNotes: 0,
      coins: 150, // premium startup coins
      avatar: '🧠',
      badges: [
        { id: 'b-onb', name: 'Onboarded Sage', description: 'Complete study curriculum setup', icon: '🌟', targetXP: 50 }
      ],
      university: onboardUniversity,
      course: onboardCourse,
      semester: onboardSemester,
      subjects: onboardSubjects,
      studyGoal: onboardStudyGoal,
      preferredLanguage: onboardLanguage,
      learningStyle: onboardStyle,
      theme: onboardTheme
    };

    localStorage.setItem('study_user_session', JSON.stringify(finalProfile));
    
    // Store localized preferences in system
    triggerNotification("🚀 Academic space configured! Welcome to StudyVerse AI.");
    onAuthSuccess(finalProfile);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-900 text-slate-100 select-none overflow-hidden relative font-sans">
      
      {/* Background radial cosmic glows */}
      <div className="absolute top-[-20%] left-[-20%] w-[80%] h-[80%] rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-20%] w-[80%] h-[80%] rounded-full bg-indigo-600/10 blur-3xl pointer-events-none" />

      {/* 1. SPLASH SCREEN */}
      {step === 'splash' && (
        <div className="flex-1 flex flex-col items-center justify-center p-6 space-y-6 text-center animate-fadeIn">
          <div className="p-5 bg-gradient-to-tr from-indigo-500 to-purple-600 rounded-[2.5rem] shadow-2xl relative shadow-indigo-500/20 animate-pulse">
            <Sparkles className="w-14 h-14 text-white" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-black tracking-tight text-white font-sans bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
              STUDYVERSE AI
            </h1>
            <p className="text-xs text-indigo-300 uppercase tracking-widest font-extrabold font-mono">
              Academic Copilot & Revision Space
            </p>
          </div>
          <div className="w-36 h-1.5 bg-slate-800 rounded-full overflow-hidden border border-slate-700/50">
            <div className="h-full bg-indigo-500 rounded-full animate-progress" style={{ width: '100%' }} />
          </div>
          <p className="text-[10px] text-slate-500 font-mono">APP VERSION 2.5.0 • COZY AMBIENT SECURED</p>
        </div>
      )}

      {/* 2. LOGIN VIEW */}
      {step === 'login' && (
        <div className="flex-1 flex flex-col justify-between p-6 overflow-y-auto scrollbar-none animate-fadeIn space-y-5">
          <div className="space-y-2 text-center pt-4">
            <h2 className="text-xl font-extrabold text-white">Let's Study Smarter</h2>
            <p className="text-[11px] text-slate-400">Unlock mock tests, instant summaries, and gamified streak tasks.</p>
          </div>

          <form onSubmit={handleEmailLogin} className="space-y-4">
            {authError && (
              <div className="p-3 bg-red-950/50 border border-red-500/30 text-[11px] text-red-200 rounded-2xl text-center">
                ⚠️ {authError}
              </div>
            )}

            <div className="space-y-3.5">
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  placeholder="Enter email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-950/60 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 text-xs rounded-2xl pl-10 pr-4 py-3 text-white outline-none placeholder:text-slate-500"
                  required
                />
              </div>

              <div className="relative">
                <Lock className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                <input
                  type="password"
                  placeholder="Enter secure password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-950/60 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 text-xs rounded-2xl pl-10 pr-4 py-3 text-white outline-none placeholder:text-slate-500"
                  required
                />
              </div>
            </div>

            <div className="flex justify-between items-center text-[10px] px-1 font-semibold text-slate-400">
              <button 
                type="button" 
                onClick={() => setRememberMe(!rememberMe)} 
                className="flex items-center gap-1.5 focus:outline-none hover:text-slate-200 cursor-pointer"
              >
                <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${rememberMe ? 'bg-indigo-600 border-indigo-500 text-white' : 'border-slate-700 bg-transparent'}`}>
                  {rememberMe && <Check className="w-3 h-3" />}
                </div>
                Keep me logged in
              </button>
              <button 
                type="button" 
                onClick={() => setStep('forgot')} 
                className="hover:text-indigo-400 focus:outline-none cursor-pointer"
              >
                Forgot Password?
              </button>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-bold rounded-2xl shadow-lg transition-all transform active:scale-98 cursor-pointer flex justify-center items-center gap-2"
            >
              {isSubmitting ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>Enter Workspace <ArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </form>

          {/* Phone / Mobile quick login */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-slate-600 text-[9px] uppercase tracking-wider font-extrabold">
              <div className="flex-1 h-px bg-slate-800" />
              <span>OR LOG IN VIA</span>
              <div className="flex-1 h-px bg-slate-800" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => handleSocialAuth('google')}
                className="py-2.5 bg-slate-950/60 border border-slate-800 hover:border-slate-700 rounded-xl text-[11px] font-bold text-slate-300 flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <span>Google Account</span>
              </button>
              <button
                onClick={() => setStep('otp')}
                className="py-2.5 bg-slate-950/60 border border-slate-800 hover:border-slate-700 rounded-xl text-[11px] font-bold text-slate-300 flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                <span>Phone OTP</span>
              </button>
            </div>

            <div className="text-center">
              <button
                onClick={() => handleSocialAuth('guest')}
                className="text-[10px] text-slate-400 hover:text-indigo-400 font-bold transition-all focus:outline-none cursor-pointer"
              >
                Continue directly as Guest Scholar
              </button>
            </div>
          </div>

          <div className="text-center text-[9px] text-slate-500">
            By continuing, you agree to our <a href="#privacy" className="underline hover:text-slate-300">Privacy Policy</a> and <a href="#terms" className="underline hover:text-slate-300">Terms of Service</a>.
          </div>
        </div>
      )}

      {/* 3. REGISTER VIEW */}
      {step === 'verification_pending' && (
        <div className="flex-1 flex flex-col justify-center items-center p-6 text-center space-y-6 animate-fadeIn">
          <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-3xl text-emerald-400 animate-bounce">
            <Mail className="w-10 h-10" />
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-extrabold text-white">Email Verification Dispatched</h3>
            <p className="text-xs text-slate-400 max-w-xs mx-auto leading-relaxed">
              We sent a validation link to your student email. Please tap the link to activate your dynamic Firestore backups.
            </p>
          </div>
          <button
            onClick={() => setStep('onboarding')}
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl cursor-pointer shadow-md transition-all"
          >
            I verified my email
          </button>
        </div>
      )}

      {/* 4. FORGOT PASSWORD */}
      {step === 'forgot' && (
        <div className="flex-1 flex flex-col justify-center p-6 space-y-5 animate-fadeIn">
          <div className="flex items-center gap-2">
            <button onClick={() => setStep('login')} className="p-1 hover:bg-slate-800 rounded-lg cursor-pointer text-slate-400">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h3 className="text-sm font-bold text-slate-200">Reset Credentials</h3>
          </div>

          <div className="space-y-1">
            <h4 className="text-lg font-extrabold text-white">Forgot password?</h4>
            <p className="text-xs text-slate-400">We will dispatch an recovery key to reconfigure your study profile password.</p>
          </div>

          <form onSubmit={handleForgotPasswordSubmit} className="space-y-4">
            <div className="relative">
              <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
              <input
                type="email"
                placeholder="Enter registered email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-950/60 border border-slate-800 focus:border-indigo-500 text-xs rounded-2xl pl-10 pr-4 py-3 text-white outline-none"
                required
              />
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-2xl cursor-pointer"
            >
              Dispatch Reset Instructions
            </button>
          </form>
        </div>
      )}

      {/* 5. OTP VIEW */}
      {step === 'otp' && (
        <div className="flex-1 flex flex-col justify-between p-6 animate-fadeIn space-y-5">
          <div className="space-y-5">
            <div className="flex items-center gap-2">
              <button onClick={() => setStep('login')} className="p-1 hover:bg-slate-800 rounded-lg cursor-pointer text-slate-400">
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h3 className="text-sm font-bold text-slate-200">Phone Login OTP</h3>
            </div>

            <div className="space-y-1">
              <h4 className="text-lg font-extrabold text-white">Enter SMS Code</h4>
              <p className="text-xs text-slate-400">We sent a 6-digit verification code. Enter code below.</p>
            </div>

            <div className="relative">
              <Smartphone className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
              <input
                type="tel"
                placeholder="Enter phone number (+91 9XXXX XXXXX)"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-slate-950/60 border border-slate-800 focus:border-indigo-500 text-xs rounded-2xl pl-10 pr-4 py-3 text-white outline-none placeholder:text-slate-500"
              />
            </div>

            <div className="flex justify-between gap-2.5">
              {otpCode.map((digit, idx) => (
                <input
                  key={idx}
                  type="text"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => {
                    const nextDigits = [...otpCode];
                    nextDigits[idx] = e.target.value;
                    setOtpCode(nextDigits);
                    // focus next field
                    if (e.target.value && e.target.nextSibling) {
                      (e.target.nextSibling as HTMLInputElement).focus();
                    }
                  }}
                  className="w-10 h-12 bg-slate-950/80 border border-slate-800 focus:border-indigo-500 text-center text-lg font-mono font-bold rounded-xl text-white outline-none"
                />
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <button
              onClick={handleOTPVerify}
              disabled={isSubmitting}
              className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-bold rounded-2xl cursor-pointer"
            >
              Verify OTP Code
            </button>
            <button
              onClick={() => {
                triggerNotification("💬 Re-sent security code!");
              }}
              className="w-full text-center text-[10px] text-slate-400 hover:text-slate-200 cursor-pointer focus:outline-none"
            >
              Didn't receive SMS? Resend code
            </button>
          </div>
        </div>
      )}

      {/* 6. ONBOARDING PREFERENCES CHANGER */}
      {step === 'onboarding' && (
        <div className="flex-1 flex flex-col justify-between p-6 overflow-y-auto scrollbar-none animate-fadeIn space-y-5">
          <div className="space-y-1.5 pt-2">
            <span className="text-[9px] font-black tracking-widest text-indigo-400 uppercase font-mono">STEP 2 OF 2 • PROFILE DESIGN</span>
            <h3 className="text-lg font-extrabold text-white">Configure Your Classroom</h3>
            <p className="text-xs text-slate-400">Let's fine-tune StudyVerse AI's diagnostic engine to suit your schedule.</p>
          </div>

          <div className="space-y-4 text-xs">
            {/* Name */}
            <div className="space-y-1">
              <label className="text-[9px] font-bold text-slate-400 uppercase">Your Name</label>
              <input
                type="text"
                value={onboardName}
                onChange={(e) => setOnboardName(e.target.value)}
                placeholder="e.g. Zaid Nafees"
                className="w-full bg-slate-950 border border-slate-800 text-xs rounded-xl px-3 py-2.5 text-slate-200 outline-none focus:border-indigo-500"
              />
            </div>

            {/* University */}
            <div className="space-y-1">
              <label className="text-[9px] font-bold text-slate-400 uppercase">College / University Name</label>
              <input
                type="text"
                value={onboardUniversity}
                onChange={(e) => setOnboardUniversity(e.target.value)}
                placeholder="e.g. DTU University"
                className="w-full bg-slate-950 border border-slate-800 text-xs rounded-xl px-3 py-2.5 text-slate-200 outline-none focus:border-indigo-500"
              />
            </div>

            {/* Course & Semester row */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase">Course/Major</label>
                <input
                  type="text"
                  value={onboardCourse}
                  onChange={(e) => setOnboardCourse(e.target.value)}
                  placeholder="e.g. B.Tech CSE"
                  className="w-full bg-slate-950 border border-slate-800 text-xs rounded-xl px-3 py-2.5 text-slate-200 outline-none focus:border-indigo-500"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase">Semester</label>
                <input
                  type="text"
                  value={onboardSemester}
                  onChange={(e) => setOnboardSemester(e.target.value)}
                  placeholder="e.g. Semester 3"
                  className="w-full bg-slate-950 border border-slate-800 text-xs rounded-xl px-3 py-2.5 text-slate-200 outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            {/* Subjects */}
            <div className="space-y-1">
              <label className="text-[9px] font-bold text-slate-400 uppercase">Syllabus Subjects (Comma Separated)</label>
              <input
                type="text"
                value={onboardSubjects}
                onChange={(e) => setOnboardSubjects(e.target.value)}
                placeholder="Maths, Physics, OS"
                className="w-full bg-slate-950 border border-slate-800 text-xs rounded-xl px-3 py-2.5 text-slate-200 outline-none focus:border-indigo-500"
              />
            </div>

            {/* Language & Style preferences */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase">Tutor Language</label>
                <select
                  value={onboardLanguage}
                  onChange={(e) => setOnboardLanguage(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 text-[11px] rounded-xl px-3 py-2.5 text-slate-200 outline-none focus:border-indigo-500"
                >
                  <option value="English">English</option>
                  <option value="Hinglish">Hinglish</option>
                  <option value="Hindi">Hindi</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase">Study Goal</label>
                <select
                  value={onboardStudyGoal}
                  onChange={(e) => setOnboardStudyGoal(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-[11px] rounded-xl px-3 py-2.5 text-slate-200 outline-none focus:border-indigo-500"
                >
                  <option value="1 hour">1 hour/day</option>
                  <option value="2 hours">2 hours/day</option>
                  <option value="4 hours">4 hours/day</option>
                </select>
              </div>
            </div>

            {/* Theme brand */}
            <div className="space-y-1">
              <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Visual Slate Theme</label>
              <div className="grid grid-cols-3 gap-2">
                {(['Cosmic Slate', 'Amethyst Violet', 'Emerald Forest'] as const).map(t => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setOnboardTheme(t)}
                    className={`py-2 text-[8px] font-black uppercase rounded-xl border transition-all cursor-pointer ${
                      onboardTheme === t
                        ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-md'
                        : 'bg-slate-950/60 border-slate-800 text-slate-500'
                    }`}
                  >
                    {t.replace(' ', '\n')}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            onClick={handleOnboardingComplete}
            className="w-full py-3.5 mt-2 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs rounded-2xl flex items-center justify-center gap-2 cursor-pointer shadow-xl"
          >
            Create Academic Account <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

    </div>
  );
}
