import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Dimensions,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useCircle } from "../contexts/circleUp";

const { width, height } = Dimensions.get("window");

export default function SignInScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false); // new state
  const { signIn } = useCircle();
  const router = useRouter();

  const handleSignIn = async () => {
    if (!email || !password) {
      Alert.alert("Missing fields", "Please enter both email and password.");
      return;
    }

    try {
      const result = await signIn(email, password);
      if (result.success) {
        Alert.alert("✅ Login Successful");
        router.push("/tabs/chats");
      } else {
        Alert.alert("❌ Failed", result.message);
      }
    } catch (err) {
      console.error("SignIn error:", err);
      Alert.alert("Error", "Something went wrong. Try again.");
    }
  };

  return (
    <View style={styles.container}>
      {/* Dog-like Spots */}
      {Array.from({ length: 25 }).map((_, i) => {
        const size = Math.random() > 0.5 ? 60 : 25;
        return (
          <View
            key={i}
            style={[
              styles.spot,
              {
                width: size,
                height: size,
                borderRadius: size / 2,
                top: Math.random() * height,
                left: Math.random() * width,
              },
            ]}
          />
        );
      })}

      {/* Overlay content */}
      <View style={styles.overlay}>
        <Text style={styles.title}>CircleUp</Text>
        <Text style={styles.subtitle}>Sign In</Text>

        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor="#888"
          value={email}
          onChangeText={setEmail}
        />

        <View style={styles.passwordContainer}>
          <TextInput
            style={[styles.input, { flex: 1, marginBottom: 0 }]}
            placeholder="Password"
            placeholderTextColor="#888"
            secureTextEntry={!showPassword}
            value={password}
            onChangeText={setPassword}
          />
          <TouchableOpacity
            style={styles.eyeIcon}
            onPress={() => setShowPassword(!showPassword)}
          >
            <Ionicons
              name={showPassword ? "eye-off" : "eye"}
              size={24}
              color="#888"
            />
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.button} onPress={handleSignIn}>
          <Text style={styles.buttonText}>Sign In</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.push("/signup")}>
          <Text style={styles.link}>Create an account</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fffef9" },
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  title: { fontSize: 36, fontWeight: "bold", color: "#2d3436" },
  subtitle: { fontSize: 22, fontWeight: "600", marginBottom: 30, color: "#636e72" },
  input: {
    width: "90%",
    backgroundColor: "rgba(255,255,255,0.95)",
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#ccc",
  },
  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    width: "90%",
    marginBottom: 15,
  },
  eyeIcon: {
    padding: 10,
    position: "absolute",
    right: 10,
  },
  button: {
    backgroundColor: "#6c5ce7",
    paddingVertical: 15,
    paddingHorizontal: 60,
    borderRadius: 30,
    marginTop: 10,
    elevation: 3,
  },
  buttonText: { color: "white", fontSize: 18, fontWeight: "bold" },
  link: { marginTop: 20, color: "#0984e3", fontSize: 16, textDecorationLine: "underline" },
  spot: { position: "absolute", backgroundColor: "rgba(0,0,0,0.15)" },
});
