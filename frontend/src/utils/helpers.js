import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/fr';

dayjs.extend(relativeTime);
dayjs.locale('fr');

/**
 * Format a timestamp for display in chat.
 */
export const formatMessageTime = (timestamp) => {
  return dayjs(timestamp).format('HH:mm');
};

/**
 * Format a date label for message groups.
 */
export const formatDateLabel = (timestamp) => {
  const date = dayjs(timestamp);
  const today = dayjs().startOf('day');
  const yesterday = dayjs().subtract(1, 'day').startOf('day');

  if (date.isAfter(today)) return "Aujourd'hui";
  if (date.isAfter(yesterday)) return 'Hier';
  return date.format('DD MMMM YYYY');
};

/**
 * Format relative time (e.g., "il y a 5 minutes").
 */
export const formatRelativeTime = (timestamp) => {
  return dayjs(timestamp).fromNow();
};

/**
 * Generate a consistent avatar color from username.
 */
export const getAvatarColor = (username) => {
  const colors = ['#6C63FF', '#FF6B9D', '#4CAF8C', '#FFB347', '#54C5EB', '#FF5B5B', '#A78BFA'];
  if (!username) return colors[0];
  let hash = 0;
  for (let i = 0; i < username.length; i++) {
    hash = (hash + username.charCodeAt(i)) % colors.length;
  }
  return colors[hash];
};

/**
 * Get initials from a full name.
 */
export const getInitials = (name) => {
  if (!name) return '?';
  const parts = name.trim().split(' ');
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
};

/**
 * Truncate long text with ellipsis.
 */
export const truncate = (text, maxLength = 50) => {
  if (!text || text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
};
