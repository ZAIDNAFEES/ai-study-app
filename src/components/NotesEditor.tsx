/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Plus, Folder, Tag, Pin, Star, Trash2, Edit3, CheckSquare, Layers, Mic, Eye, Save, Palette, RefreshCw, Sparkles, AlertCircle, Wifi, Play, Square } from 'lucide-react';
import { Note, NoteType } from '../types';

export default function NotesEditor() {
  const [notes, setNotes] = useState<Note[]>([
    {
      id: 'note-1',
      title: 'Newtonian Physics & Derivatives',
      content: '### Newtonian Mechanics Review\n\nNewton\'s Second Law establishes Force as the rate of change of momentum:\n\n| Concept | Formulation | Units |\n| :--- | :--- | :--- |\n| Force | $F = ma$ | Newtons (N) |\n| Momentum | $p = mv$ | kg·m/s |\n\n```typescript\n// Newton equation solver\nfunction getForce(mass: number, acceleration: number): number {\n  return mass * acceleration;\n}\n```\n\n- [x] Review formulas for test\n- [ ] Solve chapter 2 problems',
      type: 'text',
      folder: 'Physics',
      tags: ['Mechanics', 'Exams'],
      isPinned: true,
      isFavorite: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 'note-2',
      title: 'Lecture Note: Active Recall Intervals',
      content: 'Remember to practice spaced repetition review cycles at intervals: Day 1, Day 3, Day 7, Day 14. This halts the cognitive forgetting curve and guarantees maximum retention.',
      type: 'text',
      folder: 'Pedagogy',
      tags: ['Revision', 'StudyTips'],
      isPinned: false,
      isFavorite: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ]);

  const [activeNote, setActiveNote] = useState<Note | null>(notes[0]);
  const [isEditing, setIsEditing] = useState(false);
  const [searchTag, setSearchTag] = useState('');
  const [selectedFolder, setSelectedFolder] = useState<string>('All');
  const [isOffline, setIsOffline] = useState(false);
  const [isBackingUp, setIsBackingUp] = useState(false);

  // New Note Creation Options
  const [showTypeSelector, setShowTypeSelector] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newFolder, setNewFolder] = useState('General');
  const [newTagsString, setNewTagsString] = useState('');

  // Sketchpad States
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [brushColor, setBrushColor] = useState('#6366f1'); // Indigo default
  const [brushSize, setBrushSize] = useState(4);

  // Voice Note Recorder States
  const [isRecording, setIsRecording] = useState(false);
  const [recordDuration, setRecordDuration] = useState(0);
  const [voiceWave, setVoiceWave] = useState<number[]>([]);
  const recordTimerRef = useRef<any>(null);

  const triggerNotification = (msg: string) => {
    window.dispatchEvent(new CustomEvent('android-notify', { detail: msg }));
  };

  // Synchronize canvas loading when sketchpad notes become active
  useEffect(() => {
    if (activeNote?.type === 'canvas' && canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#ffffff'; // Match sketchpad bg
        ctx.fillRect(0, 0, 340, 240);
        
        // Re-draw saved path if applicable
        if (activeNote.content && activeNote.content.startsWith('data:image')) {
          const img = new Image();
          img.onload = () => {
            ctx.drawImage(img, 0, 0);
          };
          img.src = activeNote.content;
        }
      }
    }
  }, [activeNote]);

  // Handle cloud backup animation
  const handleCloudBackup = () => {
    setIsBackingUp(true);
    triggerNotification("☁️ Synchronizing notebooks to cloud backup server...");
    setTimeout(() => {
      setIsBackingUp(false);
      triggerNotification("✅ StudyVerse notebooks safely backed up!");
    }, 2500);
  };

  // Sketchpad Canvas Painting Loops
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const ctx = canvasRef.current.getContext('2d');
    if (ctx) {
      ctx.beginPath();
      ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
      ctx.lineWidth = brushSize;
      ctx.lineCap = 'round';
      ctx.strokeStyle = brushColor;
      setIsDrawing(true);
    }
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const ctx = canvasRef.current.getContext('2d');
    if (ctx) {
      ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
      ctx.stroke();
    }
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    // Auto-save canvas note content
    if (canvasRef.current && activeNote && activeNote.type === 'canvas') {
      const dataUrl = canvasRef.current.toDataURL();
      setNotes(prev => prev.map(n => n.id === activeNote.id ? { ...n, content: dataUrl, updatedAt: new Date().toISOString() } : n));
    }
  };

  const clearCanvas = () => {
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, 340, 240);
        // Save cleared state
        if (activeNote) {
          setNotes(prev => prev.map(n => n.id === activeNote.id ? { ...n, content: '', updatedAt: new Date().toISOString() } : n));
        }
        triggerNotification("🧹 Canvas wiped clean!");
      }
    }
  };

  // Voice Note Recording Loops
  const startRecordingVoice = () => {
    setIsRecording(true);
    setRecordDuration(0);
    setVoiceWave(Array.from({ length: 24 }, () => Math.random() * 30 + 5));
    triggerNotification("🎙️ Recording voice note lecture memo...");
    
    recordTimerRef.current = setInterval(() => {
      setRecordDuration(prev => prev + 1);
      setVoiceWave(Array.from({ length: 24 }, () => Math.random() * 30 + 5));
    }, 1000);
  };

  const stopRecordingVoice = () => {
    setIsRecording(false);
    clearInterval(recordTimerRef.current);
    triggerNotification("💾 Voice lecture memo successfully saved!");
    if (activeNote && activeNote.type === 'voice') {
      const updatedNotes = notes.map(n => {
        if (n.id === activeNote.id) {
          return {
            ...n,
            content: `🎤 Saved Audio Recording Memo (${recordDuration}s)`,
            duration: recordDuration,
            updatedAt: new Date().toISOString()
          };
        }
        return n;
      });
      setNotes(updatedNotes);
      setActiveNote(updatedNotes.find(n => n.id === activeNote.id) || null);
    }
  };

  // Create Note
  const handleCreateNote = (type: NoteType) => {
    if (!newTitle.trim()) {
      triggerNotification("⚠️ Please enter a notebook title!");
      return;
    }

    const tags = newTagsString.split(',').map(t => t.trim()).filter(Boolean);
    const newNote: Note = {
      id: 'note-' + Date.now(),
      title: newTitle,
      content: type === 'canvas' ? '' : type === 'voice' ? '🎤 Ready to record audio' : 'Start typing notes...',
      type: type,
      folder: newFolder,
      tags: tags.length ? tags : ['General'],
      isPinned: false,
      isFavorite: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setNotes(prev => [newNote, ...prev]);
    setActiveNote(newNote);
    setNewTitle('');
    setNewTagsString('');
    setShowTypeSelector(false);
    triggerNotification(`📝 Notebook created: ${newNote.title}`);
  };

  // Filter notes
  const folders = ['All', ...Array.from(new Set(notes.map(n => n.folder)))];
  const filteredNotes = notes.filter(n => {
    const matchesFolder = selectedFolder === 'All' || n.folder === selectedFolder;
    const matchesTag = !searchTag || n.tags.some(t => t.toLowerCase().includes(searchTag.toLowerCase()));
    return matchesFolder && matchesTag;
  });

  return (
    <div className="flex-1 flex flex-col bg-[#F8FAFC] overflow-hidden pb-20">
      
      {/* Notebook Toolbar Sync and Offline Mode */}
      <div className="p-3 bg-white border-b border-slate-100 flex justify-between items-center shrink-0 shadow-sm">
        <div className="flex items-center gap-2">
          <Folder className="w-4 h-4 text-indigo-600" />
          <span className="text-xs font-bold text-slate-800">Study Notebooks</span>
        </div>

        <div className="flex items-center gap-2">
          {/* Offline Mode Switcher */}
          <button
            onClick={() => {
              setIsOffline(!isOffline);
              triggerNotification(isOffline ? "📶 Cloud Sync Active: Offline cache synced!" : "✈️ Local Mode: Changes saved offline instantly");
            }}
            className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
              isOffline
                ? 'bg-amber-50 border-amber-200 text-amber-600'
                : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-slate-600 hover:bg-slate-100'
            }`}
            title="Toggle Offline Local Mode"
          >
            <Wifi className="w-4 h-4" />
          </button>

          {/* Backup Cloud Button */}
          <button
            onClick={handleCloudBackup}
            disabled={isBackingUp}
            className="flex items-center gap-1 bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-[10px] font-bold text-white px-2.5 py-1.5 rounded-lg transition-all shadow-md shadow-indigo-100 cursor-pointer"
          >
            {isBackingUp ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>SYNC CLOUD</span>
          </button>
        </div>
      </div>

      {/* Folders Scroll List */}
      <div className="px-3 py-2 bg-slate-50 border-b border-slate-100 flex gap-1.5 overflow-x-auto scrollbar-none shrink-0">
        {folders.map(f => (
          <button
            key={f}
            onClick={() => setSelectedFolder(f)}
            className={`text-[10px] font-bold px-3 py-1 rounded-full transition-all cursor-pointer ${
              selectedFolder === f
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-500 hover:text-slate-700 hover:bg-slate-100'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Main Split Layout */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Left Side Notes Navigation Drawer */}
        <div className="w-[145px] border-r border-slate-100 bg-white overflow-y-auto flex flex-col shrink-0">
          
          {/* New Note Button Trigger */}
          <button
            onClick={() => setShowTypeSelector(!showTypeSelector)}
            className="m-2.5 flex items-center justify-center gap-1 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-600 font-bold text-[10px] py-1.5 rounded-xl transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>NEW NOTE</span>
          </button>

          {/* Tag search bar filter */}
          <div className="px-2.5 pb-2 border-b border-slate-100">
            <input
              type="text"
              placeholder="Search by tag..."
              value={searchTag}
              onChange={(e) => setSearchTag(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-[10px] rounded-lg px-2 py-1 text-slate-800 focus:outline-none focus:bg-white focus:border-indigo-500 transition-all"
            />
          </div>

          {/* Note List Iteration */}
          <div className="flex-1 space-y-1 p-1.5">
            {filteredNotes.map(n => (
              <button
                key={n.id}
                onClick={() => {
                  setActiveNote(n);
                  setIsEditing(false);
                }}
                className={`w-full text-left p-2 rounded-xl transition-all flex flex-col gap-1 cursor-pointer ${
                  activeNote?.id === n.id
                    ? 'bg-slate-50 border-l-2 border-indigo-500 shadow-sm'
                    : 'hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-1 w-full">
                  <span className="text-[10px] font-bold text-slate-800 truncate flex-1">{n.title}</span>
                  {n.isPinned && <Pin className="w-3 h-3 text-indigo-500 shrink-0 fill-indigo-500" />}
                </div>
                <div className="flex items-center gap-1.5 text-[8px] text-slate-400">
                  <span className="bg-slate-100 px-1 py-0.5 rounded border border-slate-200 text-indigo-600 font-mono">
                    {n.type.toUpperCase()}
                  </span>
                  <span className="truncate">{n.folder}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right Side Note Content Viewer / Editor */}
        <div className="flex-1 bg-[#F8FAFC] overflow-y-auto p-3.5 flex flex-col relative">
          
          {/* Create Note Form overlay */}
          {showTypeSelector ? (
            <div className="space-y-3 bg-white border border-slate-200 p-4 rounded-2xl shadow-xl">
              <h3 className="text-xs font-bold text-slate-800">Create New Student Note</h3>
              <div className="space-y-2">
                <input
                  type="text"
                  placeholder="Note Title (e.g. Bio Lecture)"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
                />
                <input
                  type="text"
                  placeholder="Folder (e.g. Biology, Physics)"
                  value={newFolder}
                  onChange={(e) => setNewFolder(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
                />
                <input
                  type="text"
                  placeholder="Tags (comma separated: Organic, Test)"
                  value={newTagsString}
                  onChange={(e) => setNewTagsString(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => handleCreateNote('text')}
                  className="flex flex-col items-center gap-1 bg-slate-50 border border-indigo-100 hover:border-indigo-400 p-2.5 rounded-xl text-[10px] font-bold text-indigo-600 cursor-pointer transition-all"
                >
                  <Edit3 className="w-4 h-4" />
                  <span>TEXT PAGE</span>
                </button>
                <button
                  onClick={() => handleCreateNote('canvas')}
                  className="flex flex-col items-center gap-1 bg-slate-50 border border-purple-100 hover:border-purple-400 p-2.5 rounded-xl text-[10px] font-bold text-purple-600 cursor-pointer transition-all"
                >
                  <Palette className="w-4 h-4" />
                  <span>DRAWING</span>
                </button>
                <button
                  onClick={() => handleCreateNote('voice')}
                  className="flex flex-col items-center gap-1 bg-slate-50 border border-rose-100 hover:border-rose-400 p-2.5 rounded-xl text-[10px] font-bold text-rose-600 cursor-pointer transition-all"
                >
                  <Mic className="w-4 h-4" />
                  <span>VOICE MEMO</span>
                </button>
              </div>

              <button
                onClick={() => setShowTypeSelector(false)}
                className="w-full bg-slate-100 hover:bg-slate-200 text-xs py-2 rounded-xl text-slate-500 font-bold transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : activeNote ? (
            
            /* VIEW/EDIT ACTIVE NOTE PAGE */
            <div className="flex-1 flex flex-col h-full space-y-4">
              
              {/* Header and note metadata */}
              <div className="flex justify-between items-start border-b border-slate-100 pb-3">
                <div>
                  <h2 className="text-sm font-extrabold text-slate-800 leading-tight">{activeNote.title}</h2>
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    <span className="text-[8px] font-bold bg-indigo-50 border border-indigo-100 text-indigo-600 px-2 py-0.5 rounded-full">
                      📂 {activeNote.folder}
                    </span>
                    {activeNote.tags.map(t => (
                      <span key={t} className="text-[8px] font-semibold bg-white text-slate-500 px-2 py-0.5 rounded-full border border-slate-200">
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Pin and Favorite controls */}
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      setNotes(prev => prev.map(n => n.id === activeNote.id ? { ...n, isPinned: !n.isPinned } : n));
                      setActiveNote({ ...activeNote, isPinned: !activeNote.isPinned });
                      triggerNotification(activeNote.isPinned ? "📌 Note unpinned!" : "📌 Note pinned to top!");
                    }}
                    className={`p-1.5 rounded-xl border transition-all cursor-pointer ${
                      activeNote.isPinned
                        ? 'bg-indigo-50 border-indigo-200 text-indigo-600'
                        : 'bg-white border-slate-200 text-slate-400 hover:text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Pin className="w-3.5 h-3.5 fill-current" />
                  </button>

                  <button
                    onClick={() => {
                      setNotes(prev => prev.map(n => n.id === activeNote.id ? { ...n, isFavorite: !n.isFavorite } : n));
                      setActiveNote({ ...activeNote, isFavorite: !activeNote.isFavorite });
                      triggerNotification(activeNote.isFavorite ? "⭐ Removed from favorites!" : "⭐ Added to favorites!");
                    }}
                    className={`p-1.5 rounded-xl border transition-all cursor-pointer ${
                      activeNote.isFavorite
                        ? 'bg-amber-50 border-amber-200 text-amber-600'
                        : 'bg-white border-slate-200 text-slate-400 hover:text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Star className="w-3.5 h-3.5 fill-current" />
                  </button>

                  <button
                    onClick={() => {
                      setNotes(prev => prev.filter(n => n.id !== activeNote.id));
                      triggerNotification("🗑️ Notebook moved to recycle bin!");
                      setActiveNote(notes[0] || null);
                    }}
                    className="p-1.5 rounded-xl border bg-white border-slate-200 text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition-all cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Note Content Layout - Depending on type */}
              <div className="flex-1 flex flex-col justify-between h-full">
                
                {/* 1. DRAWING CANVAS sketchpad note */}
                {activeNote.type === 'canvas' && (
                  <div className="space-y-3 flex flex-col items-center">
                    
                    {/* Sketchpad Control bar */}
                    <div className="w-full bg-white border border-slate-200 rounded-xl p-2.5 flex justify-between items-center shrink-0 shadow-sm">
                      <div className="flex gap-1">
                        {['#6366f1', '#10b981', '#ef4444', '#f59e0b', '#f43f5e'].map(color => (
                          <button
                            key={color}
                            onClick={() => setBrushColor(color)}
                            className="w-5 h-5 rounded-full border border-slate-100 transition-transform active:scale-90 cursor-pointer"
                            style={{ backgroundColor: color, border: brushColor === color ? '2px solid #000' : 'none' }}
                          />
                        ))}
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          type="range"
                          min="1"
                          max="10"
                          value={brushSize}
                          onChange={(e) => setBrushSize(parseInt(e.target.value))}
                          className="w-16 accent-indigo-500 cursor-pointer"
                        />
                        <button
                          onClick={clearCanvas}
                          className="text-[10px] bg-slate-50 border border-slate-200 px-2 py-1 rounded-lg text-slate-500 font-bold hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                        >
                          CLEAR
                        </button>
                      </div>
                    </div>

                    {/* Paint HTML Canvas */}
                    <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-sm">
                      <canvas
                        ref={canvasRef}
                        width={340}
                        height={240}
                        onMouseDown={startDrawing}
                        onMouseMove={draw}
                        onMouseUp={stopDrawing}
                        onMouseLeave={stopDrawing}
                        className="cursor-crosshair active:scale-[1.01] transition-transform bg-white"
                      />
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono">🎨 Drag your finger/mouse above to sketch formulas.</span>
                  </div>
                )}

                {/* 2. VOICE MEMO recorder note */}
                {activeNote.type === 'voice' && (
                  <div className="flex-1 flex flex-col justify-center items-center py-6 space-y-6">
                    
                    {/* Visualizer audio wave simulation */}
                    <div className="flex justify-center items-end gap-1 h-20 w-full px-6">
                      {voiceWave.map((h, i) => (
                        <div
                          key={i}
                          className={`w-1 rounded-full transition-all duration-150 ${
                            isRecording ? 'bg-rose-500' : 'bg-slate-300'
                          }`}
                          style={{ height: `${h}px` }}
                        />
                      ))}
                    </div>

                    <div className="text-center">
                      <div className="text-xl font-mono font-black text-slate-800">
                        {Math.floor(recordDuration / 60)}:{(recordDuration % 60) < 10 ? '0' : ''}{recordDuration % 60}
                      </div>
                      <p className="text-[10px] text-slate-400 uppercase mt-1 tracking-wider font-bold">
                        {isRecording ? 'RECORDING ACTIVE...' : 'MEMO READY'}
                      </p>
                    </div>

                    {/* Recording Control Button */}
                    <button
                      onClick={isRecording ? stopRecordingVoice : startRecordingVoice}
                      className={`p-5 rounded-full shadow-lg transition-transform hover:scale-105 active:scale-95 cursor-pointer ${
                        isRecording
                          ? 'bg-rose-600 text-white animate-pulse'
                          : 'bg-indigo-600 text-white shadow-md shadow-indigo-150'
                      }`}
                    >
                      {isRecording ? <Square className="w-6 h-6" /> : <Play className="w-6 h-6 fill-current" />}
                    </button>

                    <div className="text-xs text-slate-600 bg-white border border-slate-200 rounded-xl p-3 text-center w-full max-w-xs font-medium shadow-sm">
                      {activeNote.content}
                    </div>
                  </div>
                )}

                {/* 3. RICH TEXT page notebooks */}
                {activeNote.type === 'text' && (
                  <div className="flex-1 flex flex-col h-full space-y-3">
                    {isEditing ? (
                      <textarea
                        value={activeNote.content}
                        onChange={(e) => {
                          const updated = notes.map(n => n.id === activeNote.id ? { ...n, content: e.target.value, updatedAt: new Date().toISOString() } : n);
                          setNotes(updated);
                          setActiveNote({ ...activeNote, content: e.target.value });
                        }}
                        className="flex-1 w-full bg-white border border-slate-200 rounded-2xl p-3 text-xs text-slate-850 focus:outline-none focus:border-indigo-500 font-mono resize-none min-h-[220px] shadow-inner"
                        placeholder="Write standard student summaries. Supports Markdown columns and table formatting."
                      />
                    ) : (
                      <div className="flex-1 bg-white border border-slate-200 rounded-2xl p-3.5 text-xs text-slate-700 overflow-y-auto whitespace-pre-wrap font-sans leading-relaxed min-h-[220px] shadow-sm">
                        {activeNote.content}
                      </div>
                    )}

                    <button
                      onClick={() => {
                        setIsEditing(!isEditing);
                        if (isEditing) {
                          triggerNotification("📝 Note draft auto-saved!");
                        }
                      }}
                      className="w-full flex items-center justify-center gap-1.5 bg-indigo-50 border border-indigo-100 hover:bg-indigo-100 text-indigo-600 font-bold text-xs py-2 rounded-xl transition-all cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4" />
                      <span>{isEditing ? 'FINISH EDITING & SAVE' : 'EDIT NOTE CONTENT'}</span>
                    </button>
                  </div>
                )}

                <div className="border-t border-slate-100 pt-2 flex justify-between items-center text-[8px] text-slate-400 font-mono">
                  <span>Created: {new Date(activeNote.createdAt).toLocaleDateString()}</span>
                  <span>Updated: {new Date(activeNote.updatedAt).toLocaleTimeString()}</span>
                </div>

              </div>

            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-center items-center text-center space-y-3">
              <AlertCircle className="w-10 h-10 text-slate-400 animate-pulse" />
              <div className="text-slate-400 font-bold text-xs">No active notebooks</div>
              <p className="text-[10px] text-slate-500 max-w-[180px]">Create a text page, canvas drawing, or voice memo lectures above!</p>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
