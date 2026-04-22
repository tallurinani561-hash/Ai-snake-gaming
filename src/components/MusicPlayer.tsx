import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Track } from '../types';
import { DUMMY_TRACKS } from '../constants';

interface MusicPlayerProps {
  onPlayChange?: (isPlaying: boolean) => void;
}

const MusicPlayer: React.FC<MusicPlayerProps> = ({ onPlayChange }) => {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(0.7);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentTrack = DUMMY_TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => console.error("Playback error:", e));
      } else {
        audioRef.current.pause();
      }
      onPlayChange?.(isPlaying);
    }
  }, [isPlaying, currentTrackIndex, onPlayChange]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const p = (audioRef.current.currentTime / audioRef.current.duration) * 100;
      setProgress(p || 0);
    }
  };

  const handleTrackEnd = () => {
    skipForward();
  };

  const toggleSidebarPlay = () => {
    setIsPlaying(!isPlaying);
  };

  const skipForward = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % DUMMY_TRACKS.length);
    setIsPlaying(true);
  };

  const skipBackward = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + DUMMY_TRACKS.length) % DUMMY_TRACKS.length);
    setIsPlaying(true);
  };

  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = (val / 100) * audioRef.current.duration;
      setProgress(val);
    }
  };

  return (
    <div className="w-full max-w-md bg-slate-900/50 backdrop-blur-xl rounded-2xl p-6 neon-border-magenta">
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleTrackEnd}
      />
      
      <div className="flex items-center gap-6">
        <div className="relative w-32 h-32 flex-shrink-0 group">
          <motion.img
            key={currentTrack.cover}
            src={currentTrack.cover}
            alt={currentTrack.title}
            className="w-full h-full object-cover rounded-xl neon-border-magenta"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            referrerPolicy="no-referrer"
          />
          <div className={`absolute inset-0 flex items-center justify-center bg-black/20 rounded-xl transition-opacity ${isPlaying ? 'opacity-100' : 'opacity-0'}`}>
            <div className="flex gap-1 items-end h-8">
              {[0, 1, 2, 3].map((i) => (
                <motion.div
                  key={i}
                  className="w-1 bg-neon-magenta"
                  animate={{ height: isPlaying ? [10, 25, 15, 30, 20][(i + Math.floor(Date.now()/500)) % 5] : 5 }}
                  transition={{ repeat: Infinity, duration: 0.5 }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="flex-grow min-w-0">
          <h3 className="text-xl font-bold text-white truncate neon-text-magenta">{currentTrack.title}</h3>
          <p className="text-sm text-zinc-400 truncate uppercase tracking-widest">{currentTrack.artist}</p>
          
          <div className="mt-4 flex items-center gap-4">
            <button 
              onClick={skipBackward}
              className="p-2 text-zinc-400 hover:text-neon-magenta transition-colors"
            >
              <SkipBack fill="currentColor" size={24} />
            </button>
            <button 
              onClick={toggleSidebarPlay}
              className="w-12 h-12 flex items-center justify-center bg-neon-magenta rounded-full text-black hover:scale-110 transition-transform shadow-[0_0_20px_var(--color-neon-magenta)]"
            >
              {isPlaying ? <Pause fill="black" /> : <Play fill="black" className="ml-1" />}
            </button>
            <button 
              onClick={skipForward}
              className="p-2 text-zinc-400 hover:text-neon-magenta transition-colors"
            >
              <SkipForward fill="currentColor" size={24} />
            </button>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <input
          type="range"
          min="0"
          max="100"
          step="0.1"
          value={progress}
          onChange={handleProgressChange}
          className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-neon-magenta"
        />
        <div className="flex justify-between mt-2 font-mono text-[10px] text-zinc-500 uppercase tracking-tighter">
          <span>0x00</span>
          <span>Audio Sync Active</span>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <Volume2 size={16} className="text-zinc-500" />
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={(e) => setVolume(parseFloat(e.target.value))}
          className="w-24 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-neon-magenta"
        />
      </div>
    </div>
  );
};

export default MusicPlayer;
