import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { formatDuration } from '../utils/format';

interface VoiceMessagePlayerProps {
  duration: number;
  waveform: number[];
  mediaUrl?: string;
}

export const VoiceMessagePlayer: React.FC<VoiceMessagePlayerProps> = ({
  duration,
  waveform,
  mediaUrl,
}) => {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0); // 0 to 1
  const [speed, setSpeed] = useState<1 | 1.5 | 2>(1);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (mediaUrl) {
      const audio = new Audio(mediaUrl);
      audioRef.current = audio;
      audio.onended = () => {
        setPlaying(false);
        setProgress(0);
      };
      audio.ontimeupdate = () => {
        if (audio.duration && isFinite(audio.duration)) {
          setProgress(audio.currentTime / audio.duration);
        }
      };
      return () => {
        audio.pause();
        audio.src = '';
      };
    }
  }, [mediaUrl]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  }, [speed]);

  useEffect(() => {
    if (!mediaUrl && playing) {
      const stepMs = 100;
      timerRef.current = window.setInterval(() => {
        setProgress((prev) => {
          const next = prev + (stepMs / 1000) * speed / Math.max(duration, 1);
          if (next >= 1) {
            setPlaying(false);
            return 0;
          }
          return next;
        });
      }, stepMs);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [playing, mediaUrl, duration, speed]);

  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (audioRef.current) {
      if (playing) {
        audioRef.current.pause();
        setPlaying(false);
      } else {
        audioRef.current.playbackRate = speed;
        audioRef.current.play().catch(() => {});
        setPlaying(true);
      }
    } else {
      setPlaying((p) => !p);
    }
  };

  const cycleSpeed = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSpeed((s) => (s === 1 ? 1.5 : s === 1.5 ? 2 : 1));
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setProgress(ratio);
    if (audioRef.current && audioRef.current.duration) {
      audioRef.current.currentTime = ratio * audioRef.current.duration;
    }
  };

  const bars = waveform.length ? waveform : [25, 45, 70, 50, 85, 40, 60, 75, 35, 55, 80, 45, 30, 65, 50, 40, 70, 60, 35, 25];
  const currentSec = playing || progress > 0 ? Math.round(progress * duration) : duration;

  return (
    <div className="voice-player">
      <button className="voice-play-btn" onClick={togglePlay} title={playing ? 'Pause' : 'Play'}>
        {playing ? <Pause size={18} fill="#fff" /> : <Play size={18} fill="#fff" style={{ marginLeft: 2 }} />}
      </button>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
        <div className="voice-bars" onClick={handleSeek}>
          {bars.map((h, idx) => {
            const barRatio = idx / bars.length;
            const played = barRatio <= progress;
            return (
              <div
                key={idx}
                className={`voice-bar ${played ? 'played' : ''}`}
                style={{ height: `${Math.max(20, h)}%` }}
              />
            );
          })}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-secondary)' }}>
          <span>{formatDuration(currentSec)}</span>
          <button
            onClick={cycleSpeed}
            style={{
              fontSize: 10.5,
              fontWeight: 600,
              padding: '1px 5px',
              borderRadius: 6,
              background: 'rgba(255,255,255,0.1)',
              color: 'var(--text-primary)',
            }}
          >
            {speed}x
          </button>
        </div>
      </div>
    </div>
  );
};
