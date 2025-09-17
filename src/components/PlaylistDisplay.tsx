import React from 'react';
import { Play, Pause, SkipForward, Clock } from 'lucide-react';
import { PlaylistStatus } from '../types';
import { formatTime } from '../utils/timeUtils';

interface PlaylistDisplayProps {
  status: PlaylistStatus;
  onStart: () => void;
  onStop: () => void;
  onNext: () => void;
}

export const PlaylistDisplay: React.FC<PlaylistDisplayProps> = ({
  status,
  onStart,
  onStop,
  onNext,
}) => {
  const progressPercentage = status.playlistProgress;

  return (
    <div className="playlist-display">
      <div className="current-item-section">
        <h2>Currently Playing</h2>
        {status.currentItem ? (
          <div className="current-item">
            <h3>{status.currentItem.title}</h3>
            {status.currentItem.content && (
              <p className="item-description">{status.currentItem.content}</p>
            )}
            <div className="item-timing">
              <span className="time-remaining">
                <Clock size={16} />
                {formatTime(status.timeRemaining)} remaining
              </span>
              <span className="item-duration">
                Duration: {formatTime(status.currentItem.duration)}
              </span>
            </div>
          </div>
        ) : (
          <div className="no-item">
            <p>No playlist currently active</p>
          </div>
        )}
      </div>

      <div className="next-item-section">
        <h3>Up Next</h3>
        {status.nextItem ? (
          <div className="next-item">
            <h4>{status.nextItem.title}</h4>
            <span className="next-duration">
              {formatTime(status.nextItem.duration)}
            </span>
          </div>
        ) : (
          <p>No upcoming items</p>
        )}
      </div>

      <div className="progress-section">
        <div className="progress-bar">
          <div 
            className="progress-fill" 
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
        <div className="progress-info">
          <span>Playlist Progress: {progressPercentage.toFixed(1)}%</span>
          <span>Total Elapsed: {formatTime(status.totalElapsed)}</span>
        </div>
      </div>

      <div className="controls">
        {status.isPlaying ? (
          <button onClick={onStop} className="control-btn stop-btn">
            <Pause size={20} />
            Stop
          </button>
        ) : (
          <button onClick={onStart} className="control-btn play-btn">
            <Play size={20} />
            Start
          </button>
        )}
        
        <button 
          onClick={onNext} 
          disabled={!status.isPlaying}
          className="control-btn next-btn"
        >
          <SkipForward size={20} />
          Next
        </button>
      </div>
    </div>
  );
};