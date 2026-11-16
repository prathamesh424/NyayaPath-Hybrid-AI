'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';

interface AudioPlayerProps {
  src?: string;
  title: string;
  speaker: string;
  durationSeconds: number;
  currentTime?: number;
  onTimeUpdate?: (seconds: number) => void;
  seekTo?: number | null;
}

export default function AudioPlayer({
  src,
  title,
  speaker,
  durationSeconds,
  currentTime = 0,
  onTimeUpdate,
  seekTo,
}: AudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentProgress, setCurrentProgress] = useState(currentTime);
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Keep a stable ref to onTimeUpdate to prevent unnecessary effect triggers
  const onTimeUpdateRef = useRef(onTimeUpdate);
  useEffect(() => {
    onTimeUpdateRef.current = onTimeUpdate;
  }, [onTimeUpdate]);

  // Keep a ref to the latest progress for the interval check
  const progressRef = useRef(currentProgress);
  useEffect(() => {
    progressRef.current = currentProgress;
  }, [currentProgress]);

  // Safely notify parent of time update AFTER render via useEffect
  useEffect(() => {
    onTimeUpdateRef.current?.(currentProgress);
  }, [currentProgress]);

  // Synchronize external seek request
  useEffect(() => {
    if (seekTo !== undefined && seekTo !== null) {
      if (audioRef.current && src) {
        audioRef.current.currentTime = seekTo;
      }
      setCurrentProgress(seekTo);
    }
  }, [seekTo, src]);

  // Simulated playback timer for mock/demo audio when no real media URL exists
  useEffect(() => {
    if (!isPlaying || src) return;

    const interval = setInterval(() => {
      if (progressRef.current >= durationSeconds) {
        setIsPlaying(false);
        setCurrentProgress(0);
        return;
      }
      setCurrentProgress(prev => Math.min(prev + 1, durationSeconds));
    }, 1000 / playbackSpeed);

    return () => clearInterval(interval);
  }, [isPlaying, src, durationSeconds, playbackSpeed]);

  // Handle Play/Pause
  const togglePlay = () => {
    if (src && audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play().catch(e => console.warn('Audio play prevented:', e));
        setIsPlaying(true);
      }
    } else {
      // If reached end, restart from beginning
      if (currentProgress >= durationSeconds) {
        setCurrentProgress(0);
      }
      setIsPlaying(prev => !prev);
    }
  };

  const handleAudioTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentProgress(audioRef.current.currentTime);
    }
  };

  const handleAudioEnded = () => {
    setIsPlaying(false);
    setCurrentProgress(0);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = parseFloat(e.target.value);
    setCurrentProgress(newTime);
    if (audioRef.current && src) {
      audioRef.current.currentTime = newTime;
    }
  };

  const cycleSpeed = () => {
    const speeds = [1.0, 1.25, 1.5, 2.0, 0.75];
    const nextIdx = (speeds.indexOf(playbackSpeed) + 1) % speeds.length;
    const nextSpeed = speeds[nextIdx];
    setPlaybackSpeed(nextSpeed);
    if (audioRef.current) {
      audioRef.current.playbackRate = nextSpeed;
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-stone-900 dark:bg-stone-950 border border-stone-800 rounded-xl p-4 text-stone-100 shadow-xs transition-colors">
      {src && (
        <audio
          ref={audioRef}
          src={src}
          onTimeUpdate={handleAudioTimeUpdate}
          onEnded={handleAudioEnded}
          className="hidden"
        />
      )}

      <div className="flex items-center justify-between mb-3">
        <div className="truncate mr-3">
          <p className="text-xs font-semibold text-stone-200 truncate">{title}</p>
          <p className="text-[11px] text-amber-400 font-medium">{speaker}</p>
        </div>
        <div className="flex items-center space-x-1.5 shrink-0">
          <button
            onClick={cycleSpeed}
            className="text-[11px] font-mono font-medium px-2 py-0.5 rounded bg-stone-800 text-stone-300 hover:text-white hover:bg-stone-700 transition-colors cursor-pointer"
            title="Adjust Playback Speed"
          >
            {playbackSpeed}x
          </button>
        </div>
      </div>

      {/* Scrub Bar */}
      <div className="relative mb-2 flex items-center">
        <input
          type="range"
          min={0}
          max={durationSeconds || 100}
          step={0.5}
          value={currentProgress}
          onChange={handleSeek}
          className="w-full h-1.5 bg-stone-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
        />
      </div>

      {/* Controls & Time */}
      <div className="flex items-center justify-between text-xs text-stone-400">
        <div className="font-mono text-[11px] text-stone-300">
          <span>{formatTime(currentProgress)}</span> / <span>{formatTime(durationSeconds)}</span>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => {
              setCurrentProgress(0);
              if (audioRef.current && src) audioRef.current.currentTime = 0;
            }}
            className="p-1 hover:text-white transition-colors cursor-pointer"
            title="Restart"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={togglePlay}
            className="w-8 h-8 rounded-full bg-amber-500 hover:bg-amber-400 text-stone-950 flex items-center justify-center font-bold shadow-xs transition-transform transform active:scale-95 cursor-pointer"
          >
            {isPlaying ? <Pause className="w-4 h-4 fill-stone-950" /> : <Play className="w-4 h-4 fill-stone-950 ml-0.5" />}
          </button>
        </div>
      </div>
    </div>
  );
}
