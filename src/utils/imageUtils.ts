import { API_URL } from "../config/api";

export const getAvatarUrl = (user: any): string => {
  if (user?.avatarUrl && !user?.avatarUrl.startsWith("/api/")) {
    return user.avatarUrl;
  }

  if (user?.avatarUrl && user?.avatarUrl.startsWith("/api/")) {
    return `${API_URL}${user.avatarUrl}`;
  }

  return "https://via.placeholder.com/100";
};

export const isLocalAvatar = (avatarUrl: string): boolean => {
  return avatarUrl?.startsWith('/api/') || avatarUrl?.includes('/users/') && avatarUrl?.includes('/avatar');
};

export const getAvatarFallback = (size: number = 100): string => {
  return `https://via.placeholder.com/${size}x${size}/ff6b2c/ffffff?text=Avatar`;
};
