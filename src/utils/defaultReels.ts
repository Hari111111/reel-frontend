import { Video } from "../types";

export const defaultReels: Video[] = [
  {
    _id: "default-reel-1",
    caption: "City lights and a quick skate run.",
    videoUrl: "https://samplelib.com/lib/preview/mp4/sample-5s.mp4",
    thumbnailUrl: "",
    duration: 5,
    likesCount: 1240,
    commentsCount: 86,
    sharesCount: 34,
    viewsCount: 18200,
    user: {
      id: "demo-user-1",
      name: "Ava Carter",
      username: "avacreates",
      avatarUrl: "https://i.pravatar.cc/150?img=32"
    },
    createdAt: "2026-03-19T10:00:00.000Z"
  },
  {
    _id: "default-reel-2",
    caption: "Sunset coffee break with soft lo-fi vibes.",
    videoUrl: "https://samplelib.com/lib/preview/mp4/sample-10s.mp4",
    thumbnailUrl: "",
    duration: 10,
    likesCount: 980,
    commentsCount: 41,
    sharesCount: 19,
    viewsCount: 12100,
    user: {
      id: "demo-user-2",
      name: "Mason Lee",
      username: "masonframes",
      avatarUrl: "https://i.pravatar.cc/150?img=12"
    },
    createdAt: "2026-03-18T15:30:00.000Z"
  },
  {
    _id: "default-reel-3",
    caption: "Weekend travel clip from the shoreline.",
    videoUrl: "https://samplelib.com/lib/preview/mp4/sample-15s.mp4",
    thumbnailUrl: "",
    duration: 15,
    likesCount: 2044,
    commentsCount: 132,
    sharesCount: 57,
    viewsCount: 26400,
    user: {
      id: "demo-user-3",
      name: "Noah Kim",
      username: "noahonfilm",
      avatarUrl: "https://i.pravatar.cc/150?img=15"
    },
    createdAt: "2026-03-17T08:45:00.000Z"
  }
];
