import { View, Text, StyleSheet } from "react-native";

export default function ChatPage() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Chat Page</Text>
      <Text style={styles.subtitle}>This is the chat page</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
  },
});
