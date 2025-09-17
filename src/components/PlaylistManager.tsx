import React, { useState } from 'react';
import { Plus, Edit, Trash2, Play, Clock } from 'lucide-react';
import { Playlist, PlaylistItem } from '../types';
import { formatTime } from '../utils/timeUtils';

interface PlaylistManagerProps {
  playlists: Playlist[];
  activePlaylist: Playlist | null;
  onCreatePlaylist: (name: string, description?: string) => void;
  onUpdatePlaylist: (id: string, updates: Partial<Playlist>) => void;
  onDeletePlaylist: (id: string) => void;
  onAddItem: (playlistId: string, item: Omit<PlaylistItem, 'id'>) => void;
  onDeleteItem: (playlistId: string, itemId: string) => void;
  onSetActive: (playlistId: string) => void;
}

export const PlaylistManager: React.FC<PlaylistManagerProps> = ({
  playlists,
  onCreatePlaylist,
  onDeletePlaylist,
  onAddItem,
  onDeleteItem,
  onSetActive,
}) => {
  const [isCreating, setIsCreating] = useState(false);
  const [addingItemTo, setAddingItemTo] = useState<string | null>(null);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [newPlaylistDescription, setNewPlaylistDescription] = useState('');
  const [newItemTitle, setNewItemTitle] = useState('');
  const [newItemDuration, setNewItemDuration] = useState('');
  const [newItemContent, setNewItemContent] = useState('');

  const handleCreatePlaylist = async () => {
    if (newPlaylistName.trim()) {
      try {
        await onCreatePlaylist(newPlaylistName.trim(), newPlaylistDescription.trim() || undefined);
        setNewPlaylistName('');
        setNewPlaylistDescription('');
        setIsCreating(false);
      } catch (error) {
        console.error('Error creating playlist:', error);
      }
    }
  };

  const handleAddItem = async (playlistId: string) => {
    if (newItemTitle.trim() && newItemDuration) {
      try {
        const durationSeconds = parseInt(newItemDuration) * 60; // Convert minutes to seconds
        await onAddItem(playlistId, {
          title: newItemTitle.trim(),
          duration: durationSeconds,
          content: newItemContent.trim() || undefined,
          type: 'video'
        });
        setNewItemTitle('');
        setNewItemDuration('');
        setNewItemContent('');
        setAddingItemTo(null);
      } catch (error) {
        console.error('Error adding playlist item:', error);
      }
    }
  };

  const getTotalDuration = (playlist: Playlist) => {
    return playlist.items.reduce((total, item) => total + item.duration, 0);
  };

  return (
    <div className="playlist-manager">
      <div className="manager-header">
        <h2>Playlist Manager</h2>
        <button 
          onClick={() => setIsCreating(true)}
          className="btn-primary"
        >
          <Plus size={16} />
          Create Playlist
        </button>
      </div>

      {isCreating && (
        <div className="create-form">
          <input
            type="text"
            placeholder="Playlist name"
            value={newPlaylistName}
            onChange={(e) => setNewPlaylistName(e.target.value)}
          />
          <textarea
            placeholder="Description (optional)"
            value={newPlaylistDescription}
            onChange={(e) => setNewPlaylistDescription(e.target.value)}
          />
          <div className="form-actions">
            <button onClick={handleCreatePlaylist} className="btn-primary">
              Create
            </button>
            <button onClick={() => setIsCreating(false)} className="btn-secondary">
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="playlists-list">
        {playlists.map((playlist) => (
          <div 
            key={playlist.id} 
            className={`playlist-card ${playlist.isActive ? 'active' : ''}`}
          >
            <div className="playlist-header">
              <div className="playlist-info">
                <h3>{playlist.name}</h3>
                {playlist.description && <p>{playlist.description}</p>}
                <div className="playlist-stats">
                  <span>{playlist.items.length} items</span>
                  <span><Clock size={14} /> {formatTime(getTotalDuration(playlist))}</span>
                </div>
              </div>
              <div className="playlist-actions">
                <button 
                  onClick={() => onSetActive(playlist.id)}
                  className={`btn-icon ${playlist.isActive ? 'active' : ''}`}
                  title="Set as active playlist"
                >
                  <Play size={16} />
                </button>
                <button 
                  onClick={() => {/* TODO: Implement edit functionality */}}
                  className="btn-icon"
                  title="Edit playlist"
                >
                  <Edit size={16} />
                </button>
                <button 
                  onClick={() => onDeletePlaylist(playlist.id)}
                  className="btn-icon danger"
                  title="Delete playlist"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            <div className="playlist-items">
              {playlist.items.map((item, index) => (
                <div key={item.id} className="playlist-item">
                  <span className="item-index">{index + 1}.</span>
                  <div className="item-content">
                    <span className="item-title">{item.title}</span>
                    <span className="item-duration">{formatTime(item.duration)}</span>
                  </div>
                  <button 
                    onClick={() => onDeleteItem(playlist.id, item.id)}
                    className="btn-icon danger small"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
              
              {addingItemTo === playlist.id ? (
                <div className="add-item-form">
                  <input
                    type="text"
                    placeholder="Item title"
                    value={newItemTitle}
                    onChange={(e) => setNewItemTitle(e.target.value)}
                  />
                  <input
                    type="number"
                    placeholder="Duration (minutes)"
                    value={newItemDuration}
                    onChange={(e) => setNewItemDuration(e.target.value)}
                  />
                  <textarea
                    placeholder="Description (optional)"
                    value={newItemContent}
                    onChange={(e) => setNewItemContent(e.target.value)}
                  />
                  <div className="form-actions">
                    <button 
                      onClick={() => handleAddItem(playlist.id)}
                      className="btn-primary small"
                    >
                      Add
                    </button>
                    <button 
                      onClick={() => setAddingItemTo(null)}
                      className="btn-secondary small"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button 
                  onClick={() => setAddingItemTo(playlist.id)}
                  className="add-item-btn"
                >
                  <Plus size={14} />
                  Add Item
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};