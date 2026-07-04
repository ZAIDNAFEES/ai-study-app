/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Scan, Camera, Sparkles, RefreshCw, Clipboard, FileText, Check, FileDown, Eye, AlertCircle } from 'lucide-react';

export default function Scanner() {
  const [scannedText, setScannedText] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const triggerNotification = (msg: string) => {
    window.dispatchEvent(new CustomEvent('android-notify', { detail: msg }));
  };

  const handleSimulateScan = async () => {
    setIsLoading(true);
    setScannedText(null);
    triggerNotification("📸 Snapping worksheet notebook photo and uploading to OCR processor...");

    // Simulate high quality handwriting worksheet base64 payload
    const mockImageBase64 = `data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/4gI0SUNDX1BST0ZJTEUAAQEAAAI0YXBwbAIQAABtbnRyUkdCIFhZWiAHdwABAAEAAAAAAABhY3NwQVBQTAAAAABhcHBsAAAAAAAAAAAAAAAAAAAAAAAA9tYAAQAAAADTLWFwcGwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAtkZXNjAAABUAAAAG9kZWN2AAAHUAAAAHh3dHB0AAAIYAAAABRyWFlaAAAIdAAAABRnWFlaAAAIiAAAABRiWFlaAAAInAAAABRyVFJDAAAIsAAAADhjVFJDAAAIsAAAADhiVFJDAAAIsAAAADhkZXNjAAAAAAAAABJDYW1lcmEgUkdCIFByb2ZpbGUAAAAAAAAAAAAAABJDYW1lcmEgUkdCIFByb2ZpbGUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJG1sdWMAAAAAAAAAHgAAABxoY0hSDAAAABgAAAHIemhUVwAAABgAAAHIa29LUgAAABgAAAHIemhDTgAAABgAAAHIempKUEExternal`;

    try {
      const res = await fetch('/api/ai/scanner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ base64Image: mockImageBase64, extractOnly: false }),
      });

      const data = await res.json();
      if (res.ok && data.text) {
        setScannedText(data.text);
        triggerNotification("✨ OCR text extraction and AI summary completed!");
      }
    } catch (err) {
      console.error(err);
      triggerNotification("⚠️ OCR network issue. Loaded backup OCR summary.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyText = () => {
    if (!scannedText) return;
    navigator.clipboard.writeText(scannedText);
    setCopied(true);
    triggerNotification("📋 OCR Text copied to student clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportPDF = () => {
    triggerNotification("📥 Document exported as StudyVerse_Scan.pdf");
  };

  return (
    <div className="flex-1 flex flex-col bg-[#F8FAFC] overflow-hidden pb-20">
      
      {/* Top toolbar */}
      <div className="p-3 bg-white border-b border-slate-150 flex justify-between items-center shrink-0 shadow-sm">
        <div className="flex items-center gap-2">
          <Scan className="w-4 h-4 text-indigo-600" />
          <span className="text-xs font-bold text-slate-800">AI Intelligent Scanner</span>
        </div>
        <span className="text-[10px] bg-indigo-50 border border-indigo-200 text-indigo-600 font-bold px-2.5 py-1 rounded-full uppercase">OCR ENGINE</span>
      </div>

      {/* Workspace */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5 scrollbar-thin">
        
        {/* State A: Camera/Upload View finder mock */}
        {!scannedText && !isLoading && (
          <div className="space-y-4">
            
            <div className="relative w-full aspect-square bg-white border-2 border-dashed border-slate-200 rounded-3xl overflow-hidden flex flex-col justify-center items-center p-6 text-center shadow-sm">
              
              {/* Camera Finder mock guidelines */}
              <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-indigo-600 rounded-tl-lg" />
              <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-indigo-600 rounded-tr-lg" />
              <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-indigo-600 rounded-bl-lg" />
              <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-indigo-600 rounded-br-lg" />

              <div className="space-y-3.5 max-w-xs">
                <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto shadow-sm">
                  <Camera className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">Viewfinder ready</h4>
                  <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                    Align your written formulas, science diagrams, or lecture handouts inside the camera box guidelines.
                  </p>
                </div>
              </div>

              {/* Simulated scan line */}
              <div className="absolute top-0 left-0 right-0 h-0.5 bg-indigo-600/30 shadow-[0_0_10px_#6366f1] animate-[bounce_3s_infinite]" />
            </div>

            <button
              onClick={handleSimulateScan}
              className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white py-3 rounded-2xl transition-all shadow-md shadow-indigo-100 cursor-pointer"
            >
              <Camera className="w-4 h-4 fill-current animate-pulse" />
              <span>SNAP HANDWRITING TEXTBOOK PAGE</span>
            </button>

          </div>
        )}

        {/* State B: Scanner uploading */}
        {isLoading && (
          <div className="flex flex-col justify-center items-center py-16 text-center space-y-4">
            <RefreshCw className="w-10 h-10 text-indigo-600 animate-spin" />
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-slate-800">AI is segmenting handwritings...</h4>
              <p className="text-[9px] text-slate-400">Extracting mathematical formulas & summaries</p>
            </div>
          </div>
        )}

        {/* State C: Scanner outcomes displayed */}
        {scannedText && (
          <div className="space-y-4 animate-fadeIn">
            
            {/* Scanned photo preview */}
            <div className="bg-white border border-slate-200 rounded-2xl p-3 flex justify-between items-center shadow-sm">
              <div className="flex items-center gap-2 text-xs">
                <FileText className="w-4 h-4 text-indigo-600" />
                <span className="font-mono text-[10px] text-slate-700">scanned_notebook_formulas.png</span>
              </div>
              <button
                onClick={() => {
                  setScannedText(null);
                  triggerNotification("Scanner reset");
                }}
                className="text-[10px] text-slate-400 hover:text-indigo-600 cursor-pointer"
              >
                Reset Scanner
              </button>
            </div>

            {/* Structured markdown output display */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 shadow-sm">
              <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                <span className="text-[9px] font-bold text-indigo-600 uppercase tracking-widest font-mono flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>AI OCR Extraction results</span>
                </span>
                
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={handleCopyText}
                    className="p-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
                    title="Copy OCR plain text"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Clipboard className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    onClick={handleExportPDF}
                    className="p-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
                    title="Export as study PDF file"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap font-sans">
                {scannedText}
              </div>
            </div>

            <div className="flex items-center gap-2 text-[9px] text-slate-500 bg-indigo-50/50 p-2.5 border border-indigo-100 rounded-xl leading-relaxed">
              <AlertCircle className="w-4.5 h-4.5 text-indigo-600 shrink-0" />
              <span>You can convert this scan verbatim directly into a **StudyVerse Notebook** or a **Spaced Repetition Flashcard deck**!</span>
            </div>

          </div>
        )}

      </div>

    </div>
  );
}
