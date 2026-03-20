import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
import { apiRequest } from "../src/api/client";
import { Comment, PaginatedResponse } from "../src/types";

type CommentsModalProps = {
  visible: boolean;
  videoId: string | null;
  onClose: () => void;
  onCommentAdded?: () => void;
};

export const CommentsModal = ({ visible, videoId, onClose, onCommentAdded }: CommentsModalProps) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!visible || !videoId) {
      return;
    }

    const loadComments = async () => {
      setLoading(true);
      try {
        const response = await apiRequest<PaginatedResponse<Comment>>(
          `/videos/${videoId}/comments?page=1&limit=30`,
          { auth: true }
        );
        setComments(response.items);
      } catch {
        setComments([]);
      } finally {
        setLoading(false);
      }
    };

    loadComments();
  }, [visible, videoId]);

  const submitComment = async () => {
    if (!videoId || !text.trim() || submitting) {
      return;
    }

    setSubmitting(true);
    try {
      const response = await apiRequest<{ comment: Comment }>(`/videos/${videoId}/comments`, {
        method: "POST",
        auth: true,
        body: JSON.stringify({ text: text.trim() })
      });

      setComments((current) => [response.comment, ...current]);
      setText("");
      onCommentAdded?.();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={styles.dismissArea} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.title}>Comments</Text>

          {loading ? (
            <View style={styles.centered}>
              <ActivityIndicator color="#fff" />
            </View>
          ) : (
            <FlatList
              data={comments}
              keyExtractor={(item) => item._id}
              contentContainerStyle={comments.length ? styles.list : styles.emptyWrap}
              renderItem={({ item }) => (
                <View style={styles.commentRow}>
                  {item.user.avatarUrl ? (
                    <Image source={{ uri: item.user.avatarUrl }} style={styles.avatar} />
                  ) : (
                    <View style={[styles.avatar, styles.avatarFallback]} />
                  )}
                  <View style={styles.commentBody}>
                    <Text style={styles.username}>@{item.user.username}</Text>
                    <Text style={styles.commentText}>{item.text}</Text>
                  </View>
                </View>
              )}
              ListEmptyComponent={<Text style={styles.emptyText}>No comments yet. Start the conversation.</Text>}
            />
          )}

          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              placeholder="Add a comment"
              placeholderTextColor="#8b96a8"
              value={text}
              onChangeText={setText}
            />
            <Pressable style={styles.postButton} onPress={submitComment}>
              <Text style={styles.postText}>{submitting ? "..." : "Post"}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "flex-end"
  },
  dismissArea: {
    flex: 1
  },
  sheet: {
    maxHeight: "72%",
    backgroundColor: "#0b1017",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 24
  },
  handle: {
    alignSelf: "center",
    width: 52,
    height: 5,
    borderRadius: 999,
    backgroundColor: "#374151",
    marginBottom: 12
  },
  title: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 14
  },
  centered: {
    height: 240,
    alignItems: "center",
    justifyContent: "center"
  },
  list: {
    paddingBottom: 12
  },
  emptyWrap: {
    minHeight: 200,
    justifyContent: "center"
  },
  emptyText: {
    color: "#aeb9c9",
    textAlign: "center"
  },
  commentRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19
  },
  avatarFallback: {
    backgroundColor: "#222a35"
  },
  commentBody: {
    flex: 1
  },
  username: {
    color: "#fff",
    fontWeight: "700",
    marginBottom: 4
  },
  commentText: {
    color: "#edf2f7",
    lineHeight: 20
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: "#1f2937",
    paddingTop: 14
  },
  input: {
    flex: 1,
    backgroundColor: "#151b24",
    color: "#fff",
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12
  },
  postButton: {
    backgroundColor: "#ff6b2c",
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12
  },
  postText: {
    color: "#fff",
    fontWeight: "700"
  }
});
