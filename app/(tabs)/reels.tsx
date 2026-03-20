import { Ionicons } from "@expo/vector-icons";
import { FlatList, Image, StyleSheet, Text, TouchableOpacity, View, Dimensions } from "react-native";
import { Video } from "../../src/types";
import AppHeader from "../../components/AppHeader";
import { colors, spacing, borderRadius, shadows, typography } from "../../src/theme/designSystem";

const { width: screenWidth } = Dimensions.get('window');
const cardWidth = (screenWidth - spacing.lg * 3) / 2;

const mockReels: Video[] = [
  {
    _id: "1",
    caption: "Amazing dance moves! 💃🕺",
    videoUrl: "https://example.com/reel1.mp4",
    thumbnailUrl: "https://via.placeholder.com/200x350/ff00ff/ffffff?text=Dance",
    duration: 30,
    likesCount: 2500,
    commentsCount: 120,
    sharesCount: 45,
    viewsCount: 8500,
    user: {
      id: "2",
      name: "Jane Smith",
      username: "janesmith",
      avatarUrl: "https://via.placeholder.com/40",
      followersCount: 2500,
      followingCount: 320,
      videosCount: 45,
    },
    createdAt: "2024-03-19T12:00:00Z",
  },
  {
    _id: "2",
    caption: "Cooking tutorial 🍳",
    videoUrl: "https://example.com/reel2.mp4",
    thumbnailUrl: "https://via.placeholder.com/200x350/00ffff/ffffff?text=Cooking",
    duration: 45,
    likesCount: 1800,
    commentsCount: 89,
    sharesCount: 32,
    viewsCount: 6200,
    user: {
      id: "3",
      name: "Mike Johnson",
      username: "mikej",
      avatarUrl: "https://via.placeholder.com/40",
      followersCount: 800,
      followingCount: 150,
      videosCount: 20,
    },
    createdAt: "2024-03-19T11:30:00Z",
  },
  {
    _id: "3",
    caption: "Travel vlog 🌍✈️",
    videoUrl: "https://example.com/reel3.mp4",
    thumbnailUrl: "https://via.placeholder.com/200x350/ffff00/000000?text=Travel",
    duration: 60,
    likesCount: 3200,
    commentsCount: 200,
    sharesCount: 78,
    viewsCount: 12000,
    user: {
      id: "4",
      name: "Sarah Wilson",
      username: "sarahw",
      avatarUrl: "https://via.placeholder.com/40",
      followersCount: 1500,
      followingCount: 200,
      videosCount: 35,
    },
    createdAt: "2024-03-19T10:15:00Z",
  },
  {
    _id: "4",
    caption: "Fitness motivation 💪",
    videoUrl: "https://example.com/reel4.mp4",
    thumbnailUrl: "https://via.placeholder.com/200x350/ff6b2c/ffffff?text=Fitness",
    duration: 25,
    likesCount: 1500,
    commentsCount: 67,
    sharesCount: 28,
    viewsCount: 4800,
    user: {
      id: "5",
      name: "Alex Brown",
      username: "alexb",
      avatarUrl: "https://via.placeholder.com/40",
      followersCount: 950,
      followingCount: 180,
      videosCount: 28,
    },
    createdAt: "2024-03-19T09:45:00Z",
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

export default function ReelsScreen() {
  const renderReel = ({ item }: { item: Video }) => (
    <View style={styles.reelCard}>
      <View style={styles.thumbnailContainer}>
        <Image source={{ uri: item.thumbnailUrl }} style={styles.thumbnail} />
        <View style={styles.playOverlay}>
          <View style={styles.playButton}>
            <Ionicons name="play" size={24} color={colors.text.primary} />
          </View>
        </View>
        <View style={styles.durationBadge}>
          <Text style={styles.durationText}>{item.duration}s</Text>
        </View>
        <View style={styles.gradientOverlay} />
      </View>
      
      <View style={styles.reelInfo}>
        <View style={styles.reelUser}>
          <Image source={{ uri: item.user.avatarUrl }} style={styles.userAvatar} />
          <Text style={styles.reelUsername}>{item.user.username}</Text>
        </View>
        
        <Text style={styles.reelCaption} numberOfLines={2}>{item.caption}</Text>
        
        <View style={styles.reelStats}>
          <View style={styles.statItem}>
            <Ionicons name="heart" size={14} color={colors.primary[500]} />
            <Text style={styles.statText}>{item.likesCount}</Text>
          </View>
          <View style={styles.statItem}>
            <Ionicons name="chatbubble" size={14} color={colors.text.tertiary} />
            <Text style={styles.statText}>{item.commentsCount}</Text>
          </View>
          <View style={styles.statItem}>
            <Ionicons name="eye" size={14} color={colors.text.tertiary} />
            <Text style={styles.statText}>{item.viewsCount}</Text>
          </View>
        </View>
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
        data={mockReels}
        renderItem={renderReel}
        keyExtractor={(item) => item._id}
        numColumns={2}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.reelsGrid}
        columnWrapperStyle={styles.row}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  reelsGrid: {
    padding: spacing.lg,
    paddingTop: spacing.xl,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  reelCard: {
    width: cardWidth,
    backgroundColor: colors.background.card,
    borderRadius: borderRadius['2xl'],
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border.primary,
    ...shadows.md,
  },
  thumbnailContainer: {
    position: 'relative',
  },
  thumbnail: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
  },
  playOverlay: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -20 }, { translateY: -20 }],
  },
  playButton: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primary[500],
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.md,
  },
  durationBadge: {
    position: 'absolute',
    bottom: spacing.sm,
    right: spacing.sm,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs / 2,
    borderRadius: borderRadius.sm,
  },
  durationText: {
    color: colors.text.inverse,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
  },
  gradientOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 60,
    backgroundColor: 'transparent',
  },
  reelInfo: {
    padding: spacing.md,
  },
  reelUser: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  userAvatar: {
    width: 24,
    height: 24,
    borderRadius: borderRadius.full,
    marginRight: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border.primary,
  },
  reelUsername: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
  },
  reelCaption: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    marginBottom: spacing.sm,
    lineHeight: typography.lineHeights.normal,
  },
  reelStats: {
    flexDirection: 'row',
    gap: spacing.lg,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs / 2,
  },
  statText: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
    fontWeight: typography.weights.medium,
  },
});
