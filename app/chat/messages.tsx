import { router, useNavigation } from "expo-router";
import { useState, useEffect } from "react";
import {
  FlatList,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, spacing, borderRadius, shadows, typography } from "../../src/theme/designSystem";
import { useAuth } from "../../src/context/AuthContext";
import { useChatService, ChatUser, ChatMessage } from "../../src/services/chatService";

export default function ChatScreen() {
  const { user } = useAuth();
  const [selectedUser, setSelectedUser] = useState<ChatUser | null>(null);
  const [message, setMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [usersLoading, setUsersLoading] = useState(true);
  const [users, setUsers] = useState<ChatUser[]>([]);
  
  const {
    connected,
    messages,
    onlineUsers,
    sendChatMessage,
    getChatHistory,
    getChatUsers,
    markMessagesAsRead,
    startTyping,
    stopTyping,
  } = useChatService();

  useEffect(() => {
    if (user) {
      // Join chat when user is available
      console.log('Chat screen mounted, user:', user.id);
      loadChatUsers();
    }
  }, [user]);

  useEffect(() => {
    if (selectedUser) {
      // Load chat history when user is selected
      loadChatHistory();
      // Mark messages as read
      markMessagesAsRead(selectedUser.id);
    }
  }, [selectedUser]);

  const loadChatUsers = async () => {
    try {
      const chatUsers = await getChatUsers();
      setUsers(chatUsers);
      console.log('Loaded chat users:', chatUsers);
    } catch (error) {
      console.error('Error loading chat users:', error);
    } finally {
      setUsersLoading(false);
    }
  };

  const loadChatHistory = async () => {
    if (!selectedUser) return;
    
    setIsLoading(true);
    try {
      await getChatHistory(selectedUser.id);
    } catch (error) {
      console.error('Error loading chat history:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.username.toLowerCase().includes(searchQuery.toLowerCase())
  ).map(user => ({
    ...user,
    online: onlineUsers.includes(user.id) // Update online status in real-time
  }));

  const renderUserItem = ({ item }: { item: ChatUser }) => (
    <TouchableOpacity
      style={styles.userItem}
      onPress={() => setSelectedUser(item)}
    >
      <View style={styles.avatarContainer}>
        <Image source={{ uri: item.avatar }} style={styles.avatar} />
        <View style={[
          styles.onlineIndicator,
          onlineUsers.includes(item.id) && styles.activeIndicator
        ]} />
      </View>
      <View style={styles.userInfo}>
        <Text style={styles.userName}>{item.username}</Text>
        <Text style={styles.lastMessage} numberOfLines={1}>
          {item.lastMessage}
        </Text>
      </View>
      <View style={styles.rightInfo}>
        <Text style={styles.timeText}>{item.time}</Text>
        {item.unread > 0 && (
          <View style={styles.unreadBadge}>
            <Text style={styles.unreadText}>{item.unread}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  const renderMessage = ({ item }: { item: ChatMessage }) => {
    const isFromMe = item.sender === user?.id;
    
    return (
      <View
        style={[
          styles.messageContainer,
          isFromMe ? styles.myMessage : styles.otherMessage,
        ]}
      >
        <View
          style={[
            styles.messageBubble,
            isFromMe ? styles.myBubble : styles.otherBubble,
          ]}
        >
          <Text
            style={[
              styles.messageText,
              isFromMe ? styles.myMessageText : styles.otherMessageText,
            ]}
          >
            {item.text}
          </Text>
          <View style={styles.messageFooter}>
            <Text style={styles.timestamp}>{item.timestamp}</Text>
            {isFromMe && (
              <Ionicons 
                name={item.read ? "checkmark-done" : "checkmark"} 
                size={12} 
                color={colors.text.tertiary} 
              />
            )}
          </View>
        </View>
      </View>
    );
  };

  const handleSendMessage = async () => {
    if (!message.trim() || !selectedUser || !user) return;

    try {
      const result = await sendChatMessage(selectedUser.id, message.trim());
      if (result) {
        setMessage("");
        console.log('Message sent via Socket.IO:', result);
      } else {
        console.log('Message not sent - not connected');
      }
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const handleTyping = (text: string) => {
    setMessage(text);
    if (selectedUser) {
      if (text.length > 0) {
        startTyping(selectedUser.id);
      } else {
        stopTyping(selectedUser.id);
      }
    }
  };

  if (selectedUser) {
    return (
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        {/* Chat Header */}
        <View style={styles.chatHeader}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setSelectedUser(null)}
          >
            <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
          </TouchableOpacity>
          <View style={styles.chatUserInfo}>
            <Image source={{ uri: selectedUser.avatar }} style={styles.chatHeaderAvatar} />
            <View>
              <Text style={styles.chatHeaderName}>{selectedUser.username}</Text>
              <Text style={styles.chatHeaderStatus}>
                {onlineUsers.includes(selectedUser.id) ? "Online" : "Offline"}
              </Text>
              <Text style={styles.connectionStatus}>
                {connected ? "Connected" : "Connecting..."}
              </Text>
            </View>
          </View>
          <TouchableOpacity style={styles.moreButton}>
            <Ionicons name="ellipsis-vertical" size={20} color={colors.text.primary} />
          </TouchableOpacity>
        </View>

        {/* Messages */}
        <FlatList
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messagesList}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={() => (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No messages yet</Text>
            </View>
          )}
        />

        {/* Input */}
        <View style={styles.inputContainer}>
          <TouchableOpacity style={styles.attachButton}>
            <Ionicons name="attach" size={20} color={colors.text.secondary} />
          </TouchableOpacity>
          <TextInput
            style={styles.input}
            value={message}
            onChangeText={handleTyping}
            placeholder="Type a message..."
            placeholderTextColor={colors.text.tertiary}
            multiline
            maxLength={500}
          />
          <TouchableOpacity 
            style={[styles.sendButton, !message.trim() && styles.sendButtonDisabled]}
            onPress={handleSendMessage}
            disabled={!message.trim()}
          >
            <Ionicons name="send" size={20} color={colors.text.inverse} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.canGoBack() ? router.back() : router.replace('/(tabs)')}>
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Messages</Text>
        <TouchableOpacity style={styles.newChatButton}>
          <Ionicons name="create-outline" size={20} color={colors.text.primary} />
        </TouchableOpacity>
      </View>

      {/* Connection Status */}
      <View style={[
        styles.connectionBanner,
        connected ? styles.connectedBanner : styles.disconnectedBanner
      ]}>
        <Ionicons 
          name={connected ? "wifi" : "wifi-outline"} 
          size={16} 
          color={connected ? colors.text.inverse : colors.text.secondary} 
        />
        <Text style={[
          styles.connectionText,
          connected ? styles.connectedText : styles.disconnectedText
        ]}>
          {connected ? "Connected" : "Disconnected"}
        </Text>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={18} color={colors.text.tertiary} />
        <TextInput
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search messages..."
          placeholderTextColor={colors.text.tertiary}
        />
      </View>

      {/* Users List */}
      {usersLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary[500]} />
          <Text style={styles.loadingText}>Loading users...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredUsers}
          renderItem={renderUserItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.usersList}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={() => (
            <View style={styles.emptyContainer}>
              <Ionicons name="chatbubble-outline" size={48} color={colors.text.tertiary} />
              <Text style={styles.emptyText}>No other users found</Text>
              <Text style={styles.emptySubText}>Make sure other users are registered</Text>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.primary,
  },
  backButton: {
    padding: spacing.sm,
  },
  headerTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
  },
  newChatButton: {
    padding: spacing.sm,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.background.secondary,
    margin: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border.primary,
  },
  searchInput: {
    flex: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    fontSize: typography.sizes.base,
    color: colors.text.primary,
  },
  usersList: {
    paddingHorizontal: spacing.md,
  },
  userItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.primary,
  },
  avatarContainer: {
    position: "relative",
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: borderRadius.full,
  },
  onlineIndicator: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: borderRadius.full,
    backgroundColor: colors.status.success,
    borderWidth: 2,
    borderColor: colors.background.primary,
  },
  userInfo: {
    flex: 1,
    marginLeft: spacing.md,
  },
  userName: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs / 2,
  },
  lastMessage: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
  },
  rightInfo: {
    alignItems: "flex-end",
  },
  timeText: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
    marginBottom: spacing.xs / 2,
  },
  unreadBadge: {
    backgroundColor: colors.primary[500],
    borderRadius: borderRadius.full,
    minWidth: 18,
    height: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  unreadText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.text.inverse,
  },

  // Chat Screen
  chatHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.primary,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  chatUserInfo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    marginLeft: spacing.sm,
  },
  chatHeaderAvatar: {
    width: 42,
    height: 42,
    borderRadius: borderRadius.full,
    marginRight: spacing.sm,
    borderWidth: 2,
    borderColor: colors.border.primary,
  },
  chatHeaderName: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
  },
  chatHeaderStatus: {
    fontSize: typography.sizes.sm,
    color: colors.text.tertiary,
    fontWeight: typography.weights.medium,
  },
  moreButton: {
    padding: spacing.sm,
  },
  messagesList: {
    padding: spacing.md,
  },
  messageContainer: {
    flexDirection: "row",
    marginBottom: spacing.xs, // Reduced from spacing.sm
    alignItems: "flex-end",
    paddingHorizontal: spacing.md,
  },
  myMessage: {
    justifyContent: "flex-end",
  },
  otherMessage: {
    justifyContent: "flex-start",
  },
  messageAvatar: {
    width: 30,
    height: 30,
    borderRadius: borderRadius.full,
    marginRight: spacing.sm,
  },
  messageBubble: {
    maxWidth: "75%",
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.lg,
    minHeight: 40,
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  myBubble: {
    backgroundColor: colors.primary[500],
    borderBottomRightRadius: spacing.xs,
    alignSelf: "flex-end",
  },
  otherBubble: {
    backgroundColor: colors.background.secondary,
    borderBottomLeftRadius: spacing.xs,
    alignSelf: "flex-start",
    borderWidth: 1,
    borderColor: colors.border.primary,
  },
  messageText: {
    fontSize: typography.sizes.base,
    lineHeight: typography.lineHeights.normal,
    color: colors.text.primary,
  },
  myMessageText: {
    color: colors.text.inverse,
    fontWeight: typography.weights.medium,
  },
  otherMessageText: {
    color: colors.text.primary,
    fontWeight: typography.weights.normal,
  },
  timestamp: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
    marginTop: 2, // Reduced spacing
    alignSelf: "flex-end",
    fontStyle: "italic",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    backgroundColor: colors.background.primary,
    borderTopWidth: 1,
    borderTopColor: colors.border.primary,
    paddingBottom: spacing.lg, // Extra padding for bottom safe area
  },
  attachButton: {
    padding: spacing.sm,
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.full,
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border.primary,
  },
  input: {
    flex: 1,
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + spacing.xs,
    marginHorizontal: spacing.sm,
    fontSize: typography.sizes.base,
    color: colors.text.primary,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: colors.border.primary,
  },
  sendButton: {
    backgroundColor: colors.primary[500],
    width: 40,
    height: 40,
    borderRadius: borderRadius.full,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: colors.primary[500],
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  sendButtonDisabled: {
    backgroundColor: colors.background.tertiary,
  },
  messageFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    marginTop: 2, // Reduced spacing
    gap: 4, // Reduced gap
  },
  connectionStatus: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
  },
  activeIndicator: {
    backgroundColor: colors.status.success,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: spacing.xl,
  },
  emptyText: {
    fontSize: typography.sizes.base,
    color: colors.text.tertiary,
    marginTop: spacing.sm,
  },
  emptySubText: {
    fontSize: typography.sizes.sm,
    color: colors.text.tertiary,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  connectionBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    gap: spacing.xs,
  },
  connectedBanner: {
    backgroundColor: colors.status.success,
  },
  disconnectedBanner: {
    backgroundColor: colors.background.secondary,
  },
  connectionText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  connectedText: {
    color: colors.text.inverse,
  },
  disconnectedText: {
    color: colors.text.secondary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: spacing.xl,
  },
  loadingText: {
    fontSize: typography.sizes.base,
    color: colors.text.tertiary,
    marginTop: spacing.sm,
  },
});
