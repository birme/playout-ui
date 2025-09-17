import { Playlist, ScheduleEntry } from '../types';

class LocalStorageService {
  private readonly PLAYLISTS_KEY = 'playout-ui-playlists';
  private readonly SCHEDULES_KEY = 'playout-ui-schedules';

  async createPlaylist(playlist: Playlist): Promise<Playlist> {
    const playlists = await this.getAllPlaylists();
    const updatedPlaylists = [...playlists, playlist];
    localStorage.setItem(this.PLAYLISTS_KEY, JSON.stringify(updatedPlaylists));
    return playlist;
  }

  async updatePlaylist(playlist: Playlist): Promise<Playlist> {
    const playlists = await this.getAllPlaylists();
    const updatedPlaylists = playlists.map(p => p.id === playlist.id ? playlist : p);
    localStorage.setItem(this.PLAYLISTS_KEY, JSON.stringify(updatedPlaylists));
    return playlist;
  }

  async deletePlaylist(id: string): Promise<void> {
    const playlists = await this.getAllPlaylists();
    const updatedPlaylists = playlists.filter(p => p.id !== id);
    localStorage.setItem(this.PLAYLISTS_KEY, JSON.stringify(updatedPlaylists));
  }

  async getPlaylist(id: string): Promise<Playlist | null> {
    const playlists = await this.getAllPlaylists();
    return playlists.find(p => p.id === id) || null;
  }

  async getAllPlaylists(): Promise<Playlist[]> {
    try {
      const stored = localStorage.getItem(this.PLAYLISTS_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error reading playlists from localStorage:', error);
      return [];
    }
  }

  async createSchedule(schedule: ScheduleEntry): Promise<ScheduleEntry> {
    const schedules = await this.getAllSchedules();
    const updatedSchedules = [...schedules, schedule];
    localStorage.setItem(this.SCHEDULES_KEY, JSON.stringify(updatedSchedules));
    return schedule;
  }

  async getAllSchedules(): Promise<ScheduleEntry[]> {
    try {
      const stored = localStorage.getItem(this.SCHEDULES_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error reading schedules from localStorage:', error);
      return [];
    }
  }

  isConnectionActive(): boolean {
    return typeof Storage !== 'undefined';
  }

  async testConnection(): Promise<boolean> {
    try {
      const testKey = 'playout-ui-test';
      localStorage.setItem(testKey, 'test');
      localStorage.removeItem(testKey);
      return true;
    } catch (error) {
      return false;
    }
  }
}

export const localStorageService = new LocalStorageService();