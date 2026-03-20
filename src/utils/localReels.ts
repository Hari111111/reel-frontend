import AsyncStorage from "@react-native-async-storage/async-storage";
import { Video } from "../types";

const LOCAL_REELS_KEY = "local_reels";

export const getLocalReels = async () => {
  const raw = await AsyncStorage.getItem(LOCAL_REELS_KEY);
  if (!raw) {
    return [] as Video[];
  }

  try {
    return JSON.parse(raw) as Video[];
  } catch {
    return [] as Video[];
  }
};

export const saveLocalReel = async (video: Video) => {
  const existing = await getLocalReels();
  const next = [video, ...existing.filter((item) => item._id !== video._id)];
  await AsyncStorage.setItem(LOCAL_REELS_KEY, JSON.stringify(next));
  return next;
};
