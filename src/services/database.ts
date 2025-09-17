import nano, { DocumentScope, MaybeDocument } from 'nano';
import { Playlist, ScheduleEntry } from '../types';

export interface PlaylistDocument extends Playlist, MaybeDocument {
  type: 'playlist';
}

export interface ScheduleDocument extends ScheduleEntry, MaybeDocument {
  type: 'schedule';
}

class DatabaseService {
  private db!: DocumentScope<any>;
  private isConnected = false;

  constructor() {
    this.initializeDatabase();
  }

  private initializeDatabase() {
    try {
      const couchUrl = import.meta.env.VITE_COUCHDB_URL;
      const dbName = import.meta.env.VITE_COUCHDB_DATABASE;
      const username = import.meta.env.VITE_COUCHDB_USERNAME;
      const password = import.meta.env.VITE_COUCHDB_PASSWORD;

      if (!couchUrl || !dbName || !username || !password) {
        console.warn('CouchDB environment variables not configured, using local storage fallback');
        this.isConnected = false;
        return;
      }

      // Try to connect to CouchDB
      const couchConnection = nano(`${couchUrl.replace('://', `://${username}:${password}@`)}`);
      this.db = couchConnection.db.use(dbName);
      this.isConnected = true;
      
      console.log('CouchDB client initialized - will test connection on first operation');
    } catch (error) {
      console.error('Failed to connect to CouchDB:', error);
      this.isConnected = false;
    }
  }

  async createPlaylist(playlist: Playlist): Promise<Playlist> {
    if (!this.isConnected) {
      throw new Error('Database not connected');
    }

    try {
      const doc: PlaylistDocument = {
        ...playlist,
        type: 'playlist'
      };

      const response = await this.db.insert(doc, playlist.id);
      return {
        ...playlist,
        _id: response.id,
        _rev: response.rev
      } as Playlist;
    } catch (error) {
      console.error('Error creating playlist:', error);
      throw error;
    }
  }

  async updatePlaylist(playlist: Playlist): Promise<Playlist> {
    if (!this.isConnected) {
      throw new Error('Database not connected');
    }

    try {
      const doc: PlaylistDocument = {
        ...playlist,
        type: 'playlist'
      };

      const response = await this.db.insert(doc, playlist.id);
      return {
        ...playlist,
        _id: response.id,
        _rev: response.rev
      } as Playlist;
    } catch (error) {
      console.error('Error updating playlist:', error);
      throw error;
    }
  }

  async deletePlaylist(id: string): Promise<void> {
    if (!this.isConnected) {
      throw new Error('Database not connected');
    }

    try {
      const doc = await this.db.get(id);
      await this.db.destroy(id, doc._rev);
    } catch (error) {
      console.error('Error deleting playlist:', error);
      throw error;
    }
  }

  async getPlaylist(id: string): Promise<Playlist | null> {
    if (!this.isConnected) {
      throw new Error('Database not connected');
    }

    try {
      const doc = await this.db.get(id) as PlaylistDocument;
      if (doc.type !== 'playlist') {
        return null;
      }
      
      const { type, ...playlist } = doc;
      return playlist as Playlist;
    } catch (error) {
      if ((error as any).statusCode === 404) {
        return null;
      }
      console.error('Error getting playlist:', error);
      throw error;
    }
  }

  async getAllPlaylists(): Promise<Playlist[]> {
    if (!this.isConnected) {
      throw new Error('Database not connected');
    }

    try {
      const response = await this.db.view('playlists', 'all', {
        include_docs: true
      });

      return response.rows
        .filter(row => row.doc?.type === 'playlist')
        .map(row => {
          const { type, ...playlist } = row.doc as PlaylistDocument;
          return playlist as Playlist;
        });
    } catch (error) {
      // If view doesn't exist, fall back to _all_docs
      try {
        const response = await this.db.list({ include_docs: true });
        return response.rows
          .filter(row => row.doc?.type === 'playlist')
          .map(row => {
            const { type, ...playlist } = row.doc as PlaylistDocument;
            return playlist as Playlist;
          });
      } catch (fallbackError) {
        console.error('Error getting all playlists:', fallbackError);
        throw fallbackError;
      }
    }
  }

  async createSchedule(schedule: ScheduleEntry): Promise<ScheduleEntry> {
    if (!this.isConnected) {
      throw new Error('Database not connected');
    }

    try {
      const doc: ScheduleDocument = {
        ...schedule,
        type: 'schedule'
      };

      const response = await this.db.insert(doc, schedule.id);
      return {
        ...schedule,
        _id: response.id,
        _rev: response.rev
      } as ScheduleEntry;
    } catch (error) {
      console.error('Error creating schedule:', error);
      throw error;
    }
  }

  async getAllSchedules(): Promise<ScheduleEntry[]> {
    if (!this.isConnected) {
      throw new Error('Database not connected');
    }

    try {
      const response = await this.db.list({ include_docs: true });
      return response.rows
        .filter(row => row.doc?.type === 'schedule')
        .map(row => {
          const { type, ...schedule } = row.doc as ScheduleDocument;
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
      await this.db.info();
      return true;
    } catch (error) {
      console.error('Database connection test failed:', error);
      return false;
    }
  }
}

export const databaseService = new DatabaseService();