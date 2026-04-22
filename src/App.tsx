import React, { useState } from 'react';
import { Music, Gamepad2, Info, Github, Twitter } from 'lucide-react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [score, setScore] = useState(0);
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [showInfo, setShowInfo] = useState(false);

  return (
    <div className="min-h-screen bg-slate-950 text-white selection:bg-neon-cyan selection:text-black">
      {/* Background Decorative Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-neon-cyan/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-neon-magenta/5 blur-[120px] rounded-full" />
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20" />
      </div>

      {/* Main Layout */}
      <div className="relative flex flex-col h-screen">
        {/* Header */}
        <header className="flex items-center justify-between px-8 py-6 border-b border-white/5 backdrop-blur-md z-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-neon-cyan flex items-center justify-center rounded-lg shadow-[0_0_15px_var(--color-neon-cyan)]">
              <Gamepad2 className="text-black" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tighter uppercase font-mono neon-text-cyan">Neon Slither</h1>
              <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono">System Version 3.4.0</p>
            </div>
          </div>

          <div className="flex items-center gap-8">
            <div className="hidden md:flex flex-col items-end">
              <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono">Performance Index</span>
              <span className="text-sm font-bold text-neon-magenta">FLUX: {score.toString().padStart(6, '0')}</span>
            </div>
            <button 
              onClick={() => setShowInfo(!showInfo)}
              className={`p-2 transition-colors ${showInfo ? 'text-neon-cyan' : 'text-zinc-500 hover:text-white'}`}
            >
              <Info size={20} />
            </button>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-grow flex flex-col md:flex-row p-4 gap-4 overflow-hidden">
          {/* Sidebar / Left - Music Controls */}
          <section className="w-full md:w-80 flex flex-col gap-4">
            <div className="p-4 bg-slate-900/40 rounded-xl border border-white/5">
              <h2 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                <Music size={14} className="text-neon-magenta" />
                Audio Subsystem
              </h2>
              <MusicPlayer onPlayChange={setIsPlayingMusic} />
            </div>

            <div className="flex-grow p-4 bg-slate-900/20 rounded-xl border border-white/5 overflow-y-auto hidden md:block">
               <h2 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4">Diagnostic Logs</h2>
               <div className="space-y-4 font-mono text-[11px]">
                  <div className="text-green-500/70">{">"} INITIALIZING CORE NEURAL NETWORK... DONE</div>
                  <div className="text-blue-500/70">{">"} ALLOCATING VRAM FOR TEXTURE_SYNC... DONE</div>
                  <div className="text-neon-magenta/70">{">"} AUDIO STREAM BUFFERED (128kbps)</div>
                  {score > 0 && <div className="text-neon-cyan/70">{">"} USER SCORE ASCENDING: {score}</div>}
                  {isPlayingMusic && <div className="animate-pulse text-neon-magenta/70">{">"} SPECTROGRAM ACTIVE</div>}
                  <div className="text-zinc-700">{">"} WAITING FOR INPUT...</div>
               </div>
            </div>
          </section>

          {/* Center - Game Area */}
          <section className="flex-grow relative flex items-center justify-center p-4 bg-black/40 rounded-3xl border border-white/5 backdrop-blur-sm overflow-hidden">
             {/* Dynamic background effect based on music */}
             <AnimatePresence>
                {isPlayingMusic && (
                  <motion.div 
                    className="absolute inset-0 pointer-events-none"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.15 }}
                    exit={{ opacity: 0 }}
                  >
                    <div className="absolute inset-0 bg-gradient-radial from-neon-magenta/30 via-transparent to-transparent" />
                  </motion.div>
                )}
             </AnimatePresence>

             <div className="z-10">
               <SnakeGame onScoreUpdate={setScore} isPaused={!isPlayingMusic} />
               <div className="mt-6 flex justify-center gap-6 md:hidden">
                 {/* Mobile Controls placeholder if needed, though they already have keyboard event listeners */}
                 <p className="text-[10px] text-zinc-500 uppercase font-mono tracking-widest">Connect Keyboard for Input</p>
               </div>
             </div>
          </section>

          {/* Right - Score / Meta (on Large screens) or collapsed */}
          <section className="hidden xl:flex w-64 flex-col gap-4">
            <div className="p-6 bg-slate-900/60 rounded-2xl border border-neon-cyan/20 flex flex-col items-center">
              <p className="text-xs text-zinc-500 uppercase tracking-widest mb-2 font-mono">Session Score</p>
              <motion.span 
                key={score}
                initial={{ scale: 1.2, color: '#00f3ff' }}
                animate={{ scale: 1, color: '#fff' }}
                className="text-5xl font-black font-mono"
              >
                {score}
              </motion.span>
            </div>
            
            <div className="p-6 bg-slate-900/40 rounded-2xl border border-white/5">
              <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4">Command Reference</h3>
              <ul className="space-y-3 font-mono text-[10px]">
                <li className="flex justify-between border-b border-white/5 pb-1">
                  <span className="text-zinc-400">UP</span>
                  <span className="text-neon-cyan">↑ ARROW</span>
                </li>
                <li className="flex justify-between border-b border-white/5 pb-1">
                  <span className="text-zinc-400">DOWN</span>
                  <span className="text-neon-cyan">↓ ARROW</span>
                </li>
                <li className="flex justify-between border-b border-white/5 pb-1">
                  <span className="text-zinc-400">LEFT</span>
                  <span className="text-neon-cyan">← ARROW</span>
                </li>
                <li className="flex justify-between border-b border-white/5 pb-1">
                  <span className="text-zinc-400">RIGHT</span>
                  <span className="text-neon-cyan">→ ARROW</span>
                </li>
                <li className="flex justify-between border-b border-white/5 pb-1">
                  <span className="text-zinc-400">PAUSE</span>
                  <span className="text-neon-magenta">MUSIC PAUSE</span>
                </li>
              </ul>
            </div>
          </section>
        </main>

        {/* Footer */}
        <footer className="px-8 py-4 border-t border-white/5 flex items-center justify-between text-[10px] text-zinc-500 font-mono uppercase tracking-widest z-50">
          <div className="flex gap-6">
            <a href="#" className="hover:text-neon-cyan transition-colors flex items-center gap-1">
              <Github size={12} /> Source
            </a>
            <a href="#" className="hover:text-neon-magenta transition-colors flex items-center gap-1">
              <Twitter size={12} /> Updates
            </a>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            System Secure: Encrypted
          </div>
        </footer>

        {/* Info Modal */}
        <AnimatePresence>
          {showInfo && (
            <motion.div 
              className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowInfo(false)}
            >
              <motion.div 
                className="max-w-md bg-slate-900 border border-neon-cyan p-8 rounded-2xl shadow-[0_0_50px_rgba(0,243,255,0.1)]"
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                onClick={(e) => e.stopPropagation()}
              >
                <h2 className="text-3xl font-bold neon-text-cyan mb-4">NEON SLITHER</h2>
                <p className="text-zinc-400 mb-6 leading-relaxed">
                  Welcome to the neural-sync gaming interface. Play the classic snake game while your consciousness is enhanced by simulated AI audio streams.
                </p>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-neon-cyan/20 rounded text-neon-cyan mt-1">
                      <Gamepad2 size={16} />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white uppercase tracking-wider">Gameplay</h4>
                      <p className="text-xs text-zinc-500">The snake game is synchronized with the music. Pause the music to freeze time.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-neon-magenta/20 rounded text-neon-magenta mt-1">
                      <Music size={16} />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white uppercase tracking-wider">Audio</h4>
                      <p className="text-xs text-zinc-500">Three dummy AI-generated tracks are available. Use the player controls to navigate.</p>
                    </div>
                  </div>
                </div>
                <button 
                  onClick={() => setShowInfo(false)}
                  className="w-full mt-8 py-3 bg-neon-cyan text-black font-bold rounded-lg hover:bg-white transition-colors uppercase tracking-widest"
                >
                  Confirm Awareness
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
