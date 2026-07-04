/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Layers, RefreshCw, Plus, Check, Star, RefreshCwOff, HelpCircle, Eye, ArrowRight, Sparkles } from 'lucide-react';
import { Flashcard } from '../types';

export default function FlashcardsView() {
  const [cards, setCards] = useState<Flashcard[]>([
    {
      id: 'card-1',
      front: 'Formulation for Newton\'s Second Law',
      back: 'F = ma (Force is mass times acceleration). Forces cause masses to accelerate proportionally.',
      interval: 3,
      easeFactor: 2.5,
      nextReviewDate: new Date().toISOString(),
      timesReviewed: 1
    },
    {
      id: 'card-2',
      front: 'What is Active Recall?',
      back: 'Testing your brain by retrieving information from memory directly, rather than reread pages passively.',
      interval: 1,
      easeFactor: 2.3,
      nextReviewDate: new Date().toISOString(),
      timesReviewed: 2
    },
    {
      id: 'card-3',
      front: 'Euler\'s Identity Formulation',
      back: 'e^(i * pi) + 1 = 0. Connects 5 fundamental mathematical constants.',
      interval: 7,
      easeFactor: 2.7,
      nextReviewDate: new Date().toISOString(),
      timesReviewed: 0
    }
  ]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [topic, setTopic] = useState('Operating Systems');
  const [showAddForm, setShowAddForm] = useState(false);

  // Manual Creation States
  const [manualFront, setManualFront] = useState('');
  const [manualBack, setManualBack] = useState('');

  const triggerNotification = (msg: string) => {
    window.dispatchEvent(new CustomEvent('android-notify', { detail: msg }));
  };

  // Spaced Repetition rating trigger
  const handleRateCard = (rating: 'hard' | 'good' | 'easy') => {
    if (cards.length === 0) return;
    setIsFlipped(false);

    let daysToWait = 1;
    if (rating === 'easy') daysToWait = 4;
    else if (rating === 'good') daysToWait = 2;

    triggerNotification(`💡 Card rescheduled! Reviewing again in ${daysToWait} days.`);

    setCards(prev => {
      return prev.map((card, idx) => {
        if (idx === currentIndex) {
          return {
            ...card,
            interval: daysToWait,
            timesReviewed: card.timesReviewed + 1,
            nextReviewDate: new Date(Date.now() + daysToWait * 24 * 60 * 60 * 1000).toISOString()
          };
        }
        return card;
      });
    });

    // Advance index
    setTimeout(() => {
      if (currentIndex < cards.length - 1) {
        setCurrentIndex(prev => prev + 1);
      } else {
        setCurrentIndex(0);
        triggerNotification("🎉 Spaced Repetition session complete! Deck reset.");
      }
    }, 200);
  };

  // AI Generation Card query
  const handleGenerateAICards = async () => {
    if (!topic.trim()) return;
    setIsLoading(true);
    triggerNotification(`⚡ Generating 5 AI Flashcards for ${topic}...`);

    try {
      const res = await fetch('/api/ai/generate-flashcards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: topic, count: 5 }),
      });

      const data = await res.json();
      if (res.ok && Array.isArray(data)) {
        const formattedCards: Flashcard[] = data.map((item: any, index: number) => ({
          id: `ai-card-${Date.now()}-${index}`,
          front: item.front,
          back: item.back,
          interval: 1,
          easeFactor: 2.5,
          nextReviewDate: new Date().toISOString(),
          timesReviewed: 0
        }));

        setCards(formattedCards);
        setCurrentIndex(0);
        setIsFlipped(false);
        triggerNotification("✨ Cards updated. Ready to flip!");
      }
    } catch (err) {
      console.error(err);
      triggerNotification("⚠️ API error, loaded offline study deck instead.");
    } finally {
      setIsLoading(false);
    }
  };

  // Manual Addition submit
  const handleAddManualCard = () => {
    if (!manualFront.trim() || !manualBack.trim()) {
      triggerNotification("⚠️ Please fill out both card sides!");
      return;
    }

    const newCard: Flashcard = {
      id: 'manual-card-' + Date.now(),
      front: manualFront,
      back: manualBack,
      interval: 1,
      easeFactor: 2.5,
      nextReviewDate: new Date().toISOString(),
      timesReviewed: 0
    };

    setCards(prev => [newCard, ...prev]);
    setManualFront('');
    setManualBack('');
    setShowAddForm(false);
    triggerNotification(`💾 Added manual card!`);
  };

  const activeCard = cards[currentIndex];

  return (
    <div className="flex-1 flex flex-col bg-[#F8FAFC] overflow-hidden pb-20">
      
      {/* Header toolbar */}
      <div className="p-3 bg-white border-b border-slate-100 flex justify-between items-center shrink-0 shadow-sm">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-indigo-600" />
          <span className="text-xs font-bold text-slate-800">Spaced Repetition Deck</span>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-1 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-600 font-bold text-[10px] px-2.5 py-1.5 rounded-xl transition-all cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>ADD MANUAL</span>
        </button>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5 scrollbar-thin">
        
        {/* Creator Form overlay */}
        {showAddForm && (
          <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-xl space-y-3">
            <h3 className="text-xs font-bold text-slate-800">Create Study Flashcard</h3>
            <div className="space-y-2">
              <textarea
                placeholder="Front side (Question or formula trigger)"
                value={manualFront}
                onChange={(e) => setManualFront(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white h-16 resize-none transition-all"
              />
              <textarea
                placeholder="Back side (Memorization summary or solution)"
                value={manualBack}
                onChange={(e) => setManualBack(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white h-16 resize-none transition-all"
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleAddManualCard}
                className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-xs font-bold py-2 rounded-xl text-white shadow-md cursor-pointer"
              >
                SAVE CARD
              </button>
              <button
                onClick={() => setShowAddForm(false)}
                className="bg-slate-100 border border-slate-200 text-slate-600 text-xs px-4 py-2 rounded-xl cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* AI Generator Panel */}
        {!showAddForm && (
          <div className="bg-white border border-slate-100 p-4 rounded-2xl shadow-sm space-y-3.5">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-widest flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-indigo-600 animate-pulse" />
                <span>AI Spaced Repetition Generator</span>
              </h3>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Enter topic name (e.g. Nervous System)"
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
              />
              <button
                onClick={handleGenerateAICards}
                disabled={isLoading || !topic.trim()}
                className="bg-indigo-600 hover:bg-indigo-500 active:scale-95 px-4 py-2 rounded-xl text-white font-bold text-xs shadow-md transition-all shrink-0 cursor-pointer"
              >
                {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <span>AI BUILD</span>}
              </button>
            </div>
          </div>
        )}

        {/* Deck Card Display Area */}
        {cards.length > 0 && activeCard ? (
          <div className="space-y-6">
            
            {/* Card Progress counter */}
            <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold font-mono px-1 uppercase tracking-wider">
              <span>CARD {currentIndex + 1} of {cards.length}</span>
              <span>REVIEWS: {activeCard.timesReviewed}</span>
            </div>

            {/* 3D DOUBLE SIDED CARD MOCKUP */}
            <div 
              onClick={() => setIsFlipped(!isFlipped)}
              className="h-56 w-full cursor-pointer group [perspective:1000px] select-none"
            >
              <div className={`relative h-full w-full rounded-3xl transition-transform duration-500 [transform-style:preserve-3d] shadow-md ${
                isFlipped ? '[transform:rotateY(180deg)]' : ''
              }`}>
                
                {/* FRONT SIDE (Question) */}
                <div className="absolute inset-0 h-full w-full rounded-3xl bg-white border border-slate-200/80 [backface-visibility:hidden] flex flex-col justify-between p-6">
                  <div className="flex justify-between items-center text-[8px] uppercase tracking-widest font-bold text-slate-400">
                    <span>Memory Recall Trigger</span>
                    <Layers className="w-3.5 h-3.5 text-indigo-500" />
                  </div>
                  <h3 className="text-sm font-extrabold text-center text-slate-800 leading-relaxed max-w-[280px] mx-auto py-2">
                    {activeCard.front}
                  </h3>
                  <div className="text-center text-[9px] text-indigo-600 flex items-center justify-center gap-1 font-semibold tracking-wider">
                    <Eye className="w-3.5 h-3.5 text-indigo-500" />
                    <span>TAP CARD TO REVEAL ANSWER</span>
                  </div>
                </div>
 
                {/* BACK SIDE (Answer) */}
                <div className="absolute inset-0 h-full w-full rounded-3xl bg-white border-2 border-indigo-500/20 [transform:rotateY(180deg)] [backface-visibility:hidden] flex flex-col justify-between p-6">
                  <div className="flex justify-between items-center text-[8px] uppercase tracking-widest font-bold text-slate-400">
                    <span>AI Synthesized Answer</span>
                    <Layers className="w-3.5 h-3.5 text-indigo-500" />
                  </div>
                  <p className="text-xs text-slate-800 leading-relaxed overflow-y-auto max-h-32 whitespace-pre-wrap py-2 font-medium">
                    {activeCard.back}
                  </p>
                  <div className="text-center text-[8px] text-slate-400 uppercase font-mono">
                    Tap again to view question
                  </div>
                </div>

              </div>
            </div>

            {/* Spaced Repetition Scheduling Ratings */}
            <div className="space-y-2.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block text-center">How well did you recall this?</span>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => handleRateCard('hard')}
                  className="bg-rose-50 border border-rose-100 hover:bg-rose-100 text-rose-600 text-[10px] font-extrabold py-2.5 rounded-2xl transition-all cursor-pointer shadow-sm"
                >
                  HARD (1d)
                </button>
                <button
                  onClick={() => handleRateCard('good')}
                  className="bg-indigo-50 border border-indigo-100 hover:bg-indigo-100 text-indigo-600 text-[10px] font-extrabold py-2.5 rounded-2xl transition-all cursor-pointer shadow-sm"
                >
                  GOOD (2d)
                </button>
                <button
                  onClick={() => handleRateCard('easy')}
                  className="bg-emerald-50 border border-emerald-100 hover:bg-emerald-100 text-emerald-600 text-[10px] font-extrabold py-2.5 rounded-2xl transition-all cursor-pointer shadow-sm"
                >
                  EASY (4d)
                </button>
              </div>
            </div>

          </div>
        ) : (
          <div className="flex flex-col justify-center items-center text-center py-10 space-y-2">
            <Layers className="w-10 h-10 text-slate-400 animate-pulse" />
            <h4 className="text-xs font-bold text-slate-800">Your deck is empty!</h4>
            <p className="text-[10px] text-slate-500">Run the AI builder or tap manual creation above.</p>
          </div>
        )}

      </div>

    </div>
  );
}
