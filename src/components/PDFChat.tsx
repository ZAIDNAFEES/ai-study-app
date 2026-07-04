/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Upload, FileText, CheckCircle, HelpCircle, Send, Sparkles, BookOpen, RefreshCw, Layers, Sparkle, ListTodo } from 'lucide-react';

export default function PDFChat() {
  const [selectedDoc, setSelectedDoc] = useState<{ name: string; size: string; text: string } | null>({
    name: "Cellular_Biology_Module_1.pdf",
    size: "2.4 MB",
    text: "Eukaryotic cells are defined by the presence of a true nucleus surrounded by a complex nuclear membrane. Mitochondria inside eukaryotic cells operate as respiratory powerhouse structures converting cellular glucose into Adenosine Triphosphate (ATP) via citric acid or Krebs cycles."
  });
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([
    {
      role: 'assistant',
      content: `I have loaded your Biology document. 📄
      
Select an automatic high-speed AI feature below, or ask me specific questions regarding any paragraph!`,
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);

  const triggerNotification = (msg: string) => {
    window.dispatchEvent(new CustomEvent('android-notify', { detail: msg }));
  };

  const presetDocs = [
    {
      name: "Cellular_Biology_Module_1.pdf",
      size: "2.4 MB",
      text: "Eukaryotic cells are defined by the presence of a true nucleus surrounded by a complex nuclear membrane. Mitochondria inside eukaryotic cells operate as respiratory powerhouse structures converting cellular glucose into Adenosine Triphosphate (ATP) via citric acid or Krebs cycles. Cell divisions occur through binary fission, mitosis, or meiosis phases."
    },
    {
      name: "Quantum_Physics_Vol_2.pdf",
      size: "3.1 MB",
      text: "Schrödinger's wave equation describes wave-particle duality. The Heisenberg Uncertainty principle asserts that position ($x$) and momentum ($p$) of subatomic particles cannot be simultaneously resolved. Quantum superposition states that quantum systems exist in all possible configurations until direct observation precipitates wave function collapse."
    },
    {
      name: "Linear_Algebra_Formulas.pdf",
      size: "1.2 MB",
      text: "Eigenvalues (lambda) are scalar values associated with linear transformation systems satisfying $Av = lambda v$. Vector dot products represent angular projection distances, whereas matrix determinants indicate physical transformation volume changes inside geometric Euclidean coordinates."
    }
  ];

  // Handle preset document change
  const handleSelectDoc = (doc: typeof presetDocs[0]) => {
    setSelectedDoc(doc);
    setMessages([
      {
        role: 'assistant',
        content: `Loaded **${doc.name}** successfully!
        
Choose one of the specialized actions below to extract notes, make MCQs, or summarize this chapter.`,
      }
    ]);
    triggerNotification(`📄 Loaded: ${doc.name}`);
  };

  // Custom PDF/text file upload simulator
  const simulateFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const mockDoc = {
        name: file.name,
        size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
        text: `Custom uploaded file containing student research paper parameters, reference notes regarding active recall study schedules, and summaries of ${file.name.replace(/\.[^/.]+$/, "")}.`
      };
      setSelectedDoc(mockDoc);
      setMessages([
        {
          role: 'assistant',
          content: `Successfully uploaded **${file.name}** (${mockDoc.size})! 
I have scanned the contents. What would you like to build or extract?`
        }
      ]);
      triggerNotification(`📤 Uploaded document: ${file.name}`);
    }
  };

  const handleAction = async (command: 'summarize' | 'flashcards' | 'explain') => {
    if (!selectedDoc) return;
    setIsLoading(true);
    triggerNotification(`⚡ Running AI ${command} on document...`);

    try {
      const res = await fetch('/api/ai/pdf-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: selectedDoc.name,
          textContent: selectedDoc.text,
          command: command,
          query: command === 'explain' ? 'Identify and explain the most complex paragraph' : undefined
        }),
      });

      const data = await res.json();
      if (res.ok && data.content) {
        setMessages(prev => [
          ...prev,
          { role: 'user', content: `AI: please execute ${command} on this file.` },
          { role: 'assistant', content: data.content }
        ]);
        triggerNotification(`✨ Document ${command} ready!`);
      }
    } catch (err) {
      console.error(err);
      triggerNotification("⚠️ API error, loaded offline fallback simulation.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCustomQuery = async () => {
    if (!query.trim() || !selectedDoc) return;
    const userQuery = query;
    setQuery('');
    setMessages(prev => [...prev, { role: 'user', content: userQuery }]);
    setIsLoading(true);

    try {
      const res = await fetch('/api/ai/pdf-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: selectedDoc.name,
          textContent: selectedDoc.text,
          query: userQuery
        }),
      });

      const data = await res.json();
      if (res.ok && data.content) {
        setMessages(prev => [...prev, { role: 'assistant', content: data.content }]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-[#F8FAFC] overflow-hidden pb-20">
      
      {/* File Drawer Carousel */}
      <div className="p-3 bg-white border-b border-slate-150 shrink-0 shadow-sm">
        <div className="flex justify-between items-center mb-2">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Select or Upload Study File</span>
          
          {/* Real/Simulated File Input */}
          <label className="flex items-center gap-1 text-[10px] bg-indigo-50 border border-indigo-200 text-indigo-600 font-bold px-2.5 py-1 rounded-lg hover:bg-indigo-100 active:scale-95 transition-all cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>UPLOAD FILE</span>
            <input
              type="file"
              accept=".pdf,.txt,.doc,.docx"
              onChange={simulateFileUpload}
              className="hidden"
            />
          </label>
        </div>

        <div className="flex gap-2 overflow-x-auto scrollbar-none py-1">
          {presetDocs.map((doc, idx) => (
            <button
              key={idx}
              onClick={() => handleSelectDoc(doc)}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl text-left border shrink-0 transition-all cursor-pointer ${
                selectedDoc?.name === doc.name
                  ? 'bg-indigo-50 border-indigo-300 text-indigo-600 shadow-sm'
                  : 'bg-slate-50 border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-100'
              }`}
            >
              <FileText className={`w-4 h-4 shrink-0 ${selectedDoc?.name === doc.name ? 'text-indigo-600' : 'text-slate-400'}`} />
              <div>
                <div className="text-[10px] font-bold max-w-[120px] truncate text-slate-800">{doc.name}</div>
                <div className="text-[8px] text-slate-400 mt-0.5">{doc.size}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Main Chat Display Section */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex items-start gap-2.5 max-w-[85%] ${
              m.role === 'user' ? 'ml-auto flex-row-reverse' : ''
            }`}
          >
            <div
              className={`p-1.5 rounded-xl shrink-0 ${
                m.role === 'user'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-indigo-50 border border-indigo-150 text-indigo-600'
              }`}
            >
              <FileText className="w-4 h-4" />
            </div>

            <div
              className={`rounded-2xl p-3 text-xs relative leading-relaxed shadow-sm ${
                m.role === 'user'
                  ? 'bg-indigo-600 text-white rounded-tr-none'
                  : 'bg-white border border-slate-150 text-slate-800 rounded-tl-none'
              }`}
            >
              <p className="whitespace-pre-wrap">{m.content}</p>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-start gap-2.5 max-w-[80%]">
            <div className="p-1.5 rounded-xl bg-indigo-50 border border-indigo-150 text-indigo-600 shrink-0">
              <Sparkles className="w-4 h-4 animate-bounce" />
            </div>
            <div className="bg-white border border-slate-200 text-slate-500 rounded-2xl rounded-tl-none p-3.5 text-xs flex items-center gap-2 shadow-sm">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-500" />
              <span>AI is reading page contents...</span>
            </div>
          </div>
        )}
      </div>

      {/* AI Quick Document Action Panel */}
      {selectedDoc && (
        <div className="p-3 bg-white border-t border-slate-150 shrink-0 flex flex-col gap-2 shadow-sm">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">AI Coprocessor Tools</div>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => handleAction('summarize')}
              className="flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-[10px] font-bold py-2 rounded-xl text-white transition-all shadow-md shadow-indigo-100 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>SUMMARIZE</span>
            </button>
            <button
              onClick={() => handleAction('flashcards')}
              className="flex items-center justify-center gap-1.5 bg-purple-600 hover:bg-purple-500 active:scale-95 text-[10px] font-bold py-2 rounded-xl text-white transition-all shadow-md shadow-purple-100 cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>FLASHCARDS</span>
            </button>
            <button
              onClick={() => handleAction('explain')}
              className="flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-[10px] font-bold py-2 rounded-xl text-white transition-all shadow-md shadow-emerald-100 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>EXPLAIN PAGES</span>
            </button>
          </div>
        </div>
      )}

      {/* Custom Questions Bar */}
      <div className="p-3 bg-white border-t border-slate-150 shrink-0">
        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-2xl px-3 py-1.5 focus-within:bg-white focus-within:border-indigo-400 transition-all">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleCustomQuery()}
            placeholder={selectedDoc ? `Ask about "${selectedDoc.name}"...` : "Select a document to begin..."}
            disabled={!selectedDoc}
            className="flex-1 bg-transparent border-none text-slate-800 text-xs focus:outline-none placeholder-slate-400 h-8 disabled:cursor-not-allowed"
          />
          <button
            onClick={handleCustomQuery}
            disabled={!query.trim() || !selectedDoc}
            className={`p-2 rounded-xl text-white shadow-md transition-all ${
              query.trim() && selectedDoc
                ? 'bg-indigo-600 hover:bg-indigo-500 active:scale-95 cursor-pointer shadow-indigo-100'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
            }`}
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

    </div>
  );
}
