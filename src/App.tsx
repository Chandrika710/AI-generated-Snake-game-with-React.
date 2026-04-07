import React, { useState } from 'react';
import { SnakeGame } from './components/SnakeGame';
import { MusicPlayer } from './components/MusicPlayer';
import { Terminal, Activity, Zap, AlertTriangle } from 'lucide-react';
import { motion } from 'motion/react';

export default function App() {
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const handleScoreChange = (newScore: number) => {
    setScore(newScore);
    if (newScore > highScore) {
      setHighScore(newScore);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 relative screen-tear">
      <div className="noise-overlay" />
      
      {/* HEADER: SYSTEM INITIALIZATION */}
      <header className="mb-12 text-center glitch-container">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="flex items-center justify-center gap-4 mb-4"
        >
          <Terminal className="text-magenta" size={40} />
          <h1 className="text-5xl md:text-7xl font-pixel font-black tracking-tighter text-cyan drop-shadow-[4px_4px_0_#ff00ff]">
            NEON_VOID
          </h1>
          <Activity className="text-magenta" size={40} />
        </motion.div>
        <div className="bg-magenta text-black px-4 py-1 inline-block font-pixel text-[10px] animate-pulse">
          STATUS: UNSTABLE // CORE_LEAK_DETECTED
        </div>
      </header>

      {/* MAIN: DATA_STREAM */}
      <main className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-12 items-start z-10">
        
        {/* LEFT: METRICS */}
        <div className="lg:col-span-3 flex flex-col gap-8 order-2 lg:order-1">
          <div className="p-6 bg-black border-4 border-magenta shadow-[4px_4px_0_#00ffff] flex flex-col gap-6">
            <div className="flex items-center gap-3 text-cyan">
              <Zap size={24} />
              <span className="font-pixel text-xs tracking-tighter">DATA_NODES</span>
            </div>
            <div className="flex flex-col gap-4 font-pixel">
              <div className="flex flex-col gap-1">
                <span className="text-[8px] text-magenta/60 uppercase">CURRENT_YIELD</span>
                <span className="text-3xl text-cyan">{score.toString().padStart(6, '0')}</span>
              </div>
              <div className="h-1 bg-cyan/20 w-full" />
              <div className="flex flex-col gap-1">
                <span className="text-[8px] text-magenta/60 uppercase">PEAK_EFFICIENCY</span>
                <span className="text-3xl text-magenta">{highScore.toString().padStart(6, '0')}</span>
              </div>
            </div>
          </div>

          <div className="p-6 bg-black border-4 border-cyan shadow-[4px_4px_0_#ff00ff] flex flex-col gap-4">
            <div className="flex items-center gap-3 text-magenta">
              <AlertTriangle size={24} />
              <span className="font-pixel text-xs tracking-tighter">PROTOCOLS</span>
            </div>
            <div className="flex flex-col gap-3 text-[10px] font-pixel text-cyan">
              <div className="flex justify-between border-b border-cyan/30 pb-1">
                <span>NAV:</span>
                <span className="text-magenta">ARROWS</span>
              </div>
              <div className="flex justify-between border-b border-cyan/30 pb-1">
                <span>HALT:</span>
                <span className="text-magenta">SPACE</span>
              </div>
            </div>
          </div>
        </div>

        {/* CENTER: SIMULATION */}
        <div className="lg:col-span-6 flex flex-col items-center gap-8 order-1 lg:order-2">
          <div className="relative p-2 bg-magenta shadow-[8px_8px_0_#00ffff]">
            <SnakeGame onScoreChange={handleScoreChange} isPaused={isPaused} />
          </div>
          
          <button 
            onClick={() => setIsPaused(!isPaused)}
            className={`jarring-button w-full max-w-xs py-4 text-lg ${isPaused ? 'magenta-button' : ''}`}
          >
            {isPaused ? '>>_RESUME_STREAM' : '>>_HALT_PROCESS'}
          </button>
        </div>

        {/* RIGHT: AUDIO_FEED */}
        <div className="lg:col-span-3 flex flex-col gap-8 order-3">
          <MusicPlayer />
          
          <div className="p-4 bg-black border-2 border-yellow text-yellow font-mono text-[10px] leading-tight">
            <p className="animate-pulse">
              [WARNING]: AUDIO_SAMPLES_ARE_SYNTHETIC<br />
              [SOURCE]: LYRIA_V3_CORE<br />
              [INTEGRITY]: 88.4%<br />
              [DECRYPTION]: ACTIVE
            </p>
          </div>
        </div>
      </main>

      {/* FOOTER: SYSTEM_END */}
      <footer className="mt-16 text-center">
        <p className="font-pixel text-[8px] text-magenta/40 tracking-widest">
          &copy; 2026_VOID_CORP // NO_RIGHTS_RESERVED // MACHINE_GENERATED_CONTENT
        </p>
      </footer>

      <GlobalListeners onPauseToggle={() => setIsPaused(prev => !prev)} />
    </div>
  );
}

const GlobalListeners: React.FC<{ onPauseToggle: () => void }> = ({ onPauseToggle }) => {
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        onPauseToggle();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onPauseToggle]);
  return null;
};


