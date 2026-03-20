import { Link } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useAuth } from "../../src/context/AuthContext";

export default function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Reel Video</Text>
      <TextInput
        placeholder="Email"
        placeholderTextColor="#8792a6"
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
      />
      <TextInput
        placeholder="Password"
        placeholderTextColor="#8792a6"
        style={styles.input}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
      <Pressable
        style={styles.button}
        onPress={async () => {
          try {
            await login(email, password);
          } catch (error) {
            Alert.alert("Login failed", (error as Error).message);
          }
        }}
      >
        <Text style={styles.buttonText}>Login</Text>
      </Pressable>
      <Link href="/(auth)/signup" style={styles.link}>
        Create an account
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#06070a"
  },
  title: {
    color: "#fff",
    fontSize: 34,
    fontWeight: "800",
    marginBottom: 24
  },
  input: {
    backgroundColor: "#171c24",
    color: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 14
  },
  button: {
    backgroundColor: "#ff6b2c",
    padding: 16,
    borderRadius: 16,
    alignItems: "center"
  },
  buttonText: {
    color: "#fff",
    fontWeight: "700"
  },
  link: {
    color: "#c6d0df",
    marginTop: 20,
    textAlign: "center"
  }
});
