import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

dayjs.extend(duration);
dayjs.extend(utc);
dayjs.extend(timezone);

export const formatTime = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  
  if (hours > 0) {
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

export const parseTimeString = (timeString: string): number => {
  const parts = timeString.split(':').map(Number);
  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  } else if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  }
  return 0;
};

export const getCurrentTime = (): string => {
  return dayjs().format('HH:mm:ss');
};

export const getCurrentDateTime = (): string => {
  return dayjs().toISOString();
};

export const isTimeInRange = (time: string, startTime: string, endTime: string): boolean => {
  const current = dayjs(time);
  const start = dayjs(startTime);
  const end = dayjs(endTime);
  
  return current.isAfter(start) && current.isBefore(end);
};

export const calculateTimeRemaining = (endTime: string): number => {
  const now = dayjs();
  const end = dayjs(endTime);
  return Math.max(0, end.diff(now, 'second'));
};

export const addSecondsToTime = (timeString: string, seconds: number): string => {
  return dayjs(timeString).add(seconds, 'second').toISOString();
};