import { Ionicons } from "@expo/vector-icons";
import { VideoView, useVideoPlayer } from "expo-video";
import { memo, useEffect } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { Video } from "../src/types";

type ReelPlayerProps = {
  item: Video;
  isActive: boolean;
  canFollow: boolean;
  onLike: (id: string) => void;
  onComment: (id: string) => void;
  onShare: (id: string) => void;
  onOpenProfile: (id: string) => void;
  onFollow: (userId: string) => void;
};

export const ReelPlayer = memo(
  ({ item, isActive, canFollow, onLike, onComment, onShare, onOpenProfile, onFollow }: ReelPlayerProps) => {
    const player = useVideoPlayer(item.videoUrl, (currentPlayer) => {
      currentPlayer.loop = true;
    });

    useEffect(() => {
      if (isActive) {
        player.play();
      } else {
        player.pause();
      }
    }, [isActive, player]);

    return (
      <View style={styles.container}>
        <View style={styles.backgroundGlowTop} />
        <View style={styles.backgroundGlowBottom} />
        <VideoView player={player} style={StyleSheet.absoluteFill} contentFit="cover" nativeControls={false} />

        <View style={styles.overlay}>
          <View style={styles.meta}>
            <Pressable style={styles.authorRow} onPress={() => onOpenProfile(item.user.id)}>
              {item.user.avatarUrl ? (
                <Image source={{ uri: item.user.avatarUrl }} style={styles.avatar} />
              ) : (
                <View style={[styles.avatar, styles.avatarFallback]} />
              )}
              <View style={styles.metaText}>
                <View style={styles.authorHeader}>
                  <Text style={styles.username}>@{item.user.username}</Text>
                  {canFollow ? (
                    <Pressable
                      style={[styles.followButton, item.user.isFollowing && styles.followingButton]}
                      onPress={() => onFollow(item.user.id)}
                    >
                      <Text style={[styles.followButtonText, item.user.isFollowing && styles.followingButtonText]}>
                        {item.user.isFollowing ? "Following" : "Follow"}
                      </Text>
                    </Pressable>
                  ) : null}
                </View>
                <Text style={styles.caption}>{item.caption}</Text>
              </View>
            </Pressable>
          </View>

          <View style={styles.actions}>
            <Pressable style={styles.action} onPress={() => onLike(item._id)}>
              <Ionicons name="heart" size={28} color="#fff" />
              <Text style={styles.count}>{item.likesCount}</Text>
            </Pressable>
            <Pressable style={styles.action} onPress={() => onComment(item._id)}>
              <Ionicons name="chatbubble" size={26} color="#fff" />
              <Text style={styles.count}>{item.commentsCount}</Text>
            </Pressable>
            <Pressable style={styles.action} onPress={() => onShare(item._id)}>
              <Ionicons name="paper-plane" size={26} color="#fff" />
              <Text style={styles.count}>{item.sharesCount}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#070707"
  },
  backgroundGlowTop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(120, 0, 0, 0.18)",
    transform: [{ translateY: -220 }, { scale: 1.15 }],
    borderRadius: 320
  },
  backgroundGlowBottom: {
    position: "absolute",
    left: -40,
    right: -40,
    bottom: -120,
    height: 320,
    borderRadius: 320,
    backgroundColor: "rgba(255, 35, 35, 0.16)"
  },
  overlay: {
    flex: 1,
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 40,
    paddingTop: 80,
    backgroundColor: "rgba(0,0,0,0.28)"
  },
  meta: {
    flex: 1,
    justifyContent: "flex-end"
  },
  authorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12
  },
  metaText: {
    flex: 1,
    maxWidth: 280
  },
  authorHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 4
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.22)"
  },
  avatarFallback: {
    backgroundColor: "#3a0f12"
  },
  username: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700"
  },
  followButton: {
    borderWidth: 1,
    borderColor: "#ff8b8b",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "rgba(120, 0, 0, 0.34)"
  },
  followingButton: {
    borderColor: "#ff3b30",
    backgroundColor: "#b91c1c"
  },
  followButtonText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700"
  },
  followingButtonText: {
    color: "#fff"
  },
  caption: {
    color: "#f8d7da",
    marginTop: 4,
    maxWidth: 260
  },
  actions: {
    position: "absolute",
    right: 16,
    bottom: 72,
    gap: 18
  },
  action: {
    alignItems: "center",
    gap: 4
  },
  count: {
    color: "#fff",
    fontWeight: "600"
  }
});
