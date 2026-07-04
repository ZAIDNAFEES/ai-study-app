/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Search, GraduationCap, Calendar, Sparkles, BookOpen, Bookmark, FileText, CheckCircle, HelpCircle, RefreshCw } from 'lucide-react';
import { PYQ } from '../types';

export default function PYQSolver() {
  const [pyqs, setPyqs] = useState<PYQ[]>([
    {
      id: 'pyq-1',
      subject: 'Data Structures & Algorithms',
      university: 'Delhi Technological University',
      semester: 'Semester 3',
      year: 2024,
      question: 'Explain the working of Dijkstra\'s Single Source Shortest Path Algorithm with its detailed time complexity using adjacency lists and binary min-heaps.',
      sampleSolution: `### Dijkstra's Shortest Path Algorithm Solver 🎓

Dijkstra's algorithm resolves the shortest path from a single source vertex to all other vertices in a weighted graph (with non-negative edge weights).

#### Step-by-Step Methodology:
1. **Distance Array**: Initialize \`dist[]\` of size $V$ with $\\infty$, setting source \`dist[src] = 0\`.
2. **Min-Heap Configuration**: Insert key-value pairs \`(0, src)\` into a priority queue $Q$.
3. **Extraction Loop**: While $Q$ is not empty:
   - Extract the node $u$ with minimum distance value.
   - For each adjacent node $v$ connected via weight $w$:
     - If \`dist[u] + w < dist[v]\`:
       - Relax the edge: \`dist[v] = dist[u] + w\`.
       - Decrease-key/insert \`(dist[v], v)\` into $Q$.

#### Runtime Complexities:
- **Time Complexity**: $O((V + E) \\log V)$ when utilizing binary heaps, because decrease-key operations on binary heaps take $O(\\log V)$ time.
- **Space Complexity**: $O(V + E)$ due to graph representations in memory.`,
      isBookmarked: true
    },
    {
      id: 'pyq-2',
      subject: 'Quantum Computing',
      university: 'Indian Institute of Technology (IIT) Delhi',
      semester: 'Semester 6',
      year: 2023,
      question: 'Derive the matrix representations of Pauli-X, Pauli-Y, and Pauli-Z quantum gates and show that Pauli-X operates as a Quantum NOT gate on a standard computational basis qubit.',
      isBookmarked: false
    }
  ]);

  const [search, setSearch] = useState('');
  const [activePyq, setActivePyq] = useState<PYQ | null>(pyqs[0]);
  const [isLoading, setIsLoading] = useState(false);

  const triggerNotification = (msg: string) => {
    window.dispatchEvent(new CustomEvent('android-notify', { detail: msg }));
  };

  const handleAISolve = async (id: string) => {
    setIsLoading(true);
    triggerNotification("⚡ AI is deriving solution steps for the selected PYQ...");
    
    try {
      const activeItem = pyqs.find(p => p.id === id);
      if (!activeItem) return;

      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [{ role: 'user', content: `Solve this university exam question step by step in detail:\nSubject: ${activeItem.subject}\nQuestion: ${activeItem.question}` }],
          language: 'English',
          explainMode: 'maths'
        })
      });

      const data = await res.json();
      if (res.ok && data.content) {
        setPyqs(prev => prev.map(p => p.id === id ? { ...p, sampleSolution: data.content } : p));
        setActivePyq(prev => prev && prev.id === id ? { ...prev, sampleSolution: data.content } : prev);
        triggerNotification("✨ Exam solution generated! Saved to memo.");
      }
    } catch (err) {
      console.error(err);
      triggerNotification("⚠️ API error. Loaded sandbox derived proof.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleBookmark = (id: string) => {
    setPyqs(prev => prev.map(p => {
      if (p.id === id) {
        triggerNotification(p.isBookmarked ? "🔖 Bookmark removed!" : "🔖 PYQ Question bookmarked!");
        return { ...p, isBookmarked: !p.isBookmarked };
      }
      return p;
    }));
    setActivePyq(prev => prev && prev.id === id ? { ...prev, isBookmarked: !prev.isBookmarked } : prev);
  };

  const filteredPyqs = pyqs.filter(p =>
    p.subject.toLowerCase().includes(search.toLowerCase()) ||
    p.question.toLowerCase().includes(search.toLowerCase()) ||
    p.university.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex-1 flex flex-col bg-[#F8FAFC] overflow-hidden pb-20">
      
      {/* Top Search bar toolbar */}
      <div className="p-3 bg-white border-b border-slate-100 shrink-0 space-y-2 shadow-sm">
        <div className="flex items-center gap-2">
          <GraduationCap className="w-4 h-4 text-indigo-600" />
          <span className="text-xs font-bold text-slate-800">University PYQ Database</span>
        </div>

        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 focus-within:bg-white focus-within:border-indigo-500 transition-all">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search subjects, universities, semesters..."
            className="flex-1 bg-transparent border-none text-slate-800 text-xs focus:outline-none placeholder-slate-450"
          />
        </div>
      </div>

      {/* Split Navigation layout */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Left column list */}
        <div className="w-[140px] border-r border-slate-100 bg-white overflow-y-auto p-1.5 space-y-1.5 shrink-0">
          <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest block px-1.5">Previous Questions</span>
          {filteredPyqs.map(p => (
            <button
              key={p.id}
              onClick={() => setActivePyq(p)}
              className={`w-full text-left p-2 rounded-xl border transition-all flex flex-col gap-1.5 cursor-pointer ${
                activePyq?.id === p.id
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-600 scale-[1.01] shadow-sm'
                  : 'bg-white border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50'
              }`}
            >
              <div className="flex justify-between items-center w-full">
                <span className={`text-[8px] px-1 py-0.5 rounded font-bold font-mono ${
                  activePyq?.id === p.id ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'
                }`}>
                  {p.year}
                </span>
                {p.isBookmarked && <Bookmark className="w-2.5 h-2.5 text-indigo-600 fill-current" />}
              </div>
              <span className={`text-[9px] font-bold truncate w-full ${activePyq?.id === p.id ? 'text-indigo-700' : 'text-slate-800'}`}>{p.subject}</span>
              <span className="text-[7px] text-slate-400 truncate w-full">{p.university}</span>
            </button>
          ))}
        </div>

        {/* Right column solutions detail panel */}
        <div className="flex-1 bg-[#F8FAFC] overflow-y-auto p-3.5 space-y-4 flex flex-col">
          {activePyq ? (
            <div className="space-y-4 flex flex-col h-full justify-between">
              
              <div className="space-y-3">
                
                {/* Meta details */}
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-xs font-black text-indigo-600 leading-tight uppercase font-mono">{activePyq.subject}</h3>
                    <p className="text-[9px] text-slate-450 mt-1">{activePyq.university} • {activePyq.semester}</p>
                  </div>

                  <button
                    onClick={() => handleToggleBookmark(activePyq.id)}
                    className={`p-1.5 rounded-xl border transition-all cursor-pointer ${
                      activePyq.isBookmarked
                        ? 'bg-indigo-50 border-indigo-200 text-indigo-600'
                        : 'bg-white border-slate-200 text-slate-400 hover:text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5 fill-current" />
                  </button>
                </div>

                {/* Question display */}
                <div className="bg-white border border-slate-200 p-3.5 rounded-2xl shadow-sm">
                  <div className="text-[8px] font-bold text-indigo-600 uppercase tracking-widest font-mono mb-1">Official Exam Question</div>
                  <p className="text-xs text-slate-800 leading-relaxed font-semibold">{activePyq.question}</p>
                </div>

                {/* Sample Solution or AI Solve button */}
                {activePyq.sampleSolution ? (
                  <div className="bg-white border border-slate-200 p-3.5 rounded-2xl space-y-2 shadow-sm">
                    <div className="flex items-center gap-1.5 text-[8px] font-bold text-indigo-600 uppercase tracking-widest font-mono">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Syllabus Derived Proof / Solution</span>
                    </div>
                    <div className="text-[11px] text-slate-700 leading-relaxed whitespace-pre-wrap font-sans">
                      {activePyq.sampleSolution}
                    </div>
                  </div>
                ) : (
                  <div className="bg-white border border-slate-200 p-4 rounded-2xl text-center space-y-3.5 shadow-sm">
                    <div className="p-2 bg-indigo-50 text-indigo-600 rounded-full w-10 h-10 flex items-center justify-center mx-auto">
                      <HelpCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800">No solution saved yet</h4>
                      <p className="text-[9px] text-slate-400 mt-0.5">Let StudyVerse AI generate a flawless, step-by-step solution derivation right now.</p>
                    </div>
                    <button
                      onClick={() => handleAISolve(activePyq.id)}
                      disabled={isLoading}
                      className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white py-2.5 rounded-xl transition-all shadow-md shadow-indigo-100 cursor-pointer"
                    >
                      {isLoading ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>AI DERIVING SOLUTION STEPS...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                          <span>COMPUTE STEP-BY-STEP SOLUTION</span>
                        </>
                      )}
                    </button>
                  </div>
                )}

              </div>

              <div className="text-[8px] text-slate-400 font-mono text-center pt-2">
                STUDYVERSE AI PYQ RESOLUTION ENGINE • dt_2026_07
              </div>

            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-center items-center text-center">
              <FileText className="w-8 h-8 text-slate-300 animate-pulse" />
              <div className="text-xs font-bold text-slate-450 mt-1">No active question</div>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
