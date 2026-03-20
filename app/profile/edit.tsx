import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View, Dimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { apiRequest } from "../../src/api/client";
import { useAuth } from "../../src/context/AuthContext";
import { User } from "../../src/types";
import { getAvatarUrl } from "../../src/utils/imageUtils";
import { colors, spacing, borderRadius, shadows, typography } from "../../src/theme/designSystem";

const { width, height } = Dimensions.get('window');

export default function ProfileEditScreen() {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    username: "",
    bio: "",
    email: "",
    avatarUrl: ""
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        username: user.username || "",
        bio: user.bio || "",
        email: user.email || "",
        avatarUrl: user.avatarUrl || ""
      });
    }
  }, [user]);

  const handleBack = () => {
    try {
      router.back();
    } catch (error) {
      console.error("Navigation error:", error);
      // Fallback navigation
      router.replace("/(tabs)/profile");
    }
  };

  const handleSave = async () => {
    if (!user) return;

    // Basic validation
    if (!formData.name.trim()) {
      Alert.alert("Error", "Name is required");
      return;
    }
    if (!formData.username.trim()) {
      Alert.alert("Error", "Username is required");
      return;
    }
    if (formData.username.length < 3) {
      Alert.alert("Error", "Username must be at least 3 characters");
      return;
    }

    setLoading(true);
    try {
      const response = await apiRequest<{ user: User }>("/users/me", {
        method: "PUT",
        auth: true,
        body: JSON.stringify(formData)
      });

      updateUser(response.user);
      Alert.alert("Success", "Profile updated successfully");
      router.back();
    } catch (error) {
      Alert.alert("Error", (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof typeof formData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const pickImage = async () => {
    try {
      // Request permission
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (!permissionResult.granted) {
        Alert.alert("Permission Required", "Please grant camera roll permissions to upload images");
        return;
      }

      // Pick image
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });

      if (!result.canceled && result.assets[0]) {
        setUploadingImage(true);
        
        // Create form data for upload
        const formData = new FormData();
        formData.append('image', {
          uri: result.assets[0].uri,
          type: result.assets[0].mimeType || 'image/jpeg',
          name: result.assets[0].fileName || 'profile.jpg',
        } as any);

        try {
          const response = await apiRequest<{ url: string; localUrl?: string; message?: string }>("/upload/image", {
            method: "POST",
            auth: true,
            body: formData,
          });

          // Use local URL first, will be updated to Cloudinary URL in background
          const imageUrl = response.localUrl || response.url;
          handleInputChange("avatarUrl", imageUrl);
          
          if (response.message) {
            Alert.alert("Success", response.message);
          } else {
            Alert.alert("Success", "Profile photo updated");
          }
        } catch (error) {
          Alert.alert("Upload Failed", (error as Error).message);
        } finally {
          setUploadingImage(false);
        }
      }
    } catch (error) {
      Alert.alert("Error", "Failed to pick image");
      setUploadingImage(false);
    }
  };

  if (!user) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Please login to edit profile</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Gradient Header */}
      <View style={styles.gradientHeader}>
        <View style={styles.headerContent}>
          <Pressable style={styles.backButton} onPress={handleBack}>
            <Ionicons name="chevron-back" size={28} color="#ffffff" />
          </Pressable>
          <Text style={styles.headerTitle}>Edit Profile</Text>
          <Pressable 
            style={[styles.saveButton, loading && styles.saveButtonDisabled]} 
            onPress={handleSave}
            disabled={loading}
          >
            <Text style={styles.saveButtonText}>
              {loading ? "Saving..." : "Save"}
            </Text>
          </Pressable>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Avatar Section with Card Design */}
        <View style={styles.avatarCard}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatarWrapper}>
              <Image 
                source={{ uri: getAvatarUrl(formData.avatarUrl ? { ...user, avatarUrl: formData.avatarUrl } : user, user?.id) }} 
                style={styles.avatar} 
              />
              <View style={styles.avatarOverlay} />
              <Pressable 
                style={[styles.changeAvatarButton, uploadingImage && styles.uploadingButton]} 
                onPress={pickImage}
                disabled={uploadingImage}
              >
                {uploadingImage ? (
                  <Ionicons name="hourglass-outline" size={22} color="#ffffff" />
                ) : (
                  <Ionicons name="camera-outline" size={22} color="#ffffff" />
                )}
              </Pressable>
            </View>
            <Text style={styles.changeAvatarText}>
              {uploadingImage ? "Uploading..." : "Tap to change photo"}
            </Text>
            <Text style={styles.avatarHint}>Recommended: Square image, max 5MB</Text>
          </View>
        </View>

        {/* Form Section */}
        <View style={styles.formCard}>
          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>Basic Information</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Name</Text>
              <View style={styles.inputContainer}>
                <Ionicons name="person-outline" size={20} color="#666666" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={formData.name}
                  onChangeText={(value) => handleInputChange("name", value)}
                  placeholder="Enter your full name"
                  placeholderTextColor="#999999"
                  maxLength={50}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Username</Text>
              <View style={styles.inputContainer}>
                <Ionicons name="at-outline" size={20} color="#666666" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={formData.username}
                  onChangeText={(value) => handleInputChange("username", value)}
                  placeholder="Choose a username"
                  placeholderTextColor="#999999"
                  maxLength={30}
                  autoCapitalize="none"
                />
              </View>
              <Text style={styles.inputHint}>3-30 characters, unique</Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email</Text>
              <View style={[styles.inputContainer, styles.disabledInput]}>
                <Ionicons name="mail-outline" size={20} color="#999999" style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, styles.disabledText]}
                  value={formData.email}
                  onChangeText={(value) => handleInputChange("email", value)}
                  placeholder="Email address"
                  placeholderTextColor="#999999"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  editable={false}
                />
              </View>
              <Text style={styles.inputHint}>Email cannot be changed</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>About You</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Bio</Text>
              <View style={[styles.inputContainer, styles.textAreaContainer]}>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={formData.bio}
                  onChangeText={(value) => handleInputChange("bio", value)}
                  placeholder="Tell us about yourself..."
                  placeholderTextColor="#999999"
                  multiline
                  numberOfLines={4}
                  maxLength={150}
                  textAlignVertical="top"
                />
              </View>
              <Text style={styles.characterCount}>
                {formData.bio.length}/150 characters
              </Text>
            </View>
          </View>
        </View>

        {/* Stats Card */}
        <View style={styles.statsCard}>
          <Text style={styles.statsTitle}>Profile Statistics</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Ionicons name="people-outline" size={24} color="#ff6b2c" />
              <Text style={styles.statNumber}>{user?.followersCount || 0}</Text>
              <Text style={styles.statLabel}>Followers</Text>
            </View>
            <View style={styles.statItem}>
              <Ionicons name="heart-outline" size={24} color="#ff6b2c" />
              <Text style={styles.statNumber}>{user?.followingCount || 0}</Text>
              <Text style={styles.statLabel}>Following</Text>
            </View>
            <View style={styles.statItem}>
              <Ionicons name="videocam-outline" size={24} color="#ff6b2c" />
              <Text style={styles.statNumber}>{user?.videosCount || 0}</Text>
              <Text style={styles.statLabel}>Videos</Text>
            </View>
          </View>
        </View>

        <View style={styles.bottomSpacing} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  gradientHeader: {
    backgroundColor: colors.primary[500],
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: spacing.lg,
    borderBottomLeftRadius: borderRadius['2xl'],
    borderBottomRightRadius: borderRadius['2xl'],
    shadowColor: colors.primary[500],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.full,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    color: colors.text.inverse,
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    flex: 1,
    textAlign: "center",
    marginRight: 40,
  },
  saveButton: {
    backgroundColor: colors.text.inverse,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.xl,
    minWidth: 80,
    alignItems: "center",
  },
  saveButtonDisabled: {
    backgroundColor: "rgba(255, 255, 255, 0.4)",
  },
  saveButtonText: {
    color: colors.primary[500],
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
  },
  content: {
    flex: 1,
    padding: spacing.lg,
  },
  avatarCard: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius['2xl'],
    padding: spacing.xl,
    alignItems: "center",
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border.primary,
    ...shadows.md,
  },
  avatarContainer: {
    alignItems: "center",
  },
  avatarWrapper: {
    position: "relative",
    marginBottom: spacing.lg,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: borderRadius.full,
    borderWidth: 4,
    borderColor: colors.primary[500],
  },
  avatarOverlay: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 40,
    height: 40,
    borderRadius: borderRadius.full,
    backgroundColor: "rgba(0, 0, 0, 0.3)",
  },
  changeAvatarButton: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: colors.primary[500],
    width: 40,
    height: 40,
    borderRadius: borderRadius.full,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: colors.background.card,
    ...shadows.md,
  },
  uploadingButton: {
    backgroundColor: colors.text.tertiary,
  },
  changeAvatarText: {
    color: colors.text.primary,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    marginBottom: spacing.sm,
  },
  avatarHint: {
    color: colors.text.tertiary,
    fontSize: typography.sizes.sm,
    textAlign: "center",
  },
  formCard: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius['2xl'],
    padding: spacing.lg,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border.primary,
    ...shadows.md,
  },
  formSection: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    color: colors.text.primary,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.lg,
  },
  inputGroup: {
    marginBottom: spacing.lg,
  },
  inputLabel: {
    color: colors.text.primary,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    marginBottom: spacing.sm,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border.primary,
  },
  disabledInput: {
    backgroundColor: colors.background.tertiary,
    borderColor: colors.border.secondary,
  },
  inputIcon: {
    marginRight: spacing.md,
  },
  input: {
    flex: 1,
    color: colors.text.primary,
    fontSize: typography.sizes.base,
    paddingVertical: spacing.md,
  },
  disabledText: {
    color: colors.text.tertiary,
  },
  inputHint: {
    color: colors.text.tertiary,
    fontSize: typography.sizes.sm,
    marginTop: spacing.sm,
    marginLeft: spacing.xs,
  },
  textAreaContainer: {
    height: 100,
    alignItems: "flex-start",
    paddingTop: spacing.md,
  },
  textArea: {
    height: 70,
    textAlignVertical: "top",
  },
  characterCount: {
    color: colors.text.tertiary,
    fontSize: typography.sizes.sm,
    textAlign: "right",
    marginTop: spacing.sm,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border.primary,
    marginVertical: spacing.xl,
  },
  statsCard: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius['2xl'],
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border.primary,
    ...shadows.md,
  },
  statsTitle: {
    color: colors.text.primary,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.lg,
  },
  statsGrid: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  statItem: {
    alignItems: "center",
    flex: 1,
  },
  statNumber: {
    color: colors.text.primary,
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    marginVertical: spacing.sm,
  },
  statLabel: {
    color: colors.text.tertiary,
    fontSize: typography.sizes.sm,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  bottomSpacing: {
    height: spacing.xl,
  },
  errorText: {
    color: colors.text.primary,
    fontSize: typography.sizes.base,
    textAlign: "center",
    marginTop: 100,
  },
});
