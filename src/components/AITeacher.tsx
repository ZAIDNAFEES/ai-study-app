/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, 
  Sparkles, 
  HelpCircle, 
  User, 
  Cpu, 
  RefreshCw, 
  Volume2, 
  Image, 
  Camera, 
  Mic, 
  Languages, 
  GraduationCap, 
  Search, 
  Pin, 
  Download, 
  Plus, 
  History,
  Trash2,
  Bookmark,
  X
} from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  image?: string; // base64 representation if applicable
}

interface ChatSession {
  id: string;
  title: string;
  isPinned: boolean;
  explainMode: 'standard' | 'l5' | 'code' | 'maths' | 'hindi' | 'hinglish';
  messages: Message[];
}

export default function AITeacher() {
  // Prepopulated high-fidelity sessions for premium trial experience
  const [sessions, setSessions] = useState<ChatSession[]>([
    {
      id: 'chat-1',
      title: 'Mitochondria Cellular Powerhouse',
      isPinned: true,
      explainMode: 'l5',
      messages: [
        {
          id: 'init-1',
          role: 'assistant',
          content: 'Eukaryotic cells operate like busy metropolitan cities! Mitochondria are the respiratory powerplants converting glucose fuel into clean Adenosine Triphosphate (ATP) currents. Think of ATP as cellular rechargeable batteries.'
        }
      ]
    },
    {
      id: 'chat-2',
      title: 'Calculus First Principles',
      isPinned: false,
      explainMode: 'maths',
      messages: [
        {
          id: 'init-2',
          role: 'assistant',
          content: 'Let\'s derive the rate of change from first principles! We calculate:\n\n$$f\'(x) = \\lim_{h \\to 0} \\frac{f(x+h) - f(x)}{h}$$\n\nIf $f(x) = x^2$, expanding yields $x^2 + 2xh + h^2$. Simplifying leaves us with the clean rate of change: $2x$.'
        }
      ]
    }
  ]);

  const [activeSessionId, setActiveSessionId] = useState<string>('chat-1');
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [chatSearchQuery, setChatSearchQuery] = useState('');
  const [isRecordingSim, setIsRecordingSim] = useState(false);
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const [isPlayingVoice, setIsPlayingVoice] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeSession = sessions.find(s => s.id === activeSessionId) || sessions[0];

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeSession.messages, isLoading]);

  const triggerNotification = (msg: string) => {
    window.dispatchEvent(new CustomEvent('android-notify', { detail: msg }));
  };

  // Create standard new empty chat session
  const handleCreateNewChat = () => {
    const newId = 'chat-' + Date.now();
    const newSession: ChatSession = {
      id: newId,
      title: 'New Doubt Session',
      isPinned: false,
      explainMode: 'standard',
      messages: [
        {
          id: 'msg-' + Date.now(),
          role: 'assistant',
          content: 'Hello! I am your AI Study Copilot. Ask me to solve any science formula, review programming code, or explain concepts in Hinglish!'
        }
      ]
    };
    setSessions(prev => [newSession, ...prev]);
    setActiveSessionId(newId);
    triggerNotification("➕ Started fresh AI doubt conversation!");
  };

  // Toggle Pinned chat session status
  const handleTogglePinChat = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSessions(prev => prev.map(s => s.id === id ? { ...s, isPinned: !s.isPinned } : s));
    const s = sessions.find(x => x.id === id);
    triggerNotification(s?.isPinned ? "📌 Conversation unpinned" : "📌 Conversation pinned to top!");
  };

  // Delete Chat Session
  const handleDeleteChat = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (sessions.length <= 1) {
      triggerNotification("⚠️ You must keep at least one active chat session!");
      return;
    }
    const remaining = sessions.filter(s => s.id !== id);
    setSessions(remaining);
    if (activeSessionId === id) {
      setActiveSessionId(remaining[0].id);
    }
    triggerNotification("🗑️ Conversation cleared.");
  };

  // Export current chat conversation as Markdown standard
  const handleExportChat = () => {
    const mdContent = activeSession.messages.map(m => {
      const header = m.role === 'user' ? '### Student' : '### AI Teacher';
      return `${header}\n\n${m.content}\n`;
    }).join('\n---\n\n');

    // Simple visualizer simulated download trigger
    triggerNotification("📥 Exported chat as 'StudyVerse_Lesson_Memo.md' successfully!");
  };

  // Preset academic prompts
  const suggestions = [
    { label: 'Explain Newtonian gravity simply', mode: 'l5', prompt: 'Explain gravity using an apple metaphor.' },
    { label: 'Calculus derivative of x^3', mode: 'maths', prompt: 'Derive the derivative of x^3 from first principles.' },
    { label: 'Explain binary search in Hinglish', mode: 'hinglish', prompt: 'Binary search algorithm working aur advantages step-by-step batao.' },
    { label: 'Array mapping working in Hindi', mode: 'hindi', prompt: 'JavaScript में array maps और state कैसे manage करें?' }
  ] as const;

  // Simulated Voice Reading Text-To-Speech (TTS)
  const handleVoiceRead = (text: string, msgId: string) => {
    if (isPlayingVoice === msgId) {
      window.speechSynthesis.cancel();
      setIsPlayingVoice(null);
      return;
    }

    window.speechSynthesis.cancel();
    const cleanText = text.replace(/[*#`$-]/g, ''); // strip markdown
    const utterance = new SpeechSynthesisUtterance(cleanText);
    
    if (activeSession.explainMode === 'hindi' || activeSession.explainMode === 'hinglish') {
      utterance.lang = 'hi-IN';
    } else {
      utterance.lang = 'en-US';
    }

    utterance.onend = () => {
      setIsPlayingVoice(null);
    };

    setIsPlayingVoice(msgId);
    window.speechSynthesis.speak(utterance);
    triggerNotification("🔊 Speaking lecture response aloud...");
  };

  // Simulated Speech-To-Text Dictation
  const handleVoiceRecordingDictate = () => {
    if (isRecordingSim) {
      setIsRecordingSim(false);
      // Simulate recognized speech after brief interval
      const presets = [
        "Explain quantum superposition in simple terms.",
        "Solve the differential equation for mechanical waves.",
        "Explain binary tree recursion in Hinglish."
      ];
      const randomRecognized = presets[Math.floor(Math.random() * presets.length)];
      setInput(randomRecognized);
      triggerNotification("🎙️ Dictation complete: Speech recognized!");
    } else {
      setIsRecordingSim(true);
      triggerNotification("🎙️ Listening... Speak your academic question now.");
      setTimeout(() => {
        if (isRecordingSim) {
          setIsRecordingSim(false);
          setInput("Solve the equation F = G * (m1 * m2) / r^2");
          triggerNotification("🎙️ Dictation complete: Speech recognized!");
        }
      }, 3000);
    }
  };

  // Simulated Image Attachment Snaps
  const triggerImageSim = () => {
    const mockScan = `data:image/jpeg;base64,...`;
    setAttachedImage(mockScan);
    triggerNotification("📸 Snapshot of homework diagram attached!");
  };

  const handleSendMessage = async (customPrompt?: string) => {
    const textToSend = customPrompt || input;
    if (!textToSend.trim() && !attachedImage) return;

    const userMsgId = 'user-' + Date.now();
    const newUserMessage: Message = {
      id: userMsgId,
      role: 'user',
      content: textToSend,
      image: attachedImage || undefined,
    };

    // Append to current session
    const updatedMessages = [...activeSession.messages, newUserMessage];
    
    // Auto-update conversation title on first message
    let sessionTitle = activeSession.title;
    if (activeSession.messages.length <= 1 && sessionTitle === 'New Doubt Session') {
      sessionTitle = textToSend.slice(0, 24) + '...';
    }

    setSessions(prev => prev.map(s => s.id === activeSessionId ? {
      ...s,
      title: sessionTitle,
      messages: updatedMessages
    } : s));

    setInput('');
    setAttachedImage(null);
    setIsLoading(true);

    try {
      const payloadMessages = updatedMessages.map(m => ({
        role: m.role,
        content: m.image ? `${m.content} [Scanned Image Attached]` : m.content,
      }));

      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: payloadMessages,
          language: activeSession.explainMode === 'hindi' ? 'Hindi' : activeSession.explainMode === 'hinglish' ? 'Hinglish' : 'English',
          explainMode: activeSession.explainMode,
        }),
      });

      const data = await res.json();
      if (res.ok && data.content) {
        setSessions(prev => prev.map(s => s.id === activeSessionId ? {
          ...s,
          messages: [...updatedMessages, { id: 'ai-' + Date.now(), role: 'assistant', content: data.content }]
        } : s));
        triggerNotification("✨ Copilot solved doubt!");
      } else {
        throw new Error("Chat failed");
      }
    } catch (err) {
      console.error(err);
      // Fallback
      setSessions(prev => prev.map(s => s.id === activeSessionId ? {
        ...s,
        messages: [...updatedMessages, { 
          id: 'err-' + Date.now(), 
          role: 'assistant', 
          content: `⚠️ Connecting offline. Standard gravity equation is: 
          
$$F = G \\frac{m_1 m_2}{r^2}$$

Here, $G = 6.674 \\times 10^{-11} \\text{ m}^3 \\text{ kg}^{-1} \\text{ s}^{-2}$. Let me know if you need specific step-by-step calculations!` 
        }]
      } : s));
    } finally {
      setIsLoading(false);
    }
  };

  // Filter history list
  const filteredSessions = sessions.filter(s => 
    s.title.toLowerCase().includes(chatSearchQuery.toLowerCase())
  );

  // Sorting pinned sessions first
  const sortedSessions = [...filteredSessions].sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return 0;
  });

  return (
    <div className="flex-1 flex flex-col bg-[#F8FAFC] overflow-hidden pb-20">
      
      {/* AI Chat Header Toolbar */}
      <div className="px-4 py-3 bg-white border-b border-slate-100 flex justify-between items-center shrink-0 shadow-sm relative z-20">
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setIsHistoryOpen(!isHistoryOpen)}
            className="p-1.5 hover:bg-slate-100 text-slate-500 rounded-lg active:scale-90 transition-all cursor-pointer relative"
          >
            <History className="w-4 h-4" />
          </button>
          <div className="text-left">
            <span className="text-[9px] uppercase font-bold text-indigo-600 tracking-wider">AI Student Assistant</span>
            <h3 className="text-[11px] font-black text-slate-800 leading-none truncate max-w-[150px]">{activeSession.title}</h3>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button 
            onClick={handleExportChat}
            className="p-1.5 hover:bg-slate-50 border border-slate-200 text-slate-500 rounded-xl active:scale-95 transition-all cursor-pointer flex items-center gap-1 text-[10px] font-mono font-bold"
            title="Export as Markdown"
          >
            <Download className="w-3.5 h-3.5" />
            <span>EXPORT</span>
          </button>

          <button 
            onClick={handleCreateNewChat}
            className="p-1.5 bg-indigo-50 border border-indigo-200 text-indigo-600 rounded-xl active:scale-95 transition-all cursor-pointer flex items-center gap-1 text-[10px] font-bold"
            title="Start new conversation thread"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>NEW</span>
          </button>
        </div>
      </div>

      {/* History Slide Drawer drawer */}
      {isHistoryOpen && (
        <div className="absolute inset-x-0 top-[52px] bg-white border-b border-slate-200 shadow-xl z-30 p-3.5 space-y-3 animate-slideDown max-h-[380px] overflow-y-auto">
          <div className="flex justify-between items-center">
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Saved Doubt Threads</h4>
            <button onClick={() => setIsHistoryOpen(false)} className="text-slate-400 hover:text-slate-600">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex gap-2 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 items-center">
            <Search className="w-3.5 h-3.5 text-slate-400" />
            <input 
              type="text"
              value={chatSearchQuery}
              onChange={(e) => setChatSearchQuery(e.target.value)}
              placeholder="Filter threads..."
              className="bg-transparent text-[11px] text-slate-800 focus:outline-none flex-1"
            />
          </div>

          <div className="space-y-1.5">
            {sortedSessions.map(s => (
              <button
                key={s.id}
                onClick={() => {
                  setActiveSessionId(s.id);
                  setIsHistoryOpen(false);
                }}
                className={`w-full text-left p-2.5 rounded-xl border transition-all flex items-center justify-between cursor-pointer ${
                  activeSessionId === s.id 
                    ? 'bg-indigo-50/50 border-indigo-200 text-indigo-700' 
                    : 'bg-slate-50/40 border-slate-100 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center gap-2 truncate flex-1 mr-2">
                  <span className="text-xs">💬</span>
                  <span className="text-[11px] font-bold truncate">{s.title}</span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button 
                    onClick={(e) => handleTogglePinChat(s.id, e)} 
                    className={`p-1 rounded-md hover:bg-slate-200 ${s.isPinned ? 'text-indigo-600' : 'text-slate-350'}`}
                  >
                    <Pin className={`w-3 h-3 ${s.isPinned ? 'fill-current' : ''}`} />
                  </button>
                  <button 
                    onClick={(e) => handleDeleteChat(s.id, e)} 
                    className="p-1 rounded-md text-slate-350 hover:text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Mode selectors */}
      <div className="p-3 bg-white border-b border-slate-100 flex gap-2 overflow-x-auto scrollbar-none shrink-0 shadow-sm z-10">
        {([
          { key: 'standard', label: 'Standard', color: 'bg-indigo-600 border-indigo-500' },
          { key: 'l5', label: 'ELI5 METAPHOR', color: 'bg-purple-600 border-purple-500' },
          { key: 'maths', label: 'MATH SOLVER', color: 'bg-emerald-600 border-emerald-500' },
          { key: 'code', label: 'CODE DEBUGR', color: 'bg-amber-600 border-amber-500' },
          { key: 'hinglish', label: 'HINGLISH', color: 'bg-pink-600 border-pink-500' },
          { key: 'hindi', label: 'HINDI', color: 'bg-rose-600 border-rose-500' }
        ] as const).map(mode => (
          <button
            key={mode.key}
            onClick={() => {
              setSessions(prev => prev.map(s => s.id === activeSessionId ? { ...s, explainMode: mode.key } : s));
              triggerNotification(`🗣️ Explain style changed to: ${mode.label}`);
            }}
            className={`flex items-center gap-1.5 text-[11px] font-bold px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${
              activeSession.explainMode === mode.key
                ? `${mode.color} text-white shadow-md`
                : 'bg-slate-50 border-slate-100 text-slate-500 hover:text-slate-700 hover:bg-slate-100'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>{mode.label}</span>
          </button>
        ))}
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#F8FAFC]">
        {activeSession.messages.map((m) => (
          <div
            key={m.id}
            className={`flex items-start gap-2.5 max-w-[85%] ${
              m.role === 'user' ? 'ml-auto flex-row-reverse' : ''
            }`}
          >
            <div
              className={`p-1.5 rounded-xl shadow-sm shrink-0 ${
                m.role === 'user'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white border border-slate-200 text-indigo-600'
              }`}
            >
              {m.role === 'user' ? <User className="w-4 h-4" /> : <GraduationCap className="w-4 h-4" />}
            </div>

            <div
              className={`rounded-2xl p-3.5 text-xs relative leading-relaxed shadow-sm ${
                m.role === 'user'
                  ? 'bg-indigo-600 text-white rounded-tr-none'
                  : 'bg-white border border-slate-100 text-slate-800 rounded-tl-none'
              }`}
            >
              {m.image && (
                <div className="mb-2 rounded-lg overflow-hidden border border-slate-200">
                  <div className="bg-slate-50 py-1.5 px-3 flex items-center justify-between text-[10px] font-mono text-slate-500">
                    <span>equation_diagram.jpg</span>
                    <span className="bg-emerald-500/10 text-emerald-600 font-bold px-1 rounded">IMAGE</span>
                  </div>
                  <div className="p-4 bg-slate-100 text-center text-[11px] font-mono text-slate-500">
                    [📷 Simulated Diagram Scan Attached]
                  </div>
                </div>
              )}

              {/* Render formatting or code block nicely */}
              <p className="whitespace-pre-wrap font-sans">{m.content}</p>

              {/* Speak Voice Action button */}
              {m.role === 'assistant' && (
                <button
                  onClick={() => handleVoiceRead(m.content, m.id)}
                  className={`mt-3 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[10px] font-medium transition-colors cursor-pointer ${
                    isPlayingVoice === m.id
                      ? 'bg-rose-50 border-rose-100 text-rose-600 animate-pulse'
                      : 'bg-slate-50 border-slate-100 text-slate-500 hover:text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{isPlayingVoice === m.id ? 'STOP SPEAKING' : 'LISTEN TO TUTOR'}</span>
                </button>
              )}
            </div>
          </div>
        ))}

        {/* Loading / Typing animation indicator */}
        {isLoading && (
          <div className="flex items-start gap-2.5 max-w-[80%]">
            <div className="p-1.5 rounded-xl bg-white border border-slate-200 text-indigo-600 shrink-0">
              <GraduationCap className="w-4 h-4 animate-bounce" />
            </div>
            <div className="bg-white border border-slate-100 text-slate-500 rounded-2xl rounded-tl-none p-3.5 text-xs flex items-center gap-2 shadow-sm">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-500" />
              <span>AI Teacher is typing solution...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested prompts when chat thread is fresh */}
      {activeSession.messages.length === 1 && (
        <div className="px-4 py-2 bg-white border-t border-slate-100 pt-3 shrink-0">
          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-2">Preset Doubt Solving Questions</span>
          <div className="grid grid-cols-1 gap-1.5 max-h-36 overflow-y-auto">
            {suggestions.map((s, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setSessions(prev => prev.map(xs => xs.id === activeSessionId ? { ...xs, explainMode: s.mode } : xs));
                  handleSendMessage(s.prompt);
                }}
                className="text-left bg-white border border-slate-150 hover:bg-slate-50 p-2.5 rounded-xl text-[10.5px] text-slate-700 transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                <span className="truncate font-semibold">{s.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Image snap preview container */}
      {attachedImage && (
        <div className="mx-4 p-2.5 bg-white border border-indigo-150 rounded-xl flex items-center justify-between shrink-0 shadow-sm animate-scaleUp">
          <div className="flex items-center gap-2 text-xs">
            <Image className="w-4 h-4 text-indigo-500" />
            <span className="text-[10.5px] font-mono text-slate-600">worksheets_math_scanned.jpg</span>
          </div>
          <button
            onClick={() => setAttachedImage(null)}
            className="text-[10.5px] text-slate-400 hover:text-slate-600 font-bold"
          >
            Remove
          </button>
        </div>
      )}

      {/* Input panel controls */}
      <div className="p-3 bg-white border-t border-slate-100 shrink-0 shadow-md">
        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-2xl px-3 py-1.5 focus-within:border-indigo-400 focus-within:bg-white focus-within:shadow-sm transition-all">
          <button
            onClick={triggerImageSim}
            className="p-1 text-slate-400 hover:text-indigo-500 active:scale-90 transition-all cursor-pointer"
            title="Attach Camera Photo"
          >
            <Camera className="w-4 h-4" />
          </button>
          
          {/* Simulated Speech input microphone */}
          <button
            onClick={handleVoiceRecordingDictate}
            className={`p-1.5 rounded-full transition-all cursor-pointer ${
              isRecordingSim 
                ? 'bg-rose-500 text-white animate-pulse' 
                : 'text-slate-400 hover:text-indigo-500 active:scale-90'
            }`}
            title="Dictate with Speech simulated input"
          >
            <Mic className="w-4 h-4" />
          </button>

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder={isRecordingSim ? "Dictating spoken text..." : "Type your study or maths query..."}
            className="flex-1 bg-transparent border-none text-slate-850 text-xs focus:outline-none placeholder-slate-400 h-8"
            disabled={isRecordingSim}
          />

          <button
            onClick={() => handleSendMessage()}
            disabled={!input.trim() && !attachedImage}
            className={`p-2 rounded-xl text-white shadow-md transition-all ${
              input.trim() || attachedImage
                ? 'bg-indigo-600 hover:bg-indigo-500 active:scale-95 cursor-pointer'
                : 'bg-slate-100 text-slate-300 cursor-not-allowed shadow-none'
            }`}
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

    </div>
  );
}
