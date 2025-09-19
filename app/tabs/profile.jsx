import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useCircle } from "../../contexts/circleUp";

export default function ProfileScreen() {
  const { user, logOut } = useCircle();
  const router = useRouter();

  const initials = user?.name ? user.name.charAt(0).toUpperCase() : "U";

  return (
    <View style={styles.container}>
      <LinearGradient colors={["#6c5ce7", "#a29bfe"]} style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <Text style={styles.name}>{user?.name || "Guest User"}</Text>
        <Text style={styles.email}>{user?.email || "user@example.com"}</Text>
      </LinearGradient>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.button, styles.logoutButton]}
          onPress={() => {
            logOut();
            router.replace("/");
          }}
        >
          <Text style={styles.buttonText}>Log Out</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fffef9" },
  header: { alignItems: "center", paddingVertical: 50, borderBottomLeftRadius: 40, borderBottomRightRadius: 40, marginBottom: 40, elevation: 5 },
  avatar: { width: 100, height: 100, borderRadius: 50, backgroundColor: "white", justifyContent: "center", alignItems: "center", marginBottom: 15 },
  avatarText: { fontSize: 42, fontWeight: "bold", color: "#6c5ce7" },
  name: { fontSize: 22, fontWeight: "bold", color: "white" },
  email: { fontSize: 16, color: "#f1f2f6", marginTop: 4 },
  actions: { alignItems: "center", marginTop: 20 },
  button: { width: "80%", paddingVertical: 15, borderRadius: 30, alignItems: "center", marginBottom: 15 },
  logoutButton: { backgroundColor: "#d63031" },
  buttonText: { color: "white", fontSize: 16, fontWeight: "600" },
});
