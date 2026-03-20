export type User = {
  id: string;
  name: string;
  email?: string;
  username: string;
  bio?: string;
  avatarUrl?: string;
  followersCount?: number;
  followingCount?: number;
  videosCount?: number;
  role?: "user" | "admin";
  isFollowing?: boolean;
};

export type Video = {
  _id: string;
  caption: string;
  videoUrl: string;
  thumbnailUrl?: string;
  duration?: number;
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  viewsCount: number;
  user: User;
  createdAt: string;
};

export type Comment = {
  _id: string;
  text: string;
  createdAt: string;
  user: User;
};

export type PaginatedResponse<T> = {
  items: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
};
