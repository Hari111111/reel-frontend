import { Ionicons } from "@expo/vector-icons";
import { FlatList, Image, StyleSheet, Text, TouchableOpacity, View, Dimensions } from "react-native";
import { useAuth } from "../../src/context/AuthContext";
import { Video } from "../../src/types";
import AppHeader from "../../components/AppHeader";
import { colors, spacing, borderRadius, shadows, typography, components } from "../../src/theme/designSystem";

const { width } = Dimensions.get('window');

const mockUserPosts: Video[] = [
  {
    _id: "1",
    caption: "Beautiful sunset today! 🌅",
    videoUrl: "https://example.com/video1.mp4",
    thumbnailUrl: "https://via.placeholder.com/300x400/ff6b2c/ffffff?text=Sunset",
    duration: 15,
    likesCount: 120,
    commentsCount: 8,
    sharesCount: 3,
    viewsCount: 450,
    user: {
      id: "1",
      name: "John Doe",
      username: "johndoe",
      avatarUrl: "https://via.placeholder.com/40",
      followersCount: 1200,
      followingCount: 180,
      videosCount: 25,
    },
    createdAt: "2024-03-19T10:00:00Z",
  },
  {
    _id: "2",
    caption: "Morning workout complete! 💪",
    videoUrl: "https://example.com/video2.mp4",
    thumbnailUrl: "https://via.placeholder.com/300x400/00ff00/ffffff?text=Workout",
    duration: 30,
    likesCount: 89,
    commentsCount: 12,
    sharesCount: 5,
    viewsCount: 320,
    user: {
      id: "1",
      name: "John Doe",
      username: "johndoe",
      avatarUrl: "https://via.placeholder.com/40",
      followersCount: 1200,
      followingCount: 180,
      videosCount: 25,
    },
    createdAt: "2024-03-19T08:30:00Z",
  },
];

const mockOtherUsers = [
  {
    id: "2",
    name: "Jane Smith",
    username: "janesmith",
    avatarUrl: "https://via.placeholder.com/32",
    followersCount: 2500,
    followingCount: 320,
    videosCount: 45,
    isFollowing: true,
  },
  {
    id: "3",
    name: "Mike Johnson",
    username: "mikej",
    avatarUrl: "https://via.placeholder.com/32",
    followersCount: 800,
    followingCount: 150,
    videosCount: 20,
    isFollowing: false,
  },
  {
    id: "4",
    name: "Sarah Wilson",
    username: "sarahw",
    avatarUrl: "https://via.placeholder.com/32",
    followersCount: 1500,
    followingCount: 200,
    videosCount: 35,
    isFollowing: true,
  },
];

export default function HomeScreen() {
  const { user } = useAuth();

  const renderPost = ({ item }: { item: Video }) => (
    <View style={styles.postCard}>
      {/* User Header */}
      <View style={styles.postHeader}>
        <View style={styles.userInfo}>
          <Image source={{ uri: item.user.avatarUrl }} style={styles.userAvatar} />
          <View style={styles.userDetails}>
            <Text style={styles.username}>{item.user.username}</Text>
            <Text style={styles.timestamp}>{new Date(item.createdAt).toLocaleDateString()}</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.moreButton}>
          <Ionicons name="ellipsis-horizontal" size={20} color={colors.text.secondary} />
        </TouchableOpacity>
      </View>

      {/* Content */}
      <View style={styles.contentContainer}>
        <Text style={styles.caption}>{item.caption}</Text>
        <Image source={{ uri: item.thumbnailUrl }} style={styles.postImage} />
      </View>

      {/* Actions */}
      <View style={styles.actionsContainer}>
        <View style={styles.leftActions}>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="heart-outline" size={24} color={colors.text.secondary} />
            <Text style={styles.actionText}>{item.likesCount}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="chatbubble-outline" size={24} color={colors.text.secondary} />
            <Text style={styles.actionText}>{item.commentsCount}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="send-outline" size={24} color={colors.text.secondary} />
            <Text style={styles.actionText}>{item.sharesCount}</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="bookmark-outline" size={24} color={colors.text.secondary} />
        </TouchableOpacity>
      </View>

      {/* Footer */}
      <View style={styles.postFooter}>
        <Text style={styles.viewsText}>{item.viewsCount} views</Text>
      </View>
    </View>
  );

  const handleUserPress = (pressedUser: any) => {
    console.log("User pressed:", pressedUser.username);
  };

  return (
    <View style={styles.container}>
      <AppHeader otherUsers={mockOtherUsers} onUserPress={handleUserPress} />
      <FlatList
        data={mockUserPosts}
        renderItem={renderPost}
        keyExtractor={(item) => item._id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.feed}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  feed: {
    padding: spacing.lg,
    paddingTop: spacing.xl,
  },
  postCard: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius['2xl'],
    marginBottom: spacing.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border.primary,
    ...shadows.md,
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.lg,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.full,
    marginRight: spacing.md,
    borderWidth: 2,
    borderColor: colors.border.primary,
  },
  userDetails: {
    flex: 1,
  },
  username: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs / 2,
  },
  timestamp: {
    fontSize: typography.sizes.sm,
    color: colors.text.tertiary,
  },
  moreButton: {
    padding: spacing.sm,
    backgroundColor: colors.background.tertiary,
    borderRadius: borderRadius.full,
  },
  contentContainer: {
    paddingHorizontal: spacing.lg,
  },
  caption: {
    fontSize: typography.sizes.base,
    color: colors.text.secondary,
    lineHeight: typography.lineHeights.normal,
    marginBottom: spacing.lg,
  },
  postImage: {
    width: '100%',
    height: 300,
    borderRadius: borderRadius.lg,
    resizeMode: 'cover',
  },
  actionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border.primary,
  },
  leftActions: {
    flexDirection: 'row',
    gap: spacing.xl,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: borderRadius.lg,
  },
  actionText: {
    fontSize: typography.sizes.sm,
    color: colors.text.tertiary,
    fontWeight: typography.weights.medium,
  },
  postFooter: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  viewsText: {
    fontSize: typography.sizes.sm,
    color: colors.text.quaternary,
  },
});
