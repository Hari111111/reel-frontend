import * as ImagePicker from "expo-image-picker";
import { router, useLocalSearchParams } from "expo-router";
import { VideoView, useVideoPlayer } from "expo-video";
import { useEffect, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { apiRequest } from "../../src/api/client";
import { useAuth } from "../../src/context/AuthContext";
import { Video as ReelVideo } from "../../src/types";
import { saveLocalReel } from "../../src/utils/localReels";

function PreviewPlayer({ videoUrl }: { videoUrl: string }) {
  const player = useVideoPlayer(videoUrl, (currentPlayer) => {
    currentPlayer.loop = true;
  });

  return <VideoView player={player} style={styles.preview} contentFit="cover" nativeControls />;
}

export default function UploadScreen() {
  const { user } = useAuth();
  const params = useLocalSearchParams<{ videoUri?: string }>();
  const [caption, setCaption] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (params.videoUri && typeof params.videoUri === "string") {
      setVideoUrl(params.videoUri);
    }
  }, [params.videoUri]);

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
      setVideoUrl(result.assets[0].uri);
    }
  };

  const openCameraRecorder = () => {
    router.push("/camera");
  };

  const publishReel = async () => {
    if (!videoUrl || !user || submitting) {
      Alert.alert("Missing video", "Pick or record a reel first.");
      return;
    }

    setSubmitting(true);
    const reelPayload = {
      caption: caption.trim() || "My new reel",
      videoUrl,
      thumbnailUrl: "",
      duration: 15,
      tags: [] as string[]
    };

    try {
      let savedVideo: ReelVideo | null = null;
      let dbSaved = false;

      try {
        const response = await apiRequest<{ video: ReelVideo }>("/videos", {
          method: "POST",
          auth: true,
          body: JSON.stringify(reelPayload)
        });
        savedVideo = response.video;
        dbSaved = true;
      } catch {
        savedVideo = null;
      }

      const localVideo: ReelVideo = savedVideo || {
        _id: `local-${Date.now()}`,
        caption: reelPayload.caption,
        videoUrl,
        thumbnailUrl: "",
        duration: reelPayload.duration,
        likesCount: 0,
        commentsCount: 0,
        sharesCount: 0,
        viewsCount: 0,
        user,
        createdAt: new Date().toISOString()
      };

      await saveLocalReel(localVideo);

      setCaption("");
      setVideoUrl("");
      Alert.alert(
        dbSaved ? "Saved locally and in DB" : "Saved locally",
        dbSaved
          ? "Your reel was stored on this device and a video record was created in the backend."
          : "Your reel was stored on this device, but the backend record could not be created.",
        [
          {
            text: "Open feed",
            onPress: () => router.replace("/(tabs)")
          }
        ]
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Create your reel</Text>
      <Text style={styles.subtitle}>Record with camera or choose a video from your gallery. Publishing now saves to local device storage and also tries to create the backend reel record.</Text>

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

      <Pressable style={styles.button} onPress={publishReel}>
        <Text style={styles.buttonText}>{submitting ? "Saving..." : "Save Reel Locally + DB"}</Text>
      </Pressable>

      <Text style={styles.helper}>Current prototype behavior: the video file remains local on the device, while the backend stores the reel metadata too. For cross-device playback later, swap this to Cloudinary or S3 upload.</Text>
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
