import { Ionicons } from "@expo/vector-icons";
import { CameraType, CameraView, useCameraPermissions, useMicrophonePermissions } from "expo-camera";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";

export default function CameraScreen() {
  const cameraRef = useRef<CameraView | null>(null);
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [microphonePermission, requestMicrophonePermission] = useMicrophonePermissions();
  const [facing, setFacing] = useState<CameraType>("back");
  const [recording, setRecording] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);

  useEffect(() => {
    return () => {
      cameraRef.current?.stopRecording();
    };
  }, []);

  const ensurePermissions = async () => {
    const cameraGranted = cameraPermission?.granted || (await requestCameraPermission()).granted;
    const micGranted = microphonePermission?.granted || (await requestMicrophonePermission()).granted;
    return cameraGranted && micGranted;
  };

  const requestAllPermissions = async () => {
    const granted = await ensurePermissions();
    if (!granted) {
      Alert.alert("Permission needed", "Enable camera and microphone access to record a reel.");
    }
  };

  const startRecording = async () => {
    const granted = await ensurePermissions();
    if (!granted) {
      Alert.alert("Permission needed", "Camera and microphone access are required to record reels.");
      return;
    }

    if (!cameraRef.current || !cameraReady) {
      Alert.alert("Camera not ready", "Please wait a moment and try recording again.");
      return;
    }

    try {
      setRecording(true);
      const video = await cameraRef.current.recordAsync({ maxDuration: 60 });
      if (video?.uri) {
        router.replace({ pathname: "/(tabs)/upload", params: { videoUri: video.uri } });
        return;
      }

      Alert.alert("Recording failed", "No video was captured. Please try again.");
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

  if (!cameraPermission.granted || !microphonePermission.granted) {
    return (
      <View style={styles.permissionScreen}>
        <Text style={styles.permissionTitle}>Camera Access Needed</Text>
        <Text style={styles.permissionText}>
          Reel recording on mobile uses your device camera and microphone to capture video.
        </Text>
        <Pressable style={styles.permissionButton} onPress={requestAllPermissions}>
          <Text style={styles.permissionButtonText}>Allow Camera and Mic</Text>
        </Pressable>
        <Pressable style={styles.secondaryButton} onPress={() => router.replace("/(tabs)/upload")}>
          <Text style={styles.secondaryButtonText}>Back to Upload</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        facing={facing}
        mode="video"
        mute={false}
        onCameraReady={() => setCameraReady(true)}
      />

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
  permissionScreen: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    backgroundColor: "#06070a"
  },
  permissionTitle: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "800",
    textAlign: "center"
  },
  permissionText: {
    color: "#aeb9c9",
    marginTop: 14,
    lineHeight: 22,
    textAlign: "center",
    maxWidth: 360
  },
  permissionButton: {
    marginTop: 24,
    backgroundColor: "#ff6b2c",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 16
  },
  permissionButtonText: {
    color: "#fff",
    fontWeight: "700"
  },
  secondaryButton: {
    marginTop: 14,
    paddingHorizontal: 18,
    paddingVertical: 12
  },
  secondaryButtonText: {
    color: "#dce4f1",
    fontWeight: "600"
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
