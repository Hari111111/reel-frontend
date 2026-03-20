import { Ionicons } from "@expo/vector-icons";
import { CameraType, CameraView, useCameraPermissions, useMicrophonePermissions } from "expo-camera";
import { router } from "expo-router";
import { useRef, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";

export default function CameraScreen() {
  const cameraRef = useRef<CameraView | null>(null);
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [microphonePermission, requestMicrophonePermission] = useMicrophonePermissions();
  const [facing, setFacing] = useState<CameraType>("back");
  const [recording, setRecording] = useState(false);

  const ensurePermissions = async () => {
    const cameraGranted = cameraPermission?.granted || (await requestCameraPermission()).granted;
    const micGranted = microphonePermission?.granted || (await requestMicrophonePermission()).granted;
    return cameraGranted && micGranted;
  };

  const startRecording = async () => {
    const granted = await ensurePermissions();
    if (!granted || !cameraRef.current) {
      Alert.alert("Permission needed", "Camera and microphone access are required to record reels.");
      return;
    }

    try {
      setRecording(true);
      const video = await cameraRef.current.recordAsync({ maxDuration: 60 });
      if (video?.uri) {
        router.replace({ pathname: "/(tabs)/upload", params: { videoUri: video.uri } });
      }
    } catch (error) {
      Alert.alert("Recording failed", (error as Error).message);
    } finally {
      setRecording(false);
    }
  };

  const stopRecording = () => {
    cameraRef.current?.stopRecording();
  };

  if (!cameraPermission || !microphonePermission) {
    return <View style={styles.container} />;
  }

  return (
    <View style={styles.container}>
      <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing={facing} mode="video" mute={false} />

      <View style={styles.overlay} pointerEvents="box-none">
        <View style={styles.topBar}>
          <Pressable style={styles.iconButton} onPress={() => router.back()}>
            <Ionicons name="close" size={28} color="#fff" />
          </Pressable>
          <Pressable
            style={styles.iconButton}
            onPress={() => setFacing((current) => (current === "back" ? "front" : "back"))}
          >
            <Ionicons name="camera-reverse" size={26} color="#fff" />
          </Pressable>
        </View>

        <View style={styles.bottomBar}>
          <Text style={styles.helper}>{recording ? "Recording reel... tap again to stop" : "Tap to record your reel"}</Text>
          <Pressable style={[styles.recordButton, recording && styles.recording]} onPress={recording ? stopRecording : startRecording}>
            <View style={[styles.recordInner, recording && styles.recordInnerActive]} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000"
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "space-between"
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 56
  },
  bottomBar: {
    alignItems: "center",
    paddingBottom: 42,
    paddingHorizontal: 20
  },
  iconButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(0,0,0,0.34)",
    alignItems: "center",
    justifyContent: "center"
  },
  helper: {
    color: "#fff",
    marginBottom: 18,
    fontSize: 15
  },
  recordButton: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 4,
    borderColor: "#fff",
    alignItems: "center",
    justifyContent: "center"
  },
  recording: {
    borderColor: "#ff6b2c"
  },
  recordInner: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#ff3b30"
  },
  recordInnerActive: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: "#ff6b2c"
  }
});
