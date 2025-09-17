import { Playlist, ScheduleEntry } from '../types';

export interface CouchDBDocument {
  _id?: string;
  _rev?: string;
  type: string;
}

export interface PlaylistDocument extends Playlist, CouchDBDocument {
  type: 'playlist';
}

export interface ScheduleDocument extends ScheduleEntry, CouchDBDocument {
  type: 'schedule';
}

export interface DatabaseConfig {
  url: string;
  database: string;
  username: string;
  password: string;
}

class BrowserCouchDBService {
  private baseUrl: string = '';
  private database: string = '';
  private auth: string = '';
  private isConnected = false;

  constructor() {
    this.initializeConnection();
  }

  private initializeConnection() {
    try {
      // Check for runtime environment configuration first (Docker)
      const windowEnv = (window as any).ENV;
      const couchUrl = windowEnv?.VITE_COUCHDB_URL || import.meta.env.VITE_COUCHDB_URL;
      const dbName = windowEnv?.VITE_COUCHDB_DATABASE || import.meta.env.VITE_COUCHDB_DATABASE;
      const username = windowEnv?.VITE_COUCHDB_USERNAME || import.meta.env.VITE_COUCHDB_USERNAME;
      const password = windowEnv?.VITE_COUCHDB_PASSWORD || import.meta.env.VITE_COUCHDB_PASSWORD;

      if (!couchUrl || !dbName || !username || !password) {
        console.warn('CouchDB environment variables not configured');
        return;
      }

      this.updateConfiguration({
        url: couchUrl,
        database: dbName,
        username,
        password
      });
      
      console.log('Browser CouchDB client initialized for:', this.baseUrl);
    } catch (error) {
      console.error('Failed to initialize CouchDB client:', error);
      this.isConnected = false;
    }
  }

  updateConfiguration(config: DatabaseConfig) {
    try {
      if (!config.url || !config.database || !config.username || !config.password) {
        console.warn('Incomplete database configuration provided');
        this.isConnected = false;
        return;
      }

      this.baseUrl = config.url;
      this.database = config.database;
      this.auth = btoa(`${config.username}:${config.password}`);
      this.isConnected = true;
      
      console.log('CouchDB configuration updated for:', this.baseUrl);
    } catch (error) {
      console.error('Failed to update CouchDB configuration:', error);
      this.isConnected = false;
    }
  }

  private async request(method: string, path: string, body?: any): Promise<any> {
    if (!this.isConnected) {
      throw new Error('CouchDB client not connected');
    }

    const url = `${this.baseUrl}/${this.database}${path}`;
    
    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Basic ${this.auth}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: body ? JSON.stringify(body) : undefined,
      });

      if (!response.ok) {
        if (response.status === 404) {
          return null;
        }
        throw new Error(`CouchDB request failed: ${response.status} ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('CouchDB request error:', error);
      throw error;
    }
  }

  async createPlaylist(playlist: Playlist): Promise<Playlist> {
    const doc: PlaylistDocument = {
      ...playlist,
      type: 'playlist'
    };

    const response = await this.request('PUT', `/${playlist.id}`, doc);
    return {
      ...playlist,
      _id: response.id,
      _rev: response.rev
    } as Playlist;
  }

  async updatePlaylist(playlist: Playlist): Promise<Playlist> {
    const doc: PlaylistDocument = {
      ...playlist,
      type: 'playlist'
    };

    const response = await this.request('PUT', `/${playlist.id}`, doc);
    return {
      ...playlist,
      _id: response.id,
      _rev: response.rev
    } as Playlist;
  }

  async deletePlaylist(id: string): Promise<void> {
    const doc = await this.request('GET', `/${id}`);
    if (doc) {
      await this.request('DELETE', `/${id}?rev=${doc._rev}`);
    }
  }

  async getPlaylist(id: string): Promise<Playlist | null> {
    const doc = await this.request('GET', `/${id}`);
    if (!doc || doc.type !== 'playlist') {
      return null;
    }
    
    const { type, _id, _rev, ...playlist } = doc;
    return playlist as Playlist;
  }

  async getAllPlaylists(): Promise<Playlist[]> {
    try {
      const response = await this.request('GET', '/_all_docs?include_docs=true');
      
      return response.rows
        .filter((row: any) => row.doc?.type === 'playlist')
        .map((row: any) => {
          const { type, _id, _rev, ...playlist } = row.doc;
          return playlist as Playlist;
        });
    } catch (error) {
      console.error('Error getting all playlists:', error);
      throw error;
    }
  }

  async createSchedule(schedule: ScheduleEntry): Promise<ScheduleEntry> {
    const doc: ScheduleDocument = {
      ...schedule,
      type: 'schedule'
    };

    const response = await this.request('PUT', `/${schedule.id}`, doc);
    return {
      ...schedule,
      _id: response.id,
      _rev: response.rev
    } as ScheduleEntry;
  }

  async getAllSchedules(): Promise<ScheduleEntry[]> {
    try {
      const response = await this.request('GET', '/_all_docs?include_docs=true');
      
      return response.rows
        .filter((row: any) => row.doc?.type === 'schedule')
        .map((row: any) => {
          const { type, _id, _rev, ...schedule } = row.doc;
          return schedule as ScheduleEntry;
        });
    } catch (error) {
      console.error('Error getting all schedules:', error);
      throw error;
    }
  }

  isConnectionActive(): boolean {
    return this.isConnected;
  }

  async testConnection(): Promise<boolean> {
    if (!this.isConnected) {
      return false;
    }

    try {
      await this.request('GET', '');
      return true;
    } catch (error) {
      console.error('Database connection test failed:', error);
      return false;
    }
  }
}

export const browserCouchDBService = new BrowserCouchDBService();