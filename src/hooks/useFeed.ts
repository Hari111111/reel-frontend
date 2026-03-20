import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";
import { PaginatedResponse, Video } from "../types";
import { defaultReels } from "../utils/defaultReels";
import { getLocalReels } from "../utils/localReels";

const mergeWithLocalReels = (localReels: Video[], remoteReels: Video[]) => {
  const seen = new Set<string>();
  return [...localReels, ...remoteReels].filter((item) => {
    if (seen.has(item._id)) {
      return false;
    }
    seen.add(item._id);
    return true;
  });
};

export const useFeed = () => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchFeed = async (nextPage = 1, replace = false) => {
    if (loading) {
      return;
    }

    setLoading(true);
    try {
      const localReels = await getLocalReels();
      const response = await apiRequest<PaginatedResponse<Video>>(`/videos/feed?page=${nextPage}&limit=5`, {
        auth: true
      });

      if (!response.items.length && nextPage === 1) {
        setVideos(mergeWithLocalReels(localReels, defaultReels));
        setHasMore(false);
        setPage(1);
        return;
      }

      setVideos((current) => {
        const baseItems = replace ? response.items : [...current, ...response.items];
        return nextPage === 1 ? mergeWithLocalReels(localReels, baseItems) : baseItems;
      });
      setHasMore(nextPage < response.pagination.pages);
      setPage(nextPage);
    } catch {
      if (nextPage === 1) {
        const localReels = await getLocalReels();
        setVideos(mergeWithLocalReels(localReels, defaultReels));
        setHasMore(false);
        setPage(1);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchFeed(1, true);
  }, []);

  return {
    videos,
    loading,
    refreshing,
    hasMore,
    refresh: async () => {
      setRefreshing(true);
      await fetchFeed(1, true);
    },
    loadMore: async () => {
      if (hasMore && !loading) {
        await fetchFeed(page + 1);
      }
    },
    setVideos,
    refetchFirstPage: async () => {
      await fetchFeed(1, true);
    }
  };
};
