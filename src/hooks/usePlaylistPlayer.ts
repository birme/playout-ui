import { useState, useEffect, useCallback, useRef } from 'react';
import { Playlist, PlaylistStatus } from '../types';
import { getCurrentDateTime } from '../utils/timeUtils';

export const usePlaylistPlayer = (playlist: Playlist | null) => {
  const [status, setStatus] = useState<PlaylistStatus>({
    currentItemIndex: 0,
    currentItem: null,
    nextItem: null,
    isPlaying: false,
    timeRemaining: 0,
    totalElapsed: 0,
    playlistProgress: 0,
  });

  const intervalRef = useRef<number | null>(null);
  const playlistStartTimeRef = useRef<string | null>(null);
  const itemStartTimeRef = useRef<string | null>(null);

  const startPlaylist = useCallback(() => {
    if (!playlist || playlist.items.length === 0) return;

    playlistStartTimeRef.current = getCurrentDateTime();
    itemStartTimeRef.current = getCurrentDateTime();
    
    setStatus(prev => ({
      ...prev,
      isPlaying: true,
      currentItemIndex: 0,
      currentItem: playlist.items[0],
      nextItem: playlist.items[1] || null,
      timeRemaining: playlist.items[0].duration,
      totalElapsed: 0,
      playlistProgress: 0,
    }));
  }, [playlist]);

  const stopPlaylist = useCallback(() => {
    setStatus(prev => ({
      ...prev,
      isPlaying: false,
      currentItem: null,
      nextItem: null,
      timeRemaining: 0,
    }));
    
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const nextItem = useCallback(() => {
    if (!playlist || !status.isPlaying) return;

    const nextIndex = status.currentItemIndex + 1;
    
    if (nextIndex >= playlist.items.length) {
      if (playlist.loop) {
        setStatus(prev => ({
          ...prev,
          currentItemIndex: 0,
          currentItem: playlist.items[0],
          nextItem: playlist.items[1] || null,
          timeRemaining: playlist.items[0].duration,
        }));
        itemStartTimeRef.current = getCurrentDateTime();
      } else {
        stopPlaylist();
      }
    } else {
      const currentItem = playlist.items[nextIndex];
      const nextItemInQueue = playlist.items[nextIndex + 1] || null;
      
      setStatus(prev => ({
        ...prev,
        currentItemIndex: nextIndex,
        currentItem,
        nextItem: nextItemInQueue,
        timeRemaining: currentItem.duration,
      }));
      itemStartTimeRef.current = getCurrentDateTime();
    }
  }, [playlist, status.currentItemIndex, status.isPlaying, stopPlaylist]);

  const calculateProgress = useCallback(() => {
    if (!playlist || playlist.items.length === 0) return 0;
    
    const totalDuration = playlist.items.reduce((sum, item) => sum + item.duration, 0);
    const completedDuration = playlist.items
      .slice(0, status.currentItemIndex)
      .reduce((sum, item) => sum + item.duration, 0);
    
    const currentItemElapsed = status.currentItem 
      ? status.currentItem.duration - status.timeRemaining 
      : 0;
    
    return ((completedDuration + currentItemElapsed) / totalDuration) * 100;
  }, [playlist, status.currentItemIndex, status.timeRemaining, status.currentItem]);

  useEffect(() => {
    if (!status.isPlaying || !status.currentItem) {
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    intervalRef.current = window.setInterval(() => {
      setStatus(prev => {
        const newTimeRemaining = Math.max(0, prev.timeRemaining - 1);
        const newTotalElapsed = prev.totalElapsed + 1;
        const newProgress = calculateProgress();

        if (newTimeRemaining === 0) {
          setTimeout(nextItem, 100);
        }

        return {
          ...prev,
          timeRemaining: newTimeRemaining,
          totalElapsed: newTotalElapsed,
          playlistProgress: newProgress,
        };
      });
    }, 1000);

    return () => {
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [status.isPlaying, status.currentItem, nextItem, calculateProgress]);

  const jumpToItem = useCallback((itemIndex: number) => {
    if (!playlist || itemIndex < 0 || itemIndex >= playlist.items.length) return;

    const item = playlist.items[itemIndex];
    const nextItemInQueue = playlist.items[itemIndex + 1] || null;
    
    setStatus(prev => ({
      ...prev,
      currentItemIndex: itemIndex,
      currentItem: item,
      nextItem: nextItemInQueue,
      timeRemaining: item.duration,
    }));
    
    itemStartTimeRef.current = getCurrentDateTime();
  }, [playlist]);

  return {
    status,
    startPlaylist,
    stopPlaylist,
    nextItem,
    jumpToItem,
  };
};