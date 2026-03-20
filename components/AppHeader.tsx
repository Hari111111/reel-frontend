import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useAuth } from "../src/context/AuthContext";
import { User } from "../src/types";
import { getAvatarUrl } from "../src/utils/imageUtils";
import { colors, spacing, borderRadius, shadows, typography } from "../src/theme/designSystem";

interface AppHeaderProps {
  otherUsers?: User[];
  onUserPress?: (user: User) => void;
}

export default function AppHeader({ otherUsers = [], onUserPress }: AppHeaderProps) {
  const { user } = useAuth();

  return (
    <View style={styles.container}>
      {/* User Profile on Left */}
      <TouchableOpacity style={styles.profileContainer}>
        <Image
          source={{ uri: getAvatarUrl(user) }}
          style={styles.profileImage}
        />
        <Text style={styles.profileName}>{user?.username || "User"}</Text>
      </TouchableOpacity>

      {/* Other Users with Status */}
      <View style={styles.otherUsersContainer}>
        {otherUsers.slice(0, 3).map((otherUser) => (
          <TouchableOpacity
            key={otherUser.id}
            style={styles.otherUserItem}
            onPress={() => onUserPress?.(otherUser)}
          >
            <View style={styles.avatarContainer}>
              <Image
                source={{ uri: getAvatarUrl(otherUser) }}
                style={styles.otherUserAvatar}
              />
              <View style={[styles.statusIndicator, otherUser.isFollowing ? styles.activeStatus : styles.inactiveStatus]} />
            </View>
            <Text style={styles.otherUserName}>{otherUser.username}</Text>
          </TouchableOpacity>
        ))}
      </View>
      {/* Chat Icon on Right */}
      <TouchableOpacity 
        style={styles.chatButton}
        onPress={() => router.push("/chat/messages")}
      >
        <Ionicons name="chatbubble-outline" size={24} color={colors.text.primary} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.primary,
    ...shadows.sm,
  },
  profileContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  profileImage: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.full,
    borderWidth: 2,
    borderColor: colors.primary[500],
  },
  profileName: {
    color: colors.text.primary,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    marginLeft: spacing.sm,
  },
  otherUsersContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  otherUserItem: {
    alignItems: "center",
    marginLeft: spacing.lg,
  },
  avatarContainer: {
    position: "relative",
  },
  otherUserAvatar: {
    width: 32,
    height: 32,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.border.primary,
  },
  statusIndicator: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 10,
    height: 10,
    borderRadius: borderRadius.full,
    borderWidth: 2,
    borderColor: colors.background.primary,
  },
  activeStatus: {
    backgroundColor: colors.status.success,
  },
  inactiveStatus: {
    backgroundColor: colors.border.secondary,
  },
  otherUserName: {
    color: colors.text.tertiary,
    fontSize: typography.sizes.xs,
    marginTop: spacing.xs / 2,
  },
  chatButton: {
    padding: spacing.sm,
    borderRadius: borderRadius.full,
    backgroundColor: colors.background.secondary,
  },
});
