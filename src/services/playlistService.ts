import { Playlist, ScheduleEntry } from '../types';
import { browserCouchDBService } from './couchdbBrowser';
import { localStorageService } from './localStorage';

interface PlaylistService {
  createPlaylist(playlist: Playlist): Promise<Playlist>;
  updatePlaylist(playlist: Playlist): Promise<Playlist>;
  deletePlaylist(id: string): Promise<void>;
  getPlaylist(id: string): Promise<Playlist | null>;
  getAllPlaylists(): Promise<Playlist[]>;
  createSchedule(schedule: ScheduleEntry): Promise<ScheduleEntry>;
  getAllSchedules(): Promise<ScheduleEntry[]>;
  isConnectionActive(): boolean;
  testConnection(): Promise<boolean>;
  getConnectionType(): 'database' | 'localStorage' | 'none';
}

class HybridPlaylistService implements PlaylistService {
  private service!: typeof browserCouchDBService | typeof localStorageService;
  private connectionType: 'database' | 'localStorage' | 'none' = 'none';

  constructor() {
    this.initializeService();
  }

  private async initializeService() {
    // Try database first
    if (browserCouchDBService.isConnectionActive()) {
      const dbConnected = await browserCouchDBService.testConnection();
      if (dbConnected) {
        this.service = browserCouchDBService;
        this.connectionType = 'database';
        console.log('Using CouchDB database for persistence');
        return;
      }
    }

    // Fall back to localStorage
    if (localStorageService.isConnectionActive()) {
      const localConnected = await localStorageService.testConnection();
      if (localConnected) {
        this.service = localStorageService;
        this.connectionType = 'localStorage';
        console.log('Using localStorage for persistence');
        return;
      }
    }

    console.warn('No persistence service available');
    this.connectionType = 'none';
  }

  async createPlaylist(playlist: Playlist): Promise<Playlist> {
    if (!this.service) {
      await this.initializeService();
    }
    
    if (!this.service) {
      throw new Error('No persistence service available');
    }

    return this.service.createPlaylist(playlist);
  }

  async updatePlaylist(playlist: Playlist): Promise<Playlist> {
    if (!this.service) {
      await this.initializeService();
    }
    
    if (!this.service) {
      throw new Error('No persistence service available');
    }

    return this.service.updatePlaylist(playlist);
  }

  async deletePlaylist(id: string): Promise<void> {
    if (!this.service) {
      await this.initializeService();
    }
    
    if (!this.service) {
      throw new Error('No persistence service available');
    }

    return this.service.deletePlaylist(id);
  }

  async getPlaylist(id: string): Promise<Playlist | null> {
    if (!this.service) {
      await this.initializeService();
    }
    
    if (!this.service) {
      return null;
    }

    return this.service.getPlaylist(id);
  }

  async getAllPlaylists(): Promise<Playlist[]> {
    if (!this.service) {
      await this.initializeService();
    }
    
    if (!this.service) {
      return [];
    }

    return this.service.getAllPlaylists();
  }

  async createSchedule(schedule: ScheduleEntry): Promise<ScheduleEntry> {
    if (!this.service) {
      await this.initializeService();
    }
    
    if (!this.service) {
      throw new Error('No persistence service available');
    }

    return this.service.createSchedule(schedule);
  }

  async getAllSchedules(): Promise<ScheduleEntry[]> {
    if (!this.service) {
      await this.initializeService();
    }
    
    if (!this.service) {
      return [];
    }

    return this.service.getAllSchedules();
  }

  isConnectionActive(): boolean {
    return this.service?.isConnectionActive() || false;
  }

  async testConnection(): Promise<boolean> {
    if (!this.service) {
      await this.initializeService();
    }
    
    if (!this.service) {
      return false;
    }

    return this.service.testConnection();
  }

  getConnectionType(): 'database' | 'localStorage' | 'none' {
    return this.connectionType;
  }
}

export const playlistService = new HybridPlaylistService();