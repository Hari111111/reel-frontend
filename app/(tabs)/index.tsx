import { router } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, Dimensions, FlatList, ListRenderItemInfo, RefreshControl, StyleSheet, View } from "react-native";
import { CommentsModal } from "../../components/CommentsModal";
import { ReelPlayer } from "../../components/ReelPlayer";
import { apiRequest } from "../../src/api/client";
import { useAuth } from "../../src/context/AuthContext";
import { useFeed } from "../../src/hooks/useFeed";
import { Video } from "../../src/types";

const { height } = Dimensions.get("window");

export default function FeedScreen() {
  const { user } = useAuth();
  const { videos, refreshing, refresh, loadMore, setVideos } = useFeed();
  const [activeIndex, setActiveIndex] = useState(0);
  const [commentsVideoId, setCommentsVideoId] = useState<string | null>(null);

  const updateVideoMetric = useCallback((videoId: string, field: keyof Video, delta = 1) => {
    setVideos((current) =>
      current.map((item) =>
        item._id === videoId ? { ...item, [field]: Number(item[field] || 0) + delta } : item
      )
    );
  }, [setVideos]);

  const updateFollowState = useCallback((targetUserId: string, following: boolean) => {
    setVideos((current) =>
      current.map((item) =>
        item.user.id === targetUserId
          ? {
              ...item,
              user: {
                ...item.user,
                isFollowing: following,
                followersCount: (item.user.followersCount || 0) + (following ? 1 : -1)
              }
            }
          : item
      )
    );
  }, [setVideos]);

  const onViewableItemsChanged = useCallback(({ viewableItems }: { viewableItems: Array<{ index: number | null }> }) => {
    const nextIndex = viewableItems[0]?.index;
    if (typeof nextIndex === "number") {
      setActiveIndex(nextIndex);
    }
  }, []);

  const renderItem = ({ item, index }: ListRenderItemInfo<Video>) => (
    <View style={styles.item}>
      <ReelPlayer
        item={item}
        isActive={index === activeIndex}
        canFollow={item.user.id !== user?.id}
        onLike={async (videoId) => {
          try {
            const response = await apiRequest<{ liked: boolean }>(`/videos/${videoId}/like`, {
              method: "POST",
              auth: true
            });
            updateVideoMetric(videoId, "likesCount", response.liked ? 1 : -1);
          } catch (error) {
            Alert.alert("Unable to like", (error as Error).message);
          }
        }}
        onComment={(videoId) => setCommentsVideoId(videoId)}
        onShare={async (videoId) => {
          try {
            await apiRequest(`/videos/${videoId}/share`, { method: "POST", auth: true });
            updateVideoMetric(videoId, "sharesCount", 1);
          } catch (error) {
            Alert.alert("Unable to share", (error as Error).message);
          }
        }}
        onFollow={async (userId) => {
          try {
            const response = await apiRequest<{ following: boolean }>(`/users/${userId}/follow`, {
              method: "POST",
              auth: true
            });
            updateFollowState(userId, response.following);
          } catch (error) {
            Alert.alert("Follow action failed", (error as Error).message);
          }
        }}
        onOpenProfile={(userId) => router.push({ pathname: "/(tabs)/profile", params: { userId } })}
      />
    </View>
  );

  return (
    <>
      <FlatList
        data={videos}
        renderItem={renderItem}
        keyExtractor={(item) => item._id}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        onEndReachedThreshold={0.6}
        onEndReached={loadMore}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor="#fff" />}
        viewabilityConfig={{ itemVisiblePercentThreshold: 80 }}
        onViewableItemsChanged={onViewableItemsChanged}
        getItemLayout={(_, index) => ({ length: height, offset: height * index, index })}
        initialNumToRender={3}
        maxToRenderPerBatch={3}
        windowSize={4}
      />
      <CommentsModal
        visible={Boolean(commentsVideoId)}
        videoId={commentsVideoId}
        onClose={() => setCommentsVideoId(null)}
        onCommentAdded={() => {
          if (commentsVideoId) {
            updateVideoMetric(commentsVideoId, "commentsCount", 1);
          }
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  item: {
    height
  }
});
