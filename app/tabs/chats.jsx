// screens/ChatsScreen.js
import { useRouter } from "expo-router";
import { addDoc, collection, getDocs, query, where } from "firebase/firestore";
import { useEffect, useState } from "react";
import {
    FlatList,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { useCircle } from "../../contexts/circleUp";
import { db } from "../../firebaseConfig";

export default function ChatsScreen() {
  const { user } = useCircle();
  const [search, setSearch] = useState("");
  const [chatUsers, setChatUsers] = useState([]); // users with chat
  const [allUsers, setAllUsers] = useState([]); // all users in DB
  const router = useRouter();

  // Fetch chat users with name & email
  useEffect(() => {
    if (!user?.email) return;

    async function fetchChats() {
      const chatsRef = collection(db, "Chats");
      const q = query(chatsRef, where("participants", "array-contains", user.email));
      const querySnapshot = await getDocs(q);

      const users = [];
      for (const docSnap of querySnapshot.docs) {
        const data = docSnap.data();
        const otherUserEmail = data.participants.find((p) => p !== user.email);
        if (otherUserEmail) {
          // fetch name from Users collection
          const userQuery = query(collection(db, "Users"), where("email", "==", otherUserEmail));
          const userSnapshot = await getDocs(userQuery);
          const userData = userSnapshot.docs[0]?.data();
          users.push({
            email: otherUserEmail,
            name: userData?.name || otherUserEmail,
            chatId: data.id,
          });
        }
      }

      setChatUsers(users);
    }

    fetchChats();
  }, [user]);

  // Fetch all users for search
  useEffect(() => {
    if (!user?.email) return;

    async function fetchAllUsers() {
      const usersRef = collection(db, "Users");
      const querySnapshot = await getDocs(usersRef);
      const usersData = querySnapshot.docs
        .map((doc) => doc.data())
        .filter((u) => u.email !== user.email)
        .map((u) => ({ email: u.email, name: u.name }));
      setAllUsers(usersData);
    }

    fetchAllUsers();
  }, [user]);

  // Display chatUsers by default; show allUsers if searching
  const displayedUsers = search
    ? allUsers.filter(
        (u) =>
          u.name?.toLowerCase().includes(search.toLowerCase()) ||
          u.email.toLowerCase().includes(search.toLowerCase())
      )
    : chatUsers;

  const openChat = async (otherUser) => {
    const chatId = [user.email, otherUser.email].sort().join("_");

    // Check if chat exists
    const chatsRef = collection(db, "Chats");
    const q = query(chatsRef, where("id", "==", chatId));
    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      await addDoc(chatsRef, {
        participants: [user.email, otherUser.email],
        lastMessage: "",
        createdAt: new Date(),
        id: chatId,
      });
    }

    router.push({
      pathname: "/viewChat",
      params: { chatId, otherUser: otherUser.email },
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Chats</Text>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search users..."
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <View style={{ flex: 1 }}>
        <FlatList
          data={displayedUsers}
          keyExtractor={(item) => item.email}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.chatItem} onPress={() => openChat(item)}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {item.name?.[0]?.toUpperCase() || item.email[0].toUpperCase()}
                </Text>
              </View>
              <View style={styles.userInfo}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.email}>{item.email}</Text>
              </View>
            </TouchableOpacity>
          )}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fffef9", paddingTop: 50 },
  header: { fontSize: 28, fontWeight: "bold", paddingHorizontal: 20, marginBottom: 10 },
  searchContainer: { paddingHorizontal: 20, marginBottom: 15 },
  searchInput: { backgroundColor: "#f1f2f6", padding: 12, borderRadius: 25, fontSize: 16 },
  chatItem: { flexDirection: "row", alignItems: "center", padding: 15, borderBottomWidth: 1, borderBottomColor: "#eee" },
  avatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: "#6c5ce7", justifyContent: "center", alignItems: "center", marginRight: 15 },
  avatarText: { fontSize: 20, color: "white", fontWeight: "bold" },
  userInfo: { flex: 1 },
  name: { fontSize: 16, fontWeight: "bold" },
  email: { color: "#636e72" },
});
