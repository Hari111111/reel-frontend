import { Ionicons } from "@expo/vector-icons";
import { FlatList, Image, StyleSheet, Text, TouchableOpacity, View, ScrollView } from "react-native";
import { User } from "../../src/types";
import AppHeader from "../../components/AppHeader";

const mockOtherUsers: User[] = [
  {
    id: "2",
    name: "Jane Smith",
    username: "janesmith",
    bio: "Dance lover | Content creator",
    avatarUrl: "https://via.placeholder.com/60",
    followersCount: 2500,
    followingCount: 320,
    videosCount: 45,
    isFollowing: true,
  },
  {
    id: "3",
    name: "Mike Johnson",
    username: "mikej",
    bio: "Fitness enthusiast | Trainer",
    avatarUrl: "https://via.placeholder.com/60",
    followersCount: 800,
    followingCount: 150,
    videosCount: 20,
    isFollowing: false,
  },
  {
    id: "4",
    name: "Sarah Wilson",
    username: "sarahw",
    bio: "Travel blogger | Photographer",
    avatarUrl: "https://via.placeholder.com/60",
    followersCount: 1500,
    followingCount: 200,
    videosCount: 35,
    isFollowing: true,
  },
  {
    id: "5",
    name: "Alex Brown",
    username: "alexb",
    bio: "Tech geek | Gamer",
    avatarUrl: "https://via.placeholder.com/60",
    followersCount: 950,
    followingCount: 180,
    videosCount: 28,
    isFollowing: false,
  },
  {
    id: "6",
    name: "Emma Davis",
    username: "emmad",
    bio: "Foodie | Recipe developer",
    avatarUrl: "https://via.placeholder.com/60",
    followersCount: 3200,
    followingCount: 450,
    videosCount: 67,
    isFollowing: true,
  },
  {
    id: "7",
    name: "Chris Lee",
    username: "chrisl",
    bio: "Musician | Producer",
    avatarUrl: "https://via.placeholder.com/60",
    followersCount: 1800,
    followingCount: 280,
    videosCount: 42,
    isFollowing: false,
  },
];

const categories = [
  { id: "trending", name: "Trending", icon: "trending-up" },
  { id: "music", name: "Music", icon: "musical-notes" },
  { id: "gaming", name: "Gaming", icon: "game-controller" },
  { id: "sports", name: "Sports", icon: "basketball" },
  { id: "food", name: "Food", icon: "restaurant" },
  { id: "travel", name: "Travel", icon: "airplane" },
  { id: "fashion", name: "Fashion", icon: "shirt" },
  { id: "comedy", name: "Comedy", icon: "happy" },
];

export default function OthersScreen() {
  const renderUser = ({ item }: { item: User }) => (
    <View style={styles.userCard}>
      <Image source={{ uri: item.avatarUrl }} style={styles.userAvatar} />
      <View style={styles.userInfo}>
        <Text style={styles.username}>{item.username}</Text>
        <Text style={styles.userBio} numberOfLines={1}>{item.bio}</Text>
        <View style={styles.userStats}>
          <Text style={styles.statText}>{item.followersCount} followers</Text>
          <Text style={styles.statText}>{item.videosCount} videos</Text>
        </View>
      </View>
      <TouchableOpacity
        style={[
          styles.followButton,
          item.isFollowing ? styles.followingButton : styles.notFollowingButton
        ]}
      >
        <Text
          style={[
            styles.followButtonText,
            item.isFollowing ? styles.followingText : styles.notFollowingText
          ]}
        >
          {item.isFollowing ? "Following" : "Follow"}
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderCategory = ({ item }: { item: typeof categories[0] }) => (
    <TouchableOpacity style={styles.categoryCard}>
      <View style={styles.categoryIcon}>
        <Ionicons name={item.icon as any} size={24} color="#ff6b2c" />
      </View>
      <Text style={styles.categoryName}>{item.name}</Text>
    </TouchableOpacity>
  );

  const handleUserPress = (pressedUser: User) => {
    console.log("User pressed:", pressedUser.username);
  };

  return (
    <View style={styles.container}>
      <AppHeader otherUsers={mockOtherUsers.slice(0, 3)} onUserPress={handleUserPress} />
      
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Categories Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Categories</Text>
          <View style={styles.categoriesGrid}>
            {categories.map((category) => (
              <View key={category.id} style={styles.categoryItem}>
                {renderCategory({ item: category })}
              </View>
            ))}
          </View>
        </View>

        {/* Suggested Users Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Suggested for You</Text>
          <FlatList
            data={mockOtherUsers}
            renderItem={renderUser}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            scrollEnabled={false}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0b1017",
  },
  content: {
    flex: 1,
  },
  section: {
    padding: 16,
    marginBottom: 8,
  },
  sectionTitle: {
    color: "#ffffff",
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 16,
  },
  categoriesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 12,
  },
  categoryItem: {
    width: "23%",
  },
  categoryCard: {
    alignItems: "center",
    backgroundColor: "#17202d",
    padding: 12,
    borderRadius: 12,
    gap: 8,
  },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 107, 44, 0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  categoryName: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "500",
    textAlign: "center",
  },
  userCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#17202d",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    gap: 12,
  },
  userAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  userInfo: {
    flex: 1,
  },
  username: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  userBio: {
    color: "#cccccc",
    fontSize: 14,
    marginBottom: 8,
  },
  userStats: {
    flexDirection: "row",
    gap: 16,
  },
  statText: {
    color: "#666666",
    fontSize: 12,
  },
  followButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    minWidth: 100,
    alignItems: "center",
  },
  followingButton: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#666666",
  },
  notFollowingButton: {
    backgroundColor: "#ff6b2c",
  },
  followButtonText: {
    fontSize: 14,
    fontWeight: "600",
  },
  followingText: {
    color: "#ffffff",
  },
  notFollowingText: {
    color: "#ffffff",
  },
});
