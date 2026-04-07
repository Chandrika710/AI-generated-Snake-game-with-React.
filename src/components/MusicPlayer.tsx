import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Modality } from "@google/genai";
import { Play, Pause, SkipForward, SkipBack, Music, Loader2, Volume2 } from 'lucide-react';
import { Track } from '../types';

const INITIAL_TRACKS: Track[] = [
  { id: '1', title: 'Neon Nights', prompt: 'A 30-second high-energy synthwave track with heavy bass and retro futuristic synthesizers.' },
  { id: '2', title: 'Cyber Rain', prompt: 'A 30-second atmospheric lo-fi cyberpunk track with rain sounds and melancholic pads.' },
  { id: '3', title: 'Digital Pulse', prompt: 'A 30-second fast-paced techno track with glitchy elements and a driving kick drum.' },
];

export const MusicPlayer: React.FC = () => {
  const [tracks, setTracks] = useState<Track[]>(INITIAL_TRACKS);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [error, setError] = useState<string | null>(null);

  const currentTrack = tracks[currentTrackIndex];

  const generateTrack = async (index: number) => {
    const track = tracks[index];
    if (track.audioUrl || track.isGenerating) return;

    setTracks(prev => prev.map((t, i) => i === index ? { ...t, isGenerating: true } : t));
    setError(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContentStream({
        model: "lyria-3-clip-preview",
        contents: track.prompt,
      });

      let audioBase64 = "";
      let mimeType = "audio/wav";

      for await (const chunk of response) {
        const parts = chunk.candidates?.[0]?.content?.parts;
        if (!parts) continue;
        for (const part of parts) {
          if (part.inlineData?.data) {
            if (!audioBase64 && part.inlineData.mimeType) {
              mimeType = part.inlineData.mimeType;
            }
            audioBase64 += part.inlineData.data;
          }
        }
      }

      if (!audioBase64) throw new Error("No audio data received");

      const binary = atob(audioBase64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: mimeType });
      const audioUrl = URL.createObjectURL(blob);

      setTracks(prev => prev.map((t, i) => i === index ? { ...t, audioUrl, isGenerating: false } : t));
      
      if (index === currentTrackIndex) {
        setTimeout(() => {
          if (audioRef.current) {
            audioRef.current.src = audioUrl;
            audioRef.current.play();
            setIsPlaying(true);
          }
        }, 100);
      }
    } catch (err) {
      console.error("Generation error:", err);
      setError("ERR: SIGNAL_LOST");
      setTracks(prev => prev.map((t, i) => i === index ? { ...t, isGenerating: false } : t));
    }
  };

  const togglePlay = () => {
    if (!audioRef.current) return;
    
    if (!currentTrack.audioUrl) {
      generateTrack(currentTrackIndex);
      return;
    }

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const skip = (direction: 'next' | 'prev') => {
    let nextIndex = currentTrackIndex + (direction === 'next' ? 1 : -1);
    if (nextIndex >= tracks.length) nextIndex = 0;
    if (nextIndex < 0) nextIndex = tracks.length - 1;
    
    setCurrentTrackIndex(nextIndex);
    setIsPlaying(false);
    
    if (tracks[nextIndex].audioUrl && audioRef.current) {
      audioRef.current.src = tracks[nextIndex].audioUrl!;
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  return (
    <div className="w-full max-w-md p-6 bg-black border-4 border-cyan shadow-[4px_4px_0_#ff00ff] flex flex-col gap-6">
      <audio 
        ref={audioRef} 
        onEnded={() => skip('next')} 
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />
      
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 bg-magenta/20 border-2 border-magenta flex items-center justify-center">
          <Music className={`w-8 h-8 ${isPlaying ? 'text-cyan animate-pulse' : 'text-magenta/40'}`} />
        </div>
        <div className="flex-1">
          <h3 className="font-pixel text-xs text-cyan truncate">{currentTrack.title}</h3>
          <p className="text-[8px] text-magenta font-mono uppercase tracking-widest mt-1">
            {currentTrack.isGenerating ? '>>_FETCHING...' : currentTrack.audioUrl ? '>>_STREAM_READY' : '>>_INIT_REQUIRED'}
          </p>
        </div>
      </div>

      {error && <p className="text-[8px] text-yellow font-pixel animate-bounce">{error}</p>}

      <div className="flex flex-col gap-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <button onClick={() => skip('prev')} className="text-cyan hover:text-magenta transition-colors">
              <SkipBack size={20} />
            </button>
            <button 
              onClick={togglePlay}
              disabled={currentTrack.isGenerating}
              className={`jarring-button w-12 h-12 flex items-center justify-center ${isPlaying ? 'magenta-button' : ''}`}
            >
              {currentTrack.isGenerating ? (
                <Loader2 className="animate-spin" size={16} />
              ) : isPlaying ? (
                <Pause size={16} />
              ) : (
                <Play className="translate-x-0.5" size={16} />
              )}
            </button>
            <button onClick={() => skip('next')} className="text-cyan hover:text-magenta transition-colors">
              <SkipForward size={20} />
            </button>
          </div>
          
          <div className="flex items-center gap-2">
            <Volume2 size={12} className="text-magenta" />
            <input 
              type="range" 
              min="0" 
              max="1" 
              step="0.01" 
              value={volume} 
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="w-16 h-1 bg-cyan/20 appearance-none cursor-pointer accent-magenta"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-[8px] text-cyan/40 uppercase font-pixel tracking-tighter">ARCHIVE_INDEX</p>
        {tracks.map((track, i) => (
          <button
            key={track.id}
            onClick={() => {
              setCurrentTrackIndex(i);
              if (track.audioUrl && audioRef.current) {
                audioRef.current.src = track.audioUrl;
                audioRef.current.play();
                setIsPlaying(true);
              }
            }}
            className={`flex items-center justify-between p-2 border-l-2 transition-all text-left ${
              i === currentTrackIndex ? 'border-magenta bg-magenta/10 text-cyan' : 'border-transparent hover:border-cyan hover:bg-cyan/5 text-cyan/40'
            }`}
          >
            <span className="text-[10px] font-pixel truncate">{i + 1}. {track.title}</span>
            {track.isGenerating && <Loader2 size={10} className="animate-spin" />}
          </button>
        ))}
      </div>
    </div>
  );
};

