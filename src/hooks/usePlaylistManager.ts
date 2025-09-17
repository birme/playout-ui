import { useState, useCallback, useEffect } from 'react';
import { Playlist, PlaylistItem, ScheduleEntry } from '../types';
import { getCurrentDateTime } from '../utils/timeUtils';
import { playlistService } from '../services/playlistService';
import { browserCouchDBService, type DatabaseConfig } from '../services/couchdbBrowser';

export const usePlaylistManager = () => {
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [schedules, setSchedules] = useState<ScheduleEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [connectionType, setConnectionType] = useState<'database' | 'localStorage' | 'none'>('none');

  // Load data from persistence layer on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        const [loadedPlaylists, loadedSchedules] = await Promise.all([
          playlistService.getAllPlaylists(),
          playlistService.getAllSchedules()
        ]);
        
        setPlaylists(loadedPlaylists);
        setSchedules(loadedSchedules);
        setConnectionType(playlistService.getConnectionType());
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  const createPlaylist = useCallback(async (name: string, description?: string): Promise<Playlist> => {
    const newPlaylist: Playlist = {
      id: crypto.randomUUID(),
      name,
      description,
      items: [],
      isActive: false,
      startDate: getCurrentDateTime(),
      loop: false,
      createdAt: getCurrentDateTime(),
      updatedAt: getCurrentDateTime(),
    };
    
    try {
      const savedPlaylist = await playlistService.createPlaylist(newPlaylist);
      setPlaylists(prev => [...prev, savedPlaylist]);
      return savedPlaylist;
    } catch (error) {
      console.error('Error creating playlist:', error);
      // Fall back to local state only
      setPlaylists(prev => [...prev, newPlaylist]);
      return newPlaylist;
    }
  }, []);

  const updatePlaylist = useCallback(async (id: string, updates: Partial<Playlist>) => {
    const playlist = playlists.find(p => p.id === id);
    if (!playlist) return;

    const updatedPlaylist = { ...playlist, ...updates, updatedAt: getCurrentDateTime() };
    
    try {
      await playlistService.updatePlaylist(updatedPlaylist);
      setPlaylists(prev => prev.map(p => 
        p.id === id ? updatedPlaylist : p
      ));
    } catch (error) {
      console.error('Error updating playlist:', error);
      // Fall back to local state only
      setPlaylists(prev => prev.map(p => 
        p.id === id ? updatedPlaylist : p
      ));
    }
  }, [playlists]);

  const deletePlaylist = useCallback(async (id: string) => {
    try {
      await playlistService.deletePlaylist(id);
      setPlaylists(prev => prev.filter(playlist => playlist.id !== id));
      setSchedules(prev => prev.filter(schedule => schedule.playlistId !== id));
    } catch (error) {
      console.error('Error deleting playlist:', error);
      // Fall back to local state only
      setPlaylists(prev => prev.filter(playlist => playlist.id !== id));
      setSchedules(prev => prev.filter(schedule => schedule.playlistId !== id));
    }
  }, []);

  const addPlaylistItem = useCallback(async (playlistId: string, item: Omit<PlaylistItem, 'id'>) => {
    const newItem: PlaylistItem = {
      ...item,
      id: crypto.randomUUID(),
    };

    const playlist = playlists.find(p => p.id === playlistId);
    if (!playlist) return;

    const updatedPlaylist = {
      ...playlist,
      items: [...playlist.items, newItem],
      updatedAt: getCurrentDateTime()
    };

    try {
      await playlistService.updatePlaylist(updatedPlaylist);
      setPlaylists(prev => prev.map(p => 
        p.id === playlistId ? updatedPlaylist : p
      ));
    } catch (error) {
      console.error('Error adding playlist item:', error);
      // Fall back to local state only
      setPlaylists(prev => prev.map(p => 
        p.id === playlistId ? updatedPlaylist : p
      ));
    }
  }, [playlists]);

  const updatePlaylistItem = useCallback((playlistId: string, itemId: string, updates: Partial<PlaylistItem>) => {
    setPlaylists(prev => prev.map(playlist => 
      playlist.id === playlistId
        ? {
            ...playlist,
            items: playlist.items.map(item => 
              item.id === itemId ? { ...item, ...updates } : item
            ),
            updatedAt: getCurrentDateTime()
          }
        : playlist
    ));
  }, []);

  const deletePlaylistItem = useCallback((playlistId: string, itemId: string) => {
    setPlaylists(prev => prev.map(playlist => 
      playlist.id === playlistId
        ? {
            ...playlist,
            items: playlist.items.filter(item => item.id !== itemId),
            updatedAt: getCurrentDateTime()
          }
        : playlist
    ));
  }, []);

  const reorderPlaylistItems = useCallback((playlistId: string, startIndex: number, endIndex: number) => {
    setPlaylists(prev => prev.map(playlist => {
      if (playlist.id !== playlistId) return playlist;
      
      const items = [...playlist.items];
      const [removed] = items.splice(startIndex, 1);
      items.splice(endIndex, 0, removed);
      
      return {
        ...playlist,
        items,
        updatedAt: getCurrentDateTime()
      };
    }));
  }, []);

  const createSchedule = useCallback((schedule: Omit<ScheduleEntry, 'id'>) => {
    const newSchedule: ScheduleEntry = {
      ...schedule,
      id: crypto.randomUUID(),
    };
    
    setSchedules(prev => [...prev, newSchedule]);
    return newSchedule;
  }, []);

  const updateSchedule = useCallback((id: string, updates: Partial<ScheduleEntry>) => {
    setSchedules(prev => prev.map(schedule => 
      schedule.id === id ? { ...schedule, ...updates } : schedule
    ));
  }, []);

  const deleteSchedule = useCallback((id: string) => {
    setSchedules(prev => prev.filter(schedule => schedule.id !== id));
  }, []);

  const getActivePlaylist = useCallback(() => {
    return playlists.find(playlist => playlist.isActive) || null;
  }, [playlists]);

  const updateDatabaseConfig = useCallback(async (config: DatabaseConfig) => {
    try {
      browserCouchDBService.updateConfiguration(config);
      
      // Test the new connection and update state
      const isConnected = await browserCouchDBService.testConnection();
      if (isConnected) {
        setConnectionType('database');
        console.log('Database configuration updated successfully');
        
        // Reload data with new configuration
        const [loadedPlaylists, loadedSchedules] = await Promise.all([
          playlistService.getAllPlaylists(),
          playlistService.getAllSchedules()
        ]);
        
        setPlaylists(loadedPlaylists);
        setSchedules(loadedSchedules);
      } else {
        setConnectionType(playlistService.getConnectionType());
        console.warn('Database connection test failed after configuration update');
      }
    } catch (error) {
      console.error('Error updating database configuration:', error);
      setConnectionType(playlistService.getConnectionType());
    }
  }, []);

  return {
    playlists,
    schedules,
    isLoading,
    connectionType,
    createPlaylist,
    updatePlaylist,
    deletePlaylist,
    addPlaylistItem,
    updatePlaylistItem,
    deletePlaylistItem,
    reorderPlaylistItems,
    createSchedule,
    updateSchedule,
    deleteSchedule,
    getActivePlaylist,
    updateDatabaseConfig,
  };
};