
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AppMode, AIAnalysis } from './types';
import FileUpload from './components/FileUpload';
import AnalysisDisplay from './components/AnalysisDisplay';
import { encodeMessage, decodeMessage } from './utils/steganography';
import { analyzeImageForSteganography, detectAnomalies } from './services/geminiService';

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(AppMode.ENCODE);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [message, setMessage] = useState<string>('');
  const [decodedMessage, setDecodedMessage] = useState<string | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [forensicReport, setForensicReport] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  const reset = () => {
    setSelectedImage(null);
    setProcessedImage(null);
    setMessage('');
    setDecodedMessage(null);
    setAiAnalysis(null);
    setForensicReport(null);
    setError(null);
  };

  const handleImageSelect = (file: File) => {
    reset();
    const reader = new FileReader();
    reader.onload = (e) => {
      setSelectedImage(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleAIAnalyze = async () => {
    if (!selectedImage) return;
    setIsAnalyzing(true);
    setError(null);
    try {
      if (mode === AppMode.ENCODE) {
        const analysis = await analyzeImageForSteganography(selectedImage);
        setAiAnalysis(analysis);
      } else if (mode === AppMode.ANALYZE) {
        const report = await detectAnomalies(selectedImage);
        setForensicReport(report);
      }
    } catch (err: any) {
      setError(err.message || "AI Analysis failed");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleProcess = () => {
    if (!selectedImage || !canvasRef.current) return;
    setIsProcessing(true);
    setError(null);

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

      try {
        if (mode === AppMode.ENCODE) {
          if (!message.trim()) throw new Error("Please enter a message to hide");
          const encoded = encodeMessage(imageData, message);
          ctx.putImageData(encoded, 0, 0);
          setProcessedImage(canvas.toDataURL('image/png'));
        } else if (mode === AppMode.DECODE) {
          const msg = decodeMessage(imageData);
          setDecodedMessage(msg || "No message found.");
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsProcessing(false);
      }
    };
    img.src = selectedImage;
  };

  const downloadImage = () => {
    if (!processedImage) return;
    const link = document.createElement('a');
    link.download = 'stego_image.png';
    link.href = processedImage;
    link.click();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Navigation */}
      <nav className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg cyber-gradient flex items-center justify-center font-bold text-white">S</div>
            <h1 className="text-xl font-bold tracking-tight text-white">StegoMind <span className="text-blue-500">AI</span></h1>
          </div>
          <div className="flex space-x-1 bg-slate-900 p-1 rounded-lg border border-slate-800">
            {(Object.values(AppMode) as AppMode[]).map((m) => (
              <button
                key={m}
                onClick={() => { setMode(m); reset(); }}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                  mode === m 
                    ? 'bg-blue-600 text-white shadow-lg' 
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                {m.charAt(0) + m.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        </div>
      </nav>

      <main className="flex-1 max-w-7xl mx-auto w-full p-4 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column - Input/Upload */}
        <div className="lg:col-span-7 space-y-6">
          <section className="glass rounded-2xl p-6 shadow-2xl">
            <h2 className="text-lg font-semibold mb-4 flex items-center">
              <span className="w-2 h-6 bg-blue-500 rounded-full mr-3"></span>
              Carrier Image Selection
            </h2>
            
            {!selectedImage ? (
              <FileUpload onFileSelect={handleImageSelect} />
            ) : (
              <div className="space-y-4">
                <div className="relative group rounded-xl overflow-hidden border border-slate-700 aspect-video bg-black flex items-center justify-center">
                  <img src={selectedImage} alt="Carrier" className="max-h-full object-contain" />
                  <button 
                    onClick={() => setSelectedImage(null)}
                    className="absolute top-4 right-4 bg-red-500 hover:bg-red-600 p-2 rounded-full shadow-lg transition-colors"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                </div>
                
                {mode === AppMode.ENCODE && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-400 ml-1">Secret Message</label>
                    <textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Type your secret message here..."
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl p-4 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none h-32 font-mono text-sm"
                    />
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Action Area */}
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              disabled={!selectedImage || isAnalyzing}
              onClick={handleAIAnalyze}
              className="flex-1 py-4 px-6 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl font-bold flex items-center justify-center transition-all border border-slate-700 group"
            >
              {isAnalyzing ? (
                <div className="flex items-center space-x-3">
                  <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                  <span>Gemini is thinking...</span>
                </div>
              ) : (
                <>
                  <svg className="w-5 h-5 mr-2 text-blue-400 group-hover:scale-110 transition-transform" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" /></svg>
                  {mode === AppMode.ANALYZE ? 'Run AI Forensics' : 'AI Capacity Check'}
                </>
              )}
            </button>
            
            <button
              disabled={!selectedImage || isProcessing || (mode === AppMode.ENCODE && !message)}
              onClick={handleProcess}
              className="flex-1 py-4 px-6 cyber-gradient hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl font-bold shadow-xl transition-all"
            >
              {isProcessing ? 'Processing Pixels...' : 
                mode === AppMode.ENCODE ? 'Encode Secret Data' : 
                mode === AppMode.DECODE ? 'Extract Data' : 'Verify Image'}
            </button>
          </div>

          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm flex items-center animate-pulse">
              <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
              {error}
            </div>
          )}
        </div>

        {/* Right Column - Results/AI Insights */}
        <div className="lg:col-span-5 space-y-6">
          {/* AI Analysis View */}
          {aiAnalysis && mode === AppMode.ENCODE && (
            <AnalysisDisplay analysis={aiAnalysis} />
          )}

          {/* Forensic Report */}
          {forensicReport && mode === AppMode.ANALYZE && (
            <div className="glass rounded-2xl p-6 border-l-4 border-purple-500">
              <h3 className="text-purple-400 font-bold uppercase text-xs tracking-widest mb-3">Expert Forensic Analysis</h3>
              <div className="prose prose-invert max-w-none text-sm leading-relaxed text-slate-300">
                {forensicReport}
              </div>
            </div>
          )}

          {/* Decoded Output */}
          {decodedMessage && mode === AppMode.DECODE && (
            <div className="glass rounded-2xl p-6 border-l-4 border-green-500 animate-in fade-in slide-in-from-right-4 duration-500">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-green-400 font-bold uppercase text-xs tracking-widest">Extracted Secret Data</h3>
                <button 
                  onClick={() => navigator.clipboard.writeText(decodedMessage)}
                  className="text-xs text-slate-400 hover:text-white transition-colors"
                >
                  Copy Text
                </button>
              </div>
              <div className="bg-slate-900/80 p-4 rounded-xl font-mono text-sm border border-slate-800 break-words whitespace-pre-wrap">
                {decodedMessage}
              </div>
            </div>
          )}

          {/* Processed Image View */}
          {processedImage && mode === AppMode.ENCODE && (
            <div className="glass rounded-2xl p-6 border-l-4 border-blue-500 animate-in fade-in slide-in-from-right-4 duration-500">
               <h3 className="text-blue-400 font-bold uppercase text-xs tracking-widest mb-4">Encoding Complete</h3>
               <div className="relative rounded-xl overflow-hidden mb-6 border border-slate-800">
                 <img src={processedImage} alt="Stego Result" className="w-full object-cover" />
                 <div className="absolute inset-0 bg-blue-500/10 pointer-events-none"></div>
               </div>
               <button 
                 onClick={downloadImage}
                 className="w-full py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold transition-all shadow-lg flex items-center justify-center"
               >
                 <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                 Download Secure PNG
               </button>
               <p className="text-[10px] text-slate-500 mt-4 text-center italic">
                 Note: Only PNG format preserves the pixel accuracy needed for extraction.
               </p>
            </div>
          )}

          {/* Default Placeholder */}
          {/* Corrected typo: changed 'processedMessage' to 'processedImage' */}
          {!aiAnalysis && !processedImage && !decodedMessage && !forensicReport && (
            <div className="h-full flex flex-col items-center justify-center p-8 glass rounded-2xl border-dashed border-slate-800 text-center opacity-40">
              <svg className="w-16 h-16 text-slate-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
              <h4 className="text-lg font-medium">Ready for input</h4>
              <p className="text-sm">AI analysis and processed results will appear here.</p>
            </div>
          )}
        </div>
      </main>

      {/* Hidden Canvas for manipulation */}
      <canvas ref={canvasRef} className="hidden" />
      
      {/* Footer */}
      <footer className="py-8 px-4 border-t border-slate-900 text-center">
        <p className="text-xs text-slate-600 font-medium tracking-widest uppercase">
          Powered by Gemini 3 Flash & Advanced LSB Algorithms
        </p>
      </footer>
    </div>
  );
};

export default App;
