import { v4 as uuidv4 } from 'uuid';

/**
 * Generates a unique identifier.
 * Uses uuid v4 if available, otherwise falls back to a timestamp-based random string.
 */
export const generateId = (): string => {
  try {
    return uuidv4();
  } catch (error) {
    // Fallback if crypto is not available in the environment
    return Date.now().toString(36) + Math.random().toString(36).substring(2);
  }
};

/**
 * Formats milliseconds into a readable time string (MM:SS or HH:MM:SS).
 */
export const formatDuration = (milliseconds: number): string => {
  if (!milliseconds || milliseconds < 0) return '00:00';

  const totalSeconds = Math.floor(milliseconds / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (num: number) => num.toString().padStart(2, '0');

  if (hours > 0) {
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }
  return `${pad(minutes)}:${pad(seconds)}`;
};

/**
 * Validates if a string is a valid URL.
 */
export const isValidUrl = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch (_) {
    // Fallback regex for React Native where URL might not be fully polyfilled or strict
    const pattern = new RegExp(
      '^(https?:\\/\\/)?' + // protocol
        '((([a-z\\d]([a-z\\d-]*[a-z\\d])*)\\.)+[a-z]{2,}|' + // domain name
        '((\\d{1,3}\\.){3}\\d{1,3}))' + // OR ip (v4) address
        '(\\:\\d+)?(\\/[-a-z\\d%_.~+]*)*' + // port and path
        '(\\?[;&a-z\\d%_.~+=-]*)?' + // query string
        '(\\#[-a-z\\d_]*)?$',
      'i'
    );
    return !!pattern.test(url);
  }
};

/**
 * Formats a date string into a localized readable format.
 */
export const formatDate = (dateString: string, locale: string = 'en-US'): string => {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
};

/**
 * Checks if a video is considered "finished" based on position and duration.
 * Threshold is 90%.
 */
export const isVideoFinished = (position: number, duration: number): boolean => {
  if (duration <= 0) return false;
  return position / duration >= 0.90;
};
