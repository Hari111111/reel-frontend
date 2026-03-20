import { Redirect } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { useAuth } from "../src/context/AuthContext";

export default function IndexScreen() {
  const { loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#06070a" }}>
        <ActivityIndicator color="#fff" />
      </View>
    );
  }

  return <Redirect href="/(tabs)" />;
}
