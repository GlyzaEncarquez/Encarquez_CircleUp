import { useRouter } from "expo-router";
import { useState } from "react";
import {
    Alert,
    Dimensions,
    Keyboard,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { useCircle } from "../contexts/circleUp";

const { width, height } = Dimensions.get("window");

export default function SignUpScreen() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { createUser } = useCircle();
  const router = useRouter();

  const handleSignUp = async () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      Alert.alert("All fields are required");
      return;
    }

    const res = await createUser(name, email, password);
    if (res.success) {
      Alert.alert("Signed up successfully!");
      setName("");
      setEmail("");
      setPassword("");
      Keyboard.dismiss();
      router.push("/"); // redirect to login page
    } else {
      Alert.alert("Sign Up Failed", res.message);
    }
  };

  return (
    <View style={styles.container}>
      {/* Dog-like Spots */}
      {Array.from({ length: 25 }).map((_, i) => {
        const size = Math.random() > 0.5 ? 60 : 25; // big or small spot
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
        <Text style={styles.subtitle}>Create Account</Text>

        <TextInput
          style={styles.input}
          placeholder="Full Name"
          placeholderTextColor="#888"
          value={name}
          onChangeText={setName}
        />
        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor="#888"
          value={email}
          onChangeText={setEmail}
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor="#888"
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity style={styles.button} onPress={handleSignUp}>
          <Text style={styles.buttonText}>Sign Up</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.push("/")}>
          <Text style={styles.link}>Already have an account? Sign In</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fffef9", // off-white like dog fur
  },
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#2d3436",
  },
  subtitle: {
    fontSize: 22,
    fontWeight: "600",
    marginBottom: 30,
    color: "#636e72",
  },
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
  button: {
    backgroundColor: "#6c5ce7",
    paddingVertical: 15,
    paddingHorizontal: 60,
    borderRadius: 30,
    marginTop: 10,
    elevation: 3,
  },
  buttonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
  },
  link: {
    marginTop: 20,
    color: "#0984e3",
    fontSize: 16,
    textDecorationLine: "underline",
  },
  spot: {
    position: "absolute",
    backgroundColor: "rgba(0,0,0,0.15)", // gray/black dog spots
  },
});
