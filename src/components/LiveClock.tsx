import React, { useState, useEffect } from 'react';
import { getCurrentTime } from '../utils/timeUtils';

interface LiveClockProps {
  showSeconds?: boolean;
  format24h?: boolean;
  className?: string;
}

export const LiveClock: React.FC<LiveClockProps> = ({ 
  showSeconds = true, 
  format24h = true,
  className = '' 
}) => {
  const [currentTime, setCurrentTime] = useState(getCurrentTime());

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(getCurrentTime());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const formatDisplayTime = (time: string) => {
    if (!showSeconds) {
      return time.substring(0, 5); // Remove seconds
    }
    
    if (!format24h) {
      const [hours, minutes, seconds] = time.split(':');
      const hour12 = parseInt(hours) % 12 || 12;
      const ampm = parseInt(hours) >= 12 ? 'PM' : 'AM';
      return showSeconds 
        ? `${hour12}:${minutes}:${seconds} ${ampm}`
        : `${hour12}:${minutes} ${ampm}`;
    }
    
    return time;
  };

  return (
    <div className={`live-clock ${className}`}>
      <span className="time-display">{formatDisplayTime(currentTime)}</span>
    </div>
  );
};