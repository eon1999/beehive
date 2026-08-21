/**
 * Shared utility functions to avoid duplication across components
 */

/**
 * Get the color for an event category
 */
export function getCategoryColor(category: string | null): string {
  switch (category) {
    case "Environment":
      return "#5B8C5A";
    case "Community":
      return "#8E6BAE";
    case "Education":
      return "#3E6E8E";
    case "Health":
      return "#B15C6B";
    default:
      return "#5B8C5A";
  }
}

/**
 * Format a date as a relative time string (e.g., "2h ago", "3d ago")
 */
export function formatRelativeTime(date: Date): string {
  const diff = Date.now() - date.getTime();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor(diff / (1000 * 60));

  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

/**
 * Format a date as a short label (e.g., "Mon, Jan 15")
 */
export function formatDateLabel(date: Date): string {
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

/**
 * Format a date as a time string (e.g., "2:30 PM")
 */
export function formatTime(date: Date): string {
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}