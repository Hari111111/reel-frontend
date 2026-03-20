const API_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:5001/api";

export const getAvatarUrl = (user: any, userId?: string): string => {
  // If user has a cloudinary URL, use it
  if (user?.avatarUrl && !user?.avatarUrl.startsWith('/api/')) {
    return user.avatarUrl;
  }
  
  // If user has a local avatar URL, use it with full API URL
  if (user?.avatarUrl && user?.avatarUrl.startsWith('/api/')) {
    return `${API_URL}${user.avatarUrl}`;
  }
  
  // If we have a userId, construct the local avatar URL
  if (userId || user?.id) {
    const id = userId || user.id;
    return `${API_URL}/users/${id}/avatar`;
  }
  
  // Fallback placeholder
  return "https://via.placeholder.com/100";
};

export const isLocalAvatar = (avatarUrl: string): boolean => {
  return avatarUrl?.startsWith('/api/') || avatarUrl?.includes('/users/') && avatarUrl?.includes('/avatar');
};

export const getAvatarFallback = (size: number = 100): string => {
  return `https://via.placeholder.com/${size}x${size}/ff6b2c/ffffff?text=Avatar`;
};
