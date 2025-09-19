// app/viewChat.jsx
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getDocs,
    onSnapshot,
    orderBy,
    query,
    serverTimestamp,
    updateDoc,
    where,
} from "firebase/firestore";
import { useEffect, useState } from "react";
import {
    Alert,
    FlatList,
    Keyboard,
    KeyboardAvoidingView,
    Modal,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from "react-native";
import { useCircle } from "../contexts/circleUp";
import { db } from "../firebaseConfig";

export default function ViewChat() {
  const router = useRouter();
  const { chatId, otherUser } = useLocalSearchParams();
  const { user } = useCircle();

  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [otherUserName, setOtherUserName] = useState(otherUser || "Unknown");

  // Modal state
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [editText, setEditText] = useState("");

  // Fetch other user's name by email
  useEffect(() => {
    if (!otherUser) return;

    async function fetchOtherUser() {
      const usersRef = collection(db, "Users");
      const q = query(usersRef, where("email", "==", otherUser));
      const snapshot = await getDocs(q);
      if (!snapshot.empty) {
        const userData = snapshot.docs[0].data();
        setOtherUserName(userData.name || otherUser);
      }
    }

    fetchOtherUser();
  }, [otherUser]);

  // Real-time messages
  useEffect(() => {
    if (!chatId) return;

    const q = query(
      collection(db, "Chats", chatId, "messages"),
      orderBy("createdAt", "asc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setMessages(msgs);
    });

    return unsubscribe;
  }, [chatId]);

  // Send message
  const sendMessage = async () => {
    if (!newMessage.trim() || !user?.email || !chatId) return;

    try {
      await addDoc(collection(db, "Chats", chatId, "messages"), {
        text: newMessage,
        sender: user.email,
        createdAt: serverTimestamp(),
      });
      setNewMessage("");
    } catch (err) {
      console.error("❌ Error sending message:", err);
    }
  };

  // Open modal on long press
  const handleLongPress = (message) => {
    if (message.sender !== user.email) return;
    setSelectedMessage(message);
    setEditText(message.text);
    setModalVisible(true);
  };

  // Edit message
  const handleEdit = async () => {
    if (!selectedMessage) return;
    const messageRef = doc(db, "Chats", chatId, "messages", selectedMessage.id);
    await updateDoc(messageRef, { text: editText });
    setModalVisible(false);
  };

  // Delete message
  const handleDelete = async () => {
    if (!selectedMessage) return;

    Alert.alert(
      "Delete Message?",
      "Are you sure you want to delete this message?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              const messageRef = doc(
                db,
                "Chats",
                chatId,
                "messages",
                selectedMessage.id
              );
              await deleteDoc(messageRef);
              setModalVisible(false);
            } catch (err) {
              console.error("❌ Error deleting message:", err);
            }
          },
        },
      ]
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={0} // 10px above keyboard
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={{ flex: 1 }}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color="white" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Chat with {otherUserName}</Text>
          </View>

          {/* Messages */}
          <FlatList
            data={messages}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity onLongPress={() => handleLongPress(item)}>
                <View
                  style={[
                    styles.messageBubble,
                    item.sender === user?.email
                      ? styles.myMessage
                      : styles.theirMessage,
                  ]}
                >
                  <Text
                    style={[
                      styles.messageText,
                      item.sender === user?.email && { color: "white" },
                    ]}
                  >
                    {item.text}
                  </Text>
                </View>
              </TouchableOpacity>
            )}
            contentContainerStyle={{ padding: 15 }}
            style={{ flex: 1 }}
          />

          {/* Input */}
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Type a message..."
              value={newMessage}
              onChangeText={setNewMessage}
            />
            <TouchableOpacity style={styles.sendButton} onPress={sendMessage}>
              <Ionicons name="send" size={20} color="white" />
            </TouchableOpacity>
          </View>

          {/* Modal */}
          <Modal
            transparent
            animationType="fade"
            visible={modalVisible}
            onRequestClose={() => setModalVisible(false)}
          >
            <View style={styles.modalOverlay}>
              <View style={styles.modalContainer}>
                <Text style={styles.modalTitle}>Edit Message</Text>
                <TextInput
                  style={styles.modalInput}
                  value={editText}
                  onChangeText={setEditText}
                  multiline
                />
                <View style={styles.modalButtons}>
                  <TouchableOpacity
                    style={styles.editButton}
                    onPress={handleEdit}
                  >
                    <Text style={styles.buttonText}>Save</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={handleDelete}
                  >
                    <Text style={styles.buttonText}>Delete</Text>
                  </TouchableOpacity>
                </View>
                <TouchableOpacity
                  onPress={() => setModalVisible(false)}
                  style={styles.cancelButton}
                >
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>
        </View>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fffef9" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#6c5ce7",
    paddingVertical: 15,
    paddingHorizontal: 20,
    paddingTop: 50,
    elevation: 5,
  },
  headerTitle: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
    marginLeft: 15,
  },
  messagesContainer: { padding: 15 },
  messageBubble: {
    maxWidth: "70%",
    padding: 12,
    borderRadius: 15,
    marginBottom: 10,
  },
  myMessage: {
    backgroundColor: "#6c5ce7",
    alignSelf: "flex-end",
    borderBottomRightRadius: 0,
  },
  theirMessage: {
    backgroundColor: "#dfe6e9",
    alignSelf: "flex-start",
    borderBottomLeftRadius: 0,
  },
  messageText: { fontSize: 16, color: "#2d3436" },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderTopWidth: 1,
    borderColor: "#ddd",
    backgroundColor: "white",
  },
  input: {
    flex: 1,
    backgroundColor: "#f1f2f6",
    padding: 12,
    borderRadius: 25,
    marginRight: 10,
  },
  sendButton: {
    backgroundColor: "#6c5ce7",
    padding: 12,
    borderRadius: 25,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    width: "85%",
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 25,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#2d3436",
    marginBottom: 15,
    textAlign: "center",
  },
  modalInput: {
    borderWidth: 1,
    borderColor: "#d1d8e0",
    borderRadius: 12,
    padding: 12,
    marginBottom: 20,
    fontSize: 16,
    backgroundColor: "#f8f9fa",
    maxHeight: 100,
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  editButton: {
    flex: 1,
    backgroundColor: "#6c5ce7",
    paddingVertical: 12,
    borderRadius: 12,
    marginRight: 10,
    alignItems: "center",
    shadowColor: "#6c5ce7",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  deleteButton: {
    flex: 1,
    backgroundColor: "#ff4757",
    paddingVertical: 12,
    borderRadius: 12,
    marginLeft: 10,
    alignItems: "center",
    shadowColor: "#ff4757",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  cancelButton: {
    marginTop: 15,
    alignItems: "center",
  },
  cancelText: {
    color: "#6c5ce7",
    fontSize: 15,
    fontWeight: "500",
  },
});
