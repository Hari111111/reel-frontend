import * as ImagePicker from "expo-image-picker";
import { router, useLocalSearchParams } from "expo-router";
import { VideoView, useVideoPlayer } from "expo-video";
import { useEffect, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { apiRequest } from "../../src/api/client";
import { API_URL } from "../../src/config/api";
import { useAuth } from "../../src/context/AuthContext";
import { Video as ReelVideo } from "../../src/types";
import { saveLocalReel } from "../../src/utils/localReels";

type SelectedVideo = {
  uri: string;
  name: string;
  type: string;
  file?: File;
};

function PreviewPlayer({ videoUrl }: { videoUrl: string }) {
  const player = useVideoPlayer(videoUrl, (currentPlayer) => {
    currentPlayer.loop = true;
  });

  return <VideoView player={player} style={styles.preview} contentFit="cover" nativeControls />;
}

export default function UploadScreen() {
  const { token, user, loading } = useAuth();
  const params = useLocalSearchParams<{ videoUri?: string; videoName?: string; videoType?: string }>();
  const [caption, setCaption] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [selectedVideo, setSelectedVideo] = useState<SelectedVideo | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const buildVideoFormData = () => {
    const formData = new FormData();
    const fileName = selectedVideo?.name || videoUrl.split("/").pop() || `reel-${Date.now()}.mp4`;
    const mimeType =
      selectedVideo?.type || (fileName.toLowerCase().endsWith(".mov") ? "video/quicktime" : "video/mp4");
    const uri = selectedVideo?.uri || videoUrl;

    if (selectedVideo?.file) {
      formData.append("video", selectedVideo.file, fileName);
      return formData;
    }

    formData.append(
      "video",
      {
        uri,
        type: mimeType,
        name: fileName
      } as any
    );

    return formData;
  };

  useEffect(() => {
    if (params.videoUri && typeof params.videoUri === "string") {
      setVideoUrl(params.videoUri);
      setSelectedVideo({
        uri: params.videoUri,
        name:
          typeof params.videoName === "string"
            ? params.videoName
            : params.videoUri.split("/").pop() || `reel-${Date.now()}.mp4`,
        type:
          typeof params.videoType === "string"
            ? params.videoType
            : params.videoUri.toLowerCase().endsWith(".mov")
              ? "video/quicktime"
              : "video/mp4"
      });
    }
  }, [params.videoName, params.videoType, params.videoUri]);

  const selectFromGallery = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permission needed", "Allow gallery access to pick a reel.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      quality: 1,
      allowsEditing: true,
      videoMaxDuration: 60
    });

    if (!result.canceled) {
      const asset = result.assets[0];
      setVideoUrl(asset.uri);
      setSelectedVideo({
        uri: asset.uri,
        name: asset.fileName || asset.uri.split("/").pop() || `reel-${Date.now()}.mp4`,
        type: asset.mimeType || "video/mp4",
        file: asset.file
      });
    }
  };

  const openCameraRecorder = () => {
    router.push("/camera");
  };

  const publishReel = async () => {
    if (submitting || loading) {
      return;
    }

    if (!token) {
      Alert.alert("Login required", "Please log in before uploading a reel.", [
        { text: "Cancel", style: "cancel" },
        { text: "Login", onPress: () => router.push("/(auth)/login") }
      ]);
      return;
    }

    if (!videoUrl) {
      Alert.alert("Missing video", "Pick or record a reel first.");
      return;
    }

    setSubmitting(true);

    try {
      const uploadRequest = await fetch(`${API_URL}/upload/video`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: buildVideoFormData()
      });

      const uploadPayload = await uploadRequest
        .json()
        .catch(() => ({ message: "Unable to upload video" }));

      if (!uploadRequest.ok) {
        throw new Error(uploadPayload.message || "Unable to upload video");
      }

      const uploadResponse = uploadPayload as {
        videoUrl: string;
        videoPublicId: string;
        thumbnailUrl: string;
        thumbnailPublicId: string;
        duration: number;
      };

      const response = await apiRequest<{ video: ReelVideo }>("/videos", {
        method: "POST",
        auth: true,
        body: JSON.stringify({
          caption: caption.trim() || "My new reel",
          videoUrl: uploadResponse.videoUrl,
          videoPublicId: uploadResponse.videoPublicId,
          thumbnailUrl: uploadResponse.thumbnailUrl,
          thumbnailPublicId: uploadResponse.thumbnailPublicId,
          duration: uploadResponse.duration,
          tags: [] as string[]
        })
      });

      await saveLocalReel(response.video);

      setCaption("");
      setVideoUrl("");
      setSelectedVideo(null);
      Alert.alert(
        "Reel published",
        "Your video was uploaded to Cloudinary and saved to the backend.",
        [
          {
            text: "Open feed",
            onPress: () => router.replace("/(tabs)")
          }
        ]
      );
    } catch (error) {
      Alert.alert("Upload failed", (error as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Create your reel</Text>
      <Text style={styles.subtitle}>Record with camera or choose a video from your gallery. Publishing uploads the reel to Cloudinary and then creates the backend reel record.</Text>

      <View style={styles.actionsRow}>
        <Pressable style={styles.selector} onPress={openCameraRecorder}>
          <Text style={styles.selectorTitle}>Use Camera</Text>
          <Text style={styles.selectorText}>Open the reel recorder</Text>
        </Pressable>
        <Pressable style={styles.selector} onPress={selectFromGallery}>
          <Text style={styles.selectorTitle}>From Gallery</Text>
          <Text style={styles.selectorText}>Pick an existing video</Text>
        </Pressable>
      </View>

      {videoUrl ? (
        <View style={styles.previewWrap}>
          <PreviewPlayer videoUrl={videoUrl} />
          <Text style={styles.previewLabel}>Selected reel preview</Text>
        </View>
      ) : (
        <View style={styles.emptyPreview}>
          <Text style={styles.emptyPreviewText}>No reel selected yet</Text>
        </View>
      )}

      <TextInput
        style={styles.input}
        placeholder="Write a caption"
        placeholderTextColor="#8792a6"
        value={caption}
        onChangeText={setCaption}
        multiline
      />

      <Pressable
        style={[styles.button, (submitting || loading) && styles.buttonDisabled]}
        onPress={publishReel}
        disabled={submitting || loading}
      >
        <Text style={styles.buttonText}>
          {loading ? "Preparing..." : submitting ? "Uploading..." : "Upload Reel"}
        </Text>
      </Pressable>

      <Text style={styles.helper}>Uploaded reels now use Cloudinary-hosted URLs so they can be viewed across devices instead of only from the local phone path.</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#06070a",
    padding: 24,
    paddingTop: 56
  },
  title: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "800",
    marginBottom: 8
  },
  subtitle: {
    color: "#aeb9c9",
    lineHeight: 20,
    marginBottom: 18
  },
  actionsRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 18
  },
  selector: {
    flex: 1,
    backgroundColor: "#171c24",
    borderRadius: 18,
    padding: 18
  },
  selectorTitle: {
    color: "#fff",
    fontWeight: "700",
    marginBottom: 6
  },
  selectorText: {
    color: "#aeb9c9",
    lineHeight: 18
  },
  previewWrap: {
    borderRadius: 22,
    overflow: "hidden",
    backgroundColor: "#11161d",
    marginBottom: 16
  },
  preview: {
    width: "100%",
    height: 360,
    backgroundColor: "#000"
  },
  previewLabel: {
    color: "#dce4f1",
    padding: 12
  },
  emptyPreview: {
    height: 220,
    borderRadius: 22,
    backgroundColor: "#11161d",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16
  },
  emptyPreviewText: {
    color: "#8792a6"
  },
  input: {
    backgroundColor: "#171c24",
    color: "#fff",
    borderRadius: 18,
    padding: 16,
    minHeight: 92,
    textAlignVertical: "top"
  },
  button: {
    backgroundColor: "#ff6b2c",
    padding: 16,
    borderRadius: 18,
    alignItems: "center",
    marginTop: 18
  },
  buttonDisabled: {
    opacity: 0.6
  },
  buttonText: {
    color: "#fff",
    fontWeight: "700"
  },
  helper: {
    color: "#aeb9c9",
    marginTop: 14,
    lineHeight: 20
  }
});
