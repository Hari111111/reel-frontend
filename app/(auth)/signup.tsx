import { Link } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput } from "react-native";
import { useAuth } from "../../src/context/AuthContext";

export default function SignupScreen() {
  const { signup } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", username: "", password: "" });

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Create account</Text>
      {(["name", "email", "username", "password"] as const).map((field) => (
        <TextInput
          key={field}
          placeholder={field[0].toUpperCase() + field.slice(1)}
          placeholderTextColor="#8792a6"
          style={styles.input}
          value={form[field]}
          onChangeText={(value) => setForm((current) => ({ ...current, [field]: value }))}
          autoCapitalize={field === "name" ? "words" : "none"}
          secureTextEntry={field === "password"}
        />
      ))}
      <Pressable
        style={styles.button}
        onPress={async () => {
          try {
            await signup(form);
          } catch (error) {
            Alert.alert("Signup failed", (error as Error).message);
          }
        }}
      >
        <Text style={styles.buttonText}>Sign up</Text>
      </Pressable>
      <Link href="/(auth)/login" style={styles.link}>
        Already have an account?
      </Link>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#06070a"
  },
  title: {
    color: "#fff",
    fontSize: 32,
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
