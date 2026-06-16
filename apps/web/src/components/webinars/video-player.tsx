'use client';

import { useRef, useEffect, useCallback } from 'react';
import { apiClient } from '@/lib/api-client';

interface VideoPlayerProps {
  src: string;
  webinarId: string;
  viewerId?: string;
  duration?: number;
  onComplete?: () => void;
}

export function VideoPlayer({ src, webinarId, viewerId, duration, onComplete }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hasPlayedRef = useRef(false);
  const lastTrackedSecondRef = useRef(-1);
  const maxProgressSecondRef = useRef(0);
  const isCompleteRef = useRef(false);

  const record = useCallback(
    (eventType: string, payload?: Record<string, unknown>) => {
      apiClient.viewerEvents
        .record({ webinarId, viewerId, eventType, payload: payload ?? {} })
        .catch(() => {});
    },
    [webinarId, viewerId],
  );

  const handlePlay = useCallback(() => {
    if (!hasPlayedRef.current) {
      hasPlayedRef.current = true;
      record('PLAY');
    }
  }, [record]);

  const handlePause = useCallback(() => {
    const video = videoRef.current;
    if (!video || isCompleteRef.current) return;
    record('PAUSE', { currentTime: Math.floor(video.currentTime) });
  }, [record]);

  const handleTimeUpdate = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const currentSecond = Math.floor(video.currentTime);
    if (currentSecond !== lastTrackedSecondRef.current) {
      lastTrackedSecondRef.current = currentSecond;
      record('PROGRESS', { second: currentSecond });
      if (currentSecond > maxProgressSecondRef.current) {
        maxProgressSecondRef.current = currentSecond;
      }
    }
  }, [record]);

  const handleSeeked = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const seekedTo = Math.floor(video.currentTime);
    if (seekedTo < maxProgressSecondRef.current) {
      record('REWATCH', { seekedTo, previousMax: maxProgressSecondRef.current });
    }
  }, [record]);

  const handleEnded = useCallback(() => {
    isCompleteRef.current = true;
    record('COMPLETE');
    onComplete?.();
  }, [record, onComplete]);

  useEffect(() => {
    const handleDropOff = () => {
      if (!isCompleteRef.current && hasPlayedRef.current) {
        const totalSeconds = duration ?? videoRef.current?.duration ?? 0;
        const watchedSeconds = maxProgressSecondRef.current;
        record('DROP_OFF', {
          watchedSeconds,
          totalSeconds: Math.floor(totalSeconds),
          watchPercent: totalSeconds > 0 ? Math.round((watchedSeconds / totalSeconds) * 100) : 0,
        });
      }
    };
    window.addEventListener('pagehide', handleDropOff);
    return () => window.removeEventListener('pagehide', handleDropOff);
  }, [record, duration]);

  return (
    <div className="relative w-full overflow-hidden rounded-lg bg-black">
      <video
        ref={videoRef}
        src={src}
        preload="metadata"
        controls
        playsInline
        className="w-full"
        onPlay={handlePlay}
        onPause={handlePause}
        onTimeUpdate={handleTimeUpdate}
        onSeeked={handleSeeked}
        onEnded={handleEnded}
      />
    </div>
  );
}
