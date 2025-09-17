export interface PlaylistItem {
  id: string;
  title: string;
  duration: number; // Duration in seconds
  startTime?: string; // ISO time string or time format like "14:30:00"
  content?: string; // Description or content
  type?: 'video' | 'audio' | 'image' | 'text' | 'break';
}

export interface Playlist {
  id: string;
  name: string;
  description?: string;
  items: PlaylistItem[];
  isActive: boolean;
  startDate: string; // ISO date string
  endDate?: string; // Optional end date
  loop: boolean; // Whether to loop the playlist
  createdAt: string;
  updatedAt: string;
}

export interface PlaylistStatus {
  currentItemIndex: number;
  currentItem: PlaylistItem | null;
  nextItem: PlaylistItem | null;
  isPlaying: boolean;
  timeRemaining: number; // Seconds remaining in current item
  totalElapsed: number; // Total seconds elapsed in playlist
  playlistProgress: number; // Percentage complete (0-100)
}

export interface ScheduleEntry {
  id: string;
  playlistId: string;
  startTime: string; // ISO datetime string
  endTime?: string; // Optional end time
  repeatDaily?: boolean;
  repeatWeekly?: boolean;
  isActive: boolean;
}