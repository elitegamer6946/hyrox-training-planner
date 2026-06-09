import { useCallback, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useFocusEffect } from "expo-router";
import Animated, { FadeInRight, FadeInLeft } from "react-native-reanimated";
import { api } from "@/api";
import { colors, spacing, typography } from "@/design-system/tokens";

const SUGGESTIONS = [
  "How am I progressing?",
  "Missed workouts — what now?",
  "Wall ball & sled tips",
  "Managing fatigue",
];

interface Message {
  id: string;
  role: string;
  content: string;
}

export default function CoachScreen() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const listRef = useRef<FlatList>(null);

  useFocusEffect(
    useCallback(() => {
      api.getCoachMessages().then((d) => setMessages(d.messages));
    }, [])
  );

  async function send(text: string) {
    if (!text.trim() || loading) return;
    const userMsg: Message = { id: `u-${Date.now()}`, role: "user", content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);
    try {
      const { reply } = await api.sendCoachMessage(text);
      setMessages((prev) => [...prev, { id: `a-${Date.now()}`, role: "assistant", content: reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: `e-${Date.now()}`, role: "assistant", content: "CONNECTION ERROR — CHECK API SERVER." },
      ]);
    } finally {
      setLoading(false);
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={90}
    >
      <View style={styles.header}>
        <Text style={styles.title}>AI COACH</Text>
        <Text style={styles.sub}>PERFORMANCE ADVISOR</Text>
      </View>

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>DEPLOY COACHING QUERY</Text>
            <View style={styles.suggestions}>
              {SUGGESTIONS.map((s) => (
                <TouchableOpacity key={s} style={styles.chip} onPress={() => send(s)}>
                  <Text style={styles.chipText}>{s.toUpperCase()}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <Animated.View
            entering={item.role === "user" ? FadeInRight.duration(250) : FadeInLeft.duration(250)}
            style={[styles.bubble, item.role === "user" ? styles.user : styles.assistant]}
          >
            <Text style={[styles.bubbleText, item.role === "user" && styles.userText]}>{item.content}</Text>
          </Animated.View>
        )}
        ListFooterComponent={loading ? <Text style={styles.thinking}>PROCESSING...</Text> : null}
      />

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder="QUERY COACH..."
          placeholderTextColor={colors.textMuted}
        />
        <TouchableOpacity
          style={[styles.send, (!input.trim() || loading) && styles.sendDisabled]}
          onPress={() => send(input)}
          disabled={!input.trim() || loading}
        >
          <Text style={styles.sendText}>SEND</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { padding: spacing.lg, borderBottomWidth: 1, borderBottomColor: colors.border },
  title: { ...typography.heading, color: colors.textPrimary, fontSize: 18 },
  sub: { ...typography.label, color: colors.secondary, marginTop: 2 },
  list: { padding: spacing.lg, flexGrow: 1 },
  empty: { alignItems: "center", paddingVertical: spacing.xxxl },
  emptyText: { ...typography.subheading, color: colors.textMuted, marginBottom: spacing.lg },
  suggestions: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: spacing.sm },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 2,
  },
  chipText: { ...typography.label, color: colors.textSecondary, fontSize: 9 },
  bubble: { maxWidth: "88%", padding: spacing.md, marginBottom: spacing.sm, borderRadius: 4 },
  user: { alignSelf: "flex-end", backgroundColor: colors.primary },
  assistant: {
    alignSelf: "flex-start",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 3,
    borderLeftColor: colors.secondary,
  },
  bubbleText: { ...typography.body, color: colors.textPrimary, fontSize: 14 },
  userText: { color: "#fff" },
  thinking: { ...typography.label, color: colors.textMuted, paddingVertical: spacing.sm },
  inputRow: {
    flexDirection: "row",
    padding: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: spacing.sm,
    backgroundColor: colors.surface,
  },
  input: {
    flex: 1,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: colors.textPrimary,
    fontSize: 14,
  },
  send: {
    backgroundColor: colors.primary,
    paddingHorizontal: 18,
    justifyContent: "center",
    borderRadius: 4,
  },
  sendDisabled: { opacity: 0.4 },
  sendText: { ...typography.label, color: "#fff" },
});
