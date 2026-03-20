import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

export default function CameraScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Camera Recording is Native Only</Text>
      <Text style={styles.subtitle}>
        Reel recording with the device camera works on Android and iPhone builds. On web, use the gallery option for now.
      </Text>
      <Pressable style={styles.button} onPress={() => router.replace("/(tabs)/upload")}>
        <Text style={styles.buttonText}>Back to Upload</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#06070a"
  },
  title: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "800",
    textAlign: "center"
  },
  subtitle: {
    color: "#aeb9c9",
    textAlign: "center",
    marginTop: 14,
    lineHeight: 22,
    maxWidth: 360
  },
  button: {
    marginTop: 22,
    backgroundColor: "#ff6b2c",
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderRadius: 16
  },
  buttonText: {
    color: "#fff",
    fontWeight: "700"
  }
});
