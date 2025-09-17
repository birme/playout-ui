import { Playlist } from '../types';
import { getCurrentDateTime } from '../utils/timeUtils';

export const createSamplePlaylist = (): Playlist => ({
  id: 'sample-playlist-1',
  name: 'Morning Show',
  description: 'A sample morning show playlist with various segments',
  items: [
    {
      id: 'item-1',
      title: 'Opening Music',
      duration: 180, // 3 minutes
      content: 'Upbeat music to start the show',
      type: 'audio'
    },
    {
      id: 'item-2', 
      title: 'Welcome Message',
      duration: 120, // 2 minutes
      content: 'Host welcome and show introduction',
      type: 'text'
    },
    {
      id: 'item-3',
      title: 'News Segment',
      duration: 300, // 5 minutes
      content: 'Latest news and updates',
      type: 'video'
    },
    {
      id: 'item-4',
      title: 'Commercial Break',
      duration: 90, // 1.5 minutes
      content: 'Advertisement break',
      type: 'break'
    },
    {
      id: 'item-5',
      title: 'Weather Report',
      duration: 180, // 3 minutes
      content: 'Current weather conditions and forecast',
      type: 'video'
    },
    {
      id: 'item-6',
      title: 'Feature Story',
      duration: 420, // 7 minutes
      content: 'In-depth feature story of the day',
      type: 'video'
    },
    {
      id: 'item-7',
      title: 'Closing Music',
      duration: 120, // 2 minutes
      content: 'Outro music and credits',
      type: 'audio'
    }
  ],
  isActive: false,
  startDate: getCurrentDateTime(),
  loop: true,
  createdAt: getCurrentDateTime(),
  updatedAt: getCurrentDateTime()
});