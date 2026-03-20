import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, FlatList, Image, Pressable, StyleSheet, Text, View, ScrollView, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { apiRequest } from "../../src/api/client";
import { useAuth } from "../../src/context/AuthContext";
import { Video } from "../../src/types";
import { getAvatarUrl } from "../../src/utils/imageUtils";
import { colors, spacing, borderRadius, shadows, typography } from "../../src/theme/designSystem";

type ProfileResponse = {
  profile: {
    id: string;
    name: string;
    username: string;
    bio: string;
    avatarUrl: string;
    followersCount: number;
    followingCount: number;
    videosCount: number;
    isFollowing: boolean;
  };
};

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const params = useLocalSearchParams<{ userId?: string }>();
  const userId = params.userId || user?.id;
  const [profile, setProfile] = useState<ProfileResponse["profile"] | null>(null);
  const [activeTab, setActiveTab] = useState<'reels' | 'saved' | 'tagged'>('reels');
  const [showMenu, setShowMenu] = useState(false);

  // Mock data for demonstration
  const mockProfileData: ProfileResponse["profile"] = {
    id: userId || "1",
    name: user?.name || "John Doe",
    username: user?.username || "johndoe",
    bio: user?.bio || " Content Creator | Travel Enthusiast",
    avatarUrl: user?.avatarUrl || "https://via.placeholder.com/100",
    followersCount: 12500,
    followingCount: 892,
    videosCount: 156,
    isFollowing: false,
  };

  const mockSelfReels: Video[] = [
    {
      _id: "1",
      caption: "My amazing dance moves! ",
      videoUrl: "https://example.com/reel1.mp4",
      thumbnailUrl: "https://via.placeholder.com/150x200/ef4444/ffffff?text=1",
      duration: 30,
      likesCount: 1500,
      commentsCount: 89,
      sharesCount: 45,
      viewsCount: 5200,
      createdAt: new Date().toISOString(),
      user: mockProfileData,
    },
    {
      _id: "2",
      caption: "Beautiful sunset vibes ",
      videoUrl: "https://example.com/reel2.mp4",
      thumbnailUrl: "https://via.placeholder.com/150x200/ef4444/ffffff?text=2",
      duration: 15,
      likesCount: 2300,
      commentsCount: 156,
      sharesCount: 78,
      viewsCount: 8900,
      createdAt: new Date().toISOString(),
      user: mockProfileData,
    },
    {
      _id: "3",
      caption: "Weekend mood ",
      videoUrl: "https://example.com/reel3.mp4",
      thumbnailUrl: "https://via.placeholder.com/150x200/ef4444/ffffff?text=3",
      duration: 20,
      likesCount: 890,
      commentsCount: 67,
      sharesCount: 34,
      viewsCount: 3400,
      createdAt: new Date().toISOString(),
      user: mockProfileData,
    },
    {
      _id: "4",
      caption: "Coffee time ",
      videoUrl: "https://example.com/reel4.mp4",
      thumbnailUrl: "https://via.placeholder.com/150x200/ef4444/ffffff?text=4",
      duration: 10,
      likesCount: 450,
      commentsCount: 23,
      sharesCount: 12,
      viewsCount: 1800,
      createdAt: new Date().toISOString(),
      user: mockProfileData,
    },
    {
      _id: "5",
      caption: "Workout complete ",
      videoUrl: "https://example.com/reel5.mp4",
      thumbnailUrl: "https://via.placeholder.com/150x200/ef4444/ffffff?text=5",
      duration: 45,
      likesCount: 3200,
      commentsCount: 234,
      sharesCount: 112,
      viewsCount: 12000,
      createdAt: new Date().toISOString(),
      user: mockProfileData,
    },
    {
      _id: "6",
      caption: "Nature walk ",
      videoUrl: "https://example.com/reel6.mp4",
      thumbnailUrl: "https://via.placeholder.com/150x200/ef4444/ffffff?text=6",
      duration: 20,
      likesCount: 780,
      commentsCount: 56,
      sharesCount: 28,
      viewsCount: 3200,
      createdAt: new Date().toISOString(),
      user: mockProfileData,
    },
  ];

  const mockSavedReels: Video[] = [
    {
      _id: "7",
      caption: "Amazing workout routine ",
      videoUrl: "https://example.com/reel7.mp4",
      thumbnailUrl: "https://via.placeholder.com/150x200/10b981/ffffff?text=S1",
      duration: 45,
      likesCount: 3200,
      commentsCount: 234,
      sharesCount: 112,
      viewsCount: 12000,
      createdAt: new Date().toISOString(),
      user: {
        id: "2",
        name: "Jane Smith",
        username: "janesmith",
        avatarUrl: "https://via.placeholder.com/32",
        followersCount: 2500,
        followingCount: 300,
        videosCount: 50,
        isFollowing: false,
      },
    },
    {
      _id: "8",
      caption: "Cooking secrets ",
      videoUrl: "https://example.com/reel8.mp4",
      thumbnailUrl: "https://via.placeholder.com/150x200/10b981/ffffff?text=S2",
      duration: 60,
      likesCount: 1800,
      commentsCount: 145,
      sharesCount: 89,
      viewsCount: 7800,
      createdAt: new Date().toISOString(),
      user: {
        id: "3",
        name: "Chef Mike",
        username: "chefmike",
        avatarUrl: "https://via.placeholder.com/32",
        followersCount: 5000,
        followingCount: 200,
        videosCount: 75,
        isFollowing: true,
      },
    },
    {
      _id: "9",
      caption: "Travel adventures ",
      videoUrl: "https://example.com/reel9.mp4",
      thumbnailUrl: "https://via.placeholder.com/150x200/10b981/ffffff?text=S3",
      duration: 35,
      likesCount: 4500,
      commentsCount: 312,
      sharesCount: 156,
      viewsCount: 15000,
      createdAt: new Date().toISOString(),
      user: {
        id: "4",
        name: "Traveler Tom",
        username: "travelertom",
        avatarUrl: "https://via.placeholder.com/32",
        followersCount: 8000,
        followingCount: 150,
        videosCount: 120,
        isFollowing: true,
      },
    },
  ];

  const mockTaggedReels: Video[] = [
    {
      _id: "10",
      caption: "Beach party with friends ",
      videoUrl: "https://example.com/reel10.mp4",
      thumbnailUrl: "https://via.placeholder.com/150x200/3b82f6/ffffff?text=T1",
      duration: 25,
      likesCount: 4500,
      commentsCount: 312,
      sharesCount: 156,
      viewsCount: 15000,
      createdAt: new Date().toISOString(),
      user: {
        id: "5",
        name: "Sarah Wilson",
        username: "sarahwilson",
        avatarUrl: "https://via.placeholder.com/32",
        followersCount: 3000,
        followingCount: 400,
        videosCount: 30,
        isFollowing: true,
      },
    },
    {
      _id: "11",
      caption: "Weekend vibes ",
      videoUrl: "https://example.com/reel11.mp4",
      thumbnailUrl: "https://via.placeholder.com/150x200/3b82f6/ffffff?text=T2",
      duration: 30,
      likesCount: 2800,
      commentsCount: 198,
      sharesCount: 98,
      viewsCount: 9800,
      createdAt: new Date().toISOString(),
      user: {
        id: "6",
        name: "Mike Johnson",
        username: "mikej",
        avatarUrl: "https://via.placeholder.com/32",
        followersCount: 1800,
        followingCount: 250,
        videosCount: 45,
        isFollowing: false,
      },
    },
  ];

  useEffect(() => {
    // Use mock data for now
    setProfile(mockProfileData);
  }, [userId]);

  if (!user) {
    return (
      <View style={styles.guestWrap}>
        <Text style={styles.guestTitle}>Open profile after login</Text>
        <Text style={styles.guestText}>You can watch reels without login. Sign in to upload, follow creators, like, comment, and manage your profile.</Text>
        <Pressable style={styles.button} onPress={() => router.push("/(auth)/login")}>
          <Text style={styles.buttonText}>Login / Sign up</Text>
        </Pressable>
      </View>
    );
  }

  if (!profile) {
    return <View style={styles.container} />;
  }

  const isOwnProfile = userId === user?.id;

  const getCurrentVideos = () => {
    switch (activeTab) {
      case 'reels':
        return mockSelfReels;
      case 'saved':
        return mockSavedReels;
      case 'tagged':
        return mockTaggedReels;
      default:
        return mockSelfReels;
    }
  };

  const renderVideoItem = ({ item, index }: { item: Video; index: number }) => (
    <TouchableOpacity style={styles.videoItem}>
      <View style={styles.videoThumbnail}>
        <Image source={{ uri: item.thumbnailUrl }} style={styles.thumbnailImage} />
        <View style={styles.playOverlay}>
          <Ionicons name="play" size={24} color={colors.text.inverse} />
        </View>
        <View style={styles.durationBadge}>
          <Text style={styles.durationText}>{item.duration}s</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Profile Header */}
      <View style={styles.profileHeader}>
        <View style={styles.profileInfo}>
          <View style={styles.avatarContainer}>
            <Image source={{ uri: getAvatarUrl(profile) }} style={styles.avatar} />
            <View style={styles.avatarBorder} />
          </View>
          <View style={styles.profileDetails}>
            <View style={styles.usernameRow}>
              <Text style={styles.username}>{profile.username}</Text>
              <View style={styles.rightOptions}>
                <TouchableOpacity 
                  style={styles.optionButton}
                  onPress={() => router.push("/chat/messages")}
                >
                  <Ionicons name="chatbubble-outline" size={20} color={colors.text.primary} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.optionButton}>
                  <Ionicons name="settings-outline" size={20} color={colors.text.primary} />
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.optionButton}
                  onPress={() => setShowMenu(!showMenu)}
                >
                  <Ionicons name="ellipsis-horizontal" size={20} color={colors.text.primary} />
                </TouchableOpacity>
              </View>
            </View>
            <Text style={styles.name}>{profile.name}</Text>
            <Text style={styles.bio}>{profile.bio}</Text>
          </View>
        </View>

        {/* Dropdown Menu */}
        {showMenu && (
          <View style={styles.dropdownOverlay}>
            <TouchableOpacity 
              style={styles.dropdownOverlay}
              onPress={() => setShowMenu(false)}
            />
            <View style={styles.dropdownMenu}>
              <TouchableOpacity style={styles.menuItem}>
                <Ionicons name="share-outline" size={16} color={colors.text.primary} />
                <Text style={styles.menuText}>Share Profile</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.menuItem}>
                <Ionicons name="qr-code-outline" size={16} color={colors.text.primary} />
                <Text style={styles.menuText}>QR Code</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.menuItem}>
                <Ionicons name="link-outline" size={16} color={colors.text.primary} />
                <Text style={styles.menuText}>Copy Link</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.menuItem}>
                <Ionicons name="notifications-outline" size={16} color={colors.text.primary} />
                <Text style={styles.menuText}>Notifications</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.menuItem}>
                <Ionicons name="log-out-outline" size={16} color={colors.text.primary} />
                <Text style={styles.menuText}>Logout</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Stats */}
        <View style={styles.statsContainer}>
          <TouchableOpacity style={styles.statItem}>
            <Text style={styles.statNumber}>{profile.videosCount}</Text>
            <Text style={styles.statLabel}>Reels</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.statItem}>
            <Text style={styles.statNumber}>{profile.followersCount.toLocaleString()}</Text>
            <Text style={styles.statLabel}>Followers</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.statItem}>
            <Text style={styles.statNumber}>{profile.followingCount}</Text>
            <Text style={styles.statLabel}>Following</Text>
          </TouchableOpacity>
        </View>

        {/* Action Buttons */}
        {isOwnProfile ? (
          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.followButton} onPress={() => router.push("/profile/edit")}>
              <Ionicons name="person-outline" size={16} color={colors.text.primary} />
              <Text style={styles.followButtonText}>Edit Profile</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.shareButton}>
              <Ionicons name="share-outline" size={16} color={colors.text.primary} />
              <Text style={styles.shareButtonText}>Share Profile</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.actionButtons}>
            <TouchableOpacity style={[styles.followButton, profile.isFollowing && styles.followingButton]}>
              <Text style={styles.followButtonText}>
                {profile.isFollowing ? "Following" : "Follow"}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.messageButton}>
              <Text style={styles.messageButtonText}>Message</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.moreButton}>
              <Ionicons name="person-add-outline" size={16} color={colors.text.primary} />
            </TouchableOpacity>
          </View>
        )}

        {/* Chat Section */}
        <View style={styles.chatSection}>
          <View style={styles.chatHeader}>
            <Text style={styles.chatTitle}>Messages</Text>
            <TouchableOpacity style={styles.chatButton}>
              <Ionicons name="add" size={20} color={colors.text.inverse} />
            </TouchableOpacity>
          </View>
          <View style={styles.chatList}>
            <TouchableOpacity style={styles.chatItem}>
              <View style={styles.chatAvatar}>
                <Ionicons name="person" size={16} color={colors.text.tertiary} />
              </View>
              <View style={styles.chatContent}>
                <Text style={styles.chatName}>Jane Smith</Text>
                <Text style={styles.chatMessage}>Hey! How are you?</Text>
                <Text style={styles.chatTime}>2m ago</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.chatItem}>
              <View style={styles.chatAvatar}>
                <Ionicons name="person" size={16} color={colors.text.tertiary} />
              </View>
              <View style={styles.chatContent}>
                <Text style={styles.chatName}>Mike Johnson</Text>
                <Text style={styles.chatMessage}>Great video! 🔥</Text>
                <Text style={styles.chatTime}>1h ago</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'reels' && styles.activeTab]}
          onPress={() => setActiveTab('reels')}
        >
          <Ionicons 
            name="grid-outline" 
            size={20} 
            color={activeTab === 'reels' ? colors.primary[500] : colors.text.tertiary} 
          />
          <Text style={[styles.tabText, activeTab === 'reels' && styles.activeTabText]}>
            Reels
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'saved' && styles.activeTab]}
          onPress={() => setActiveTab('saved')}
        >
          <Ionicons 
            name="bookmark-outline" 
            size={20} 
            color={activeTab === 'saved' ? colors.primary[500] : colors.text.tertiary} 
          />
          <Text style={[styles.tabText, activeTab === 'saved' && styles.activeTabText]}>
            Saved
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'tagged' && styles.activeTab]}
          onPress={() => setActiveTab('tagged')}
        >
          <Ionicons 
            name="person-add-outline" 
            size={20} 
            color={activeTab === 'tagged' ? colors.primary[500] : colors.text.tertiary} 
          />
          <Text style={[styles.tabText, activeTab === 'tagged' && styles.activeTabText]}>
            Tagged
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content Grid */}
      <View style={styles.contentContainer}>
        <FlatList
          data={getCurrentVideos()}
          renderItem={renderVideoItem}
          keyExtractor={(item) => item._id}
          numColumns={3}
          scrollEnabled={false}
          contentContainerStyle={styles.gridContainer}
          ListEmptyComponent={() => (
            <View style={styles.emptyContainer}>
              <Ionicons name="film-outline" size={48} color={colors.text.tertiary} />
              <Text style={styles.emptyText}>
                {activeTab === 'reels' && "No reels yet"}
                {activeTab === 'saved' && "No saved reels"}
                {activeTab === 'tagged' && "No tagged reels"}
              </Text>
            </View>
          )}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  guestWrap: {
    flex: 1,
    backgroundColor: colors.background.primary,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.xl,
  },
  guestTitle: {
    color: colors.text.primary,
    textAlign: "center",
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
  },
  guestText: {
    color: colors.text.tertiary,
    textAlign: "center",
    lineHeight: typography.lineHeights.normal,
    marginTop: spacing.md,
    maxWidth: 320,
  },
  button: {
    backgroundColor: colors.primary[500],
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    alignItems: "center",
    marginTop: spacing.lg,
  },
  buttonText: {
    color: colors.text.inverse,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
  },

  // Instagram-style Profile Header
  profileHeader: {
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.primary,
  },
  profileInfo: {
    flexDirection: 'row',
    marginBottom: spacing.lg,
  },
  avatarContainer: {
    marginRight: spacing.lg,
    position: 'relative',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: borderRadius.full,
    borderWidth: 2,
    borderColor: colors.border.primary,
  },
  avatarBorder: {
    position: 'absolute',
    top: -4,
    left: -4,
    right: -4,
    bottom: -4,
    borderRadius: borderRadius.full,
    borderWidth: 2,
    borderColor: colors.primary[500],
  },
  profileDetails: {
    flex: 1,
    justifyContent: 'flex-start',
  },
  usernameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  username: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
  },
  optionsButton: {
    padding: spacing.sm,
  },
  rightOptions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  optionButton: {
    padding: spacing.sm,
    borderRadius: borderRadius.full,
    backgroundColor: colors.background.secondary,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  name: {
    fontSize: typography.sizes.base,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  bio: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    lineHeight: typography.lineHeights.normal,
    marginBottom: spacing.sm,
  },

  // Stats
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: spacing.lg,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
  },
  statLabel: {
    fontSize: typography.sizes.sm,
    color: colors.text.tertiary,
  },

  // Action Buttons
  actionButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  followButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary[500],
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.lg,
    gap: spacing.xs,
  },
  followingButton: {
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.primary,
  },
  followButtonText: {
    color: colors.text.inverse,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  shareButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background.secondary,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border.primary,
    gap: spacing.xs,
  },
  shareButtonText: {
    color: colors.text.primary,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  messageButton: {
    flex: 1,
    backgroundColor: colors.background.secondary,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  messageButtonText: {
    color: colors.text.primary,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  moreButton: {
    width: 40,
    height: 40,
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Tab Navigation
  tabContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.border.primary,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    gap: spacing.xs,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: colors.primary[500],
  },
  tabText: {
    fontSize: typography.sizes.sm,
    color: colors.text.tertiary,
    fontWeight: typography.weights.medium,
  },
  activeTabText: {
    color: colors.primary[500],
    fontWeight: typography.weights.semibold,
  },

  // Content Grid
  contentContainer: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  gridContainer: {
    padding: spacing.xs,
  },
  videoItem: {
    flex: 1,
    aspectRatio: 1,
    margin: spacing.xs / 2,
    borderRadius: borderRadius.sm,
    overflow: 'hidden',
  },
  videoThumbnail: {
    flex: 1,
    position: 'relative',
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  playOverlay: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -12 }, { translateY: -12 }],
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    width: 24,
    height: 24,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  durationBadge: {
    position: 'absolute',
    bottom: spacing.xs,
    right: spacing.xs,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xs / 2,
    borderRadius: borderRadius.sm,
  },
  durationText: {
    color: colors.text.inverse,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  emptyText: {
    color: colors.text.tertiary,
    fontSize: typography.sizes.base,
    marginTop: spacing.md,
  },

  // Chat Section
  chatSection: {
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginTop: spacing.lg,
  },
  chatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  chatTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
  },
  chatButton: {
    backgroundColor: colors.primary[500],
    width: 32,
    height: 32,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatList: {
    gap: spacing.sm,
  },
  chatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.background.primary,
    borderRadius: borderRadius.lg,
  },
  chatAvatar: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.full,
    backgroundColor: colors.background.tertiary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  chatContent: {
    flex: 1,
  gap: spacing.xs,
  },
  chatName: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
  },
  chatMessage: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    flex: 1,
  },
  chatTime: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
  },

  // Dropdown Menu
  dropdownOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    zIndex: 1000,
  },
  dropdownMenu: {
    position: 'absolute',
    top: 60,
    right: 10,
    backgroundColor: colors.background.primary,
    borderRadius: borderRadius.lg,
    padding: spacing.sm,
    minWidth: 180,
    ...shadows.xl,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  menuText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    color: colors.text.primary,
    flex: 1,
  },
});
