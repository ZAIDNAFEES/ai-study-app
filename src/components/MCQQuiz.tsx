/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { HelpCircle, RefreshCw, Timer, Award, AlertCircle, Play, CheckCircle2, XCircle, ArrowRight, BookOpen, Star, Sparkles } from 'lucide-react';
import { MCQ } from '../types';

export default function MCQQuiz() {
  const [topic, setTopic] = useState('Operating Systems');
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');
  const [qCount, setQCount] = useState(5);
  const [questions, setQuestions] = useState<MCQ[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<{ [key: number]: string }>({});
  const [isQuizActive, setIsQuizActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showResult, setShowResult] = useState(false);

  // Timed Quiz State
  const [timeLeft, setTimeLeft] = useState(120); // 2 minutes
  const [isTimerActive, setIsTimerActive] = useState(false);

  // Leaderboard Simulation
  const [leaderboard, setLeaderboard] = useState([
    { rank: 1, name: 'Aditya Sen', score: 4.0, xp: 240 },
    { rank: 2, name: 'Priya Sharma', score: 3.75, xp: 190 },
    { rank: 3, name: 'You', score: 0.0, xp: 0 },
    { rank: 4, name: 'Rohan Gupta', score: 3.0, xp: 120 },
    { rank: 5, name: 'Sneha Patel', score: 2.25, xp: 90 },
  ]);

  const triggerNotification = (msg: string) => {
    window.dispatchEvent(new CustomEvent('android-notify', { detail: msg }));
  };

  // Timer Countdown loop
  useEffect(() => {
    let timer: any;
    if (isTimerActive && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isTimerActive) {
      handleFinishQuiz();
      triggerNotification("⏰ Time is up! Grading your quiz automatically.");
    }
    return () => clearInterval(timer);
  }, [isTimerActive, timeLeft]);

  const handleGenerateQuiz = async () => {
    setIsLoading(true);
    setIsQuizActive(false);
    setShowResult(false);
    setSelectedAnswers({});
    setCurrentIndex(0);
    setTimeLeft(qCount * 30); // 30 seconds per question
    triggerNotification(`⚡ Crafting AI Timed Quiz on ${topic}...`);

    try {
      const res = await fetch('/api/ai/generate-mcqs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: topic,
          difficulty: difficulty,
          count: qCount,
        }),
      });

      const data = await res.json();
      if (res.ok && Array.isArray(data)) {
        setQuestions(data);
        setIsQuizActive(true);
        setIsTimerActive(true);
        triggerNotification("📝 Timed study quiz generated. Good luck!");
      }
    } catch (err) {
      console.error(err);
      triggerNotification("⚠️ API offline, loaded mock questions.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectOption = (option: string) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [currentIndex]: option,
    }));
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      handleFinishQuiz();
    }
  };

  const handleFinishQuiz = () => {
    setIsTimerActive(false);
    setShowResult(true);
    setIsQuizActive(false);

    // Calculate score (with negative marking of -0.25)
    let correctCount = 0;
    let incorrectCount = 0;

    questions.forEach((q, idx) => {
      const ans = selectedAnswers[idx];
      if (ans === q.answer) {
        correctCount++;
      } else if (ans !== undefined) {
        incorrectCount++;
      }
    });

    const finalScore = correctCount * 1.0 - incorrectCount * 0.25;
    triggerNotification(`🏆 Quiz Completed! Score: ${finalScore}/${questions.length}`);

    // Update Simulated Leaderboard
    const xpGain = Math.max(0, Math.floor(finalScore * 50));
    setLeaderboard(prev => {
      const updated = prev.map(item => {
        if (item.name === 'You') {
          return { ...item, score: finalScore, xp: xpGain };
        }
        return item;
      });
      // re-sort by score
      return updated.sort((a, b) => b.score - a.score).map((item, index) => ({ ...item, rank: index + 1 }));
    });

    // Award XP directly to user stats
    window.dispatchEvent(new CustomEvent('study-earn-xp', { detail: { xp: xpGain } }));
  };

  return (
    <div className="flex-1 flex flex-col bg-[#F8FAFC] overflow-hidden pb-20">
      
      {/* Quiz Top status banner */}
      <div className="p-3 bg-white border-b border-slate-100 flex justify-between items-center shrink-0 shadow-sm">
        <div className="flex items-center gap-2">
          <Award className="w-4 h-4 text-indigo-600" />
          <span className="text-xs font-bold text-slate-800">AI MCQ Test Simulator</span>
        </div>

        {isQuizActive && (
          <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1 rounded-xl border border-rose-100 text-rose-600">
            <Timer className="w-4 h-4 animate-pulse" />
            <span className="text-[10px] font-mono font-bold">
              {Math.floor(timeLeft / 60)}:{(timeLeft % 60) < 10 ? '0' : ''}{timeLeft % 60}
            </span>
          </div>
        )}
      </div>

      {/* Main Container Workspace */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5 scrollbar-thin">
        
        {/* State A: Entry Setup form */}
        {!isQuizActive && !showResult && (
          <div className="space-y-4">
            
            <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-sm space-y-4">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-widest flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                <span>Configure Timed Quiz</span>
              </h3>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Enter Syllabus Topic</label>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g. Newtonian Gravity, Cellular Biology"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
                />
              </div>

              {/* Difficulty selects */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Select Difficulty</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Easy', 'Medium', 'Hard'] as const).map(d => (
                    <button
                      key={d}
                      onClick={() => setDifficulty(d)}
                      className={`py-2 text-[10px] font-bold rounded-xl border transition-all cursor-pointer ${
                        difficulty === d
                          ? 'bg-indigo-50 border-indigo-200 text-indigo-600 shadow-sm'
                          : 'bg-slate-50 border-slate-100 text-slate-500 hover:bg-slate-100'
                      }`}
                    >
                      {d.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              {/* Count slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Question count</label>
                  <span className="text-[10px] font-mono text-indigo-600 font-bold">{qCount} Questions</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="10"
                  value={qCount}
                  onChange={(e) => setQCount(parseInt(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>

              <div className="flex items-center gap-2 text-[9px] text-indigo-600 bg-indigo-50/50 p-2.5 border border-indigo-100 rounded-xl leading-relaxed">
                <AlertCircle className="w-4 h-4 text-indigo-500 shrink-0" />
                <span>Enabling standard negative marking (-0.25). Incorrect selections deduct 1/4 marks automatically.</span>
              </div>

              <button
                onClick={handleGenerateQuiz}
                disabled={isLoading || !topic.trim()}
                className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-xs font-bold text-white py-3 rounded-2xl transition-all shadow-md shadow-indigo-100 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>GENERATING QUIZ SYLLABUS...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    <span>START TIMED CLASSROOM TEST</span>
                  </>
                )}
              </button>
            </div>

            {/* Leaderboard panel preview */}
            <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-sm">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Syllabus Champion Leaderboard</h3>
              <div className="space-y-2">
                {leaderboard.map((user) => (
                  <div key={user.rank} className={`flex justify-between items-center p-2 rounded-xl border ${
                    user.name === 'You' ? 'bg-indigo-50 border-indigo-100' : 'bg-slate-50/50 border-slate-100'
                  }`}>
                    <div className="flex items-center gap-2 text-xs">
                      <span className={`w-5 h-5 rounded-full flex items-center justify-center font-bold font-mono text-[9px] ${
                        user.rank === 1 ? 'bg-amber-100 text-amber-700' : 'bg-slate-200 text-slate-500'
                      }`}>{user.rank}</span>
                      <span className="font-semibold text-slate-800">{user.name}</span>
                    </div>
                    <div className="text-right text-[10px] font-mono">
                      <div className="text-slate-800 font-extrabold">{user.score >= 0 ? `+${user.score}` : user.score} pts</div>
                      <div className="text-indigo-600 text-[8px] font-bold">+{user.xp} XP</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* State B: Active Question layout */}
        {isQuizActive && questions.length > 0 && (
          <div className="space-y-4">
            
            {/* Question Card progress */}
            <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold font-mono uppercase tracking-widest">
              <span>QUESTION {currentIndex + 1} of {questions.length}</span>
              <span className="bg-indigo-50 text-indigo-600 px-2.5 py-1 rounded-full">{difficulty.toUpperCase()}</span>
            </div>

            {/* Actual Question */}
            <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-sm min-h-[90px] flex items-center justify-center text-center">
              <h4 className="text-xs font-extrabold text-slate-800 leading-relaxed">
                {questions[currentIndex].question}
              </h4>
            </div>

            {/* Options vertical stack */}
            <div className="space-y-2.5">
              {questions[currentIndex].options.map((option, idx) => {
                const charCode = String.fromCharCode(65 + idx); // A, B, C, D
                const isSelected = selectedAnswers[currentIndex] === option;
                return (
                  <button
                    key={idx}
                    onClick={() => handleSelectOption(option)}
                    className={`w-full text-left p-3.5 rounded-2xl border text-xs leading-relaxed transition-all flex items-start gap-3 cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-50 border-indigo-200 text-indigo-600 font-bold scale-[1.01]'
                        : 'bg-white border-slate-100 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className={`w-5 h-5 rounded-lg flex items-center justify-center text-[9px] font-extrabold border shrink-0 ${
                      isSelected ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-slate-100 border-slate-200 text-slate-500'
                    }`}>
                      {charCode}
                    </span>
                    <span className="flex-1">{option}</span>
                  </button>
                );
              })}
            </div>

            {/* Next or Finish Navigation action bottom */}
            <button
              onClick={handleNext}
              disabled={selectedAnswers[currentIndex] === undefined}
              className={`w-full flex items-center justify-center gap-1.5 py-3 rounded-2xl font-bold text-xs transition-all shadow-md ${
                selectedAnswers[currentIndex] !== undefined
                  ? 'bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white shadow-indigo-100 cursor-pointer'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <span>{currentIndex === questions.length - 1 ? 'FINISH & CALCULATE GRADE' : 'NEXT QUESTION'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

          </div>
        )}

        {/* State C: Scoring Results and Solutions */}
        {showResult && questions.length > 0 && (
          <div className="space-y-4">
            
            {/* Grade summary banner */}
            <div className="bg-white border border-slate-200 p-5 rounded-2xl text-center space-y-3 shadow-sm">
              <Award className="w-12 h-12 text-indigo-600 mx-auto animate-bounce" />
              <div>
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">Report card ready</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Syllabus test completed successfully</p>
              </div>

              {/* Scores display row */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="bg-slate-50 border border-slate-100 p-2.5 rounded-xl text-center">
                  <div className="text-lg font-black text-slate-800 font-mono">
                    {questions.filter((q, idx) => selectedAnswers[idx] === q.answer).length} / {questions.length}
                  </div>
                  <div className="text-[8px] text-slate-400 font-bold uppercase mt-0.5">Correct Answers</div>
                </div>
                <div className="bg-slate-50 border border-slate-100 p-2.5 rounded-xl text-center">
                  <div className="text-lg font-black text-rose-600 font-mono">
                    -{questions.filter((q, idx) => selectedAnswers[idx] !== undefined && selectedAnswers[idx] !== q.answer).length * 0.25}
                  </div>
                  <div className="text-[8px] text-slate-400 font-bold uppercase mt-0.5">Negative penalty</div>
                </div>
              </div>
            </div>

            {/* Solution explanations toggles */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Review incorrect answers</h3>
              {questions.map((q, idx) => {
                const userAns = selectedAnswers[idx];
                const isCorrect = userAns === q.answer;
                return (
                  <div key={idx} className={`p-3.5 rounded-2xl border ${
                    isCorrect ? 'bg-emerald-50/50 border-emerald-100' : 'bg-rose-50/50 border-rose-100'
                  }`}>
                    <div className="flex items-start gap-2">
                      {isCorrect ? (
                        <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-4.5 h-4.5 text-rose-600 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <h4 className="text-xs font-extrabold text-slate-800 leading-relaxed">{q.question}</h4>
                        <div className="mt-2 space-y-1 text-[10px]">
                          <p className="text-slate-500 font-semibold">Your selection: <span className={isCorrect ? 'text-emerald-600 font-bold' : 'text-rose-600 font-bold'}>{userAns || 'None'}</span></p>
                          <p className="text-slate-600 font-bold">Correct option: <span className="text-emerald-600">{q.answer}</span></p>
                        </div>
                        <div className="mt-2 bg-slate-50 p-2 rounded-xl border border-slate-100 flex items-start gap-2">
                          <BookOpen className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
                          <p className="text-[9px] text-slate-500 leading-relaxed">{q.explanation}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Restart testing */}
            <button
              onClick={() => {
                setShowResult(false);
                setIsQuizActive(false);
              }}
              className="w-full bg-white hover:bg-slate-50 border border-slate-200 text-xs font-bold py-3 rounded-2xl text-slate-600 transition-all cursor-pointer shadow-sm"
            >
              CHOOSE NEW SYLLABUS TOPIC
            </button>

          </div>
        )}

      </div>

    </div>
  );
}
