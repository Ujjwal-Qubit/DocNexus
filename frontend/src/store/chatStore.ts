import { create } from "zustand";

import {
  createConversation,
  sendMessage,
  getConversation,
  deleteConversation,
} from "../api/chatApi";
import type { Message, StoredMessage } from "../types/chat";

const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : String(Date.now() + Math.random());

/** The server stores messages in PascalCase; the UI works in camelCase. */
const toMessage = (stored: StoredMessage): Message => ({
  id: newId(),
  role: stored.Role,
  content: stored.Content,
  sources: stored.Sources,
});

interface ChatState {
  /** The conversation the current messages belong to. null = unsaved new chat. */
  conversationId: string | null;
  title: string;
  messages: Message[];
  loading: boolean; // awaiting an answer
  loadingHistory: boolean; // fetching past messages
  error: string;

  startNew: () => void;
  loadConversation: (id: string) => Promise<void>;
  ask: (query: string) => Promise<string | null>;
  removeCurrent: () => Promise<void>;
  dismissError: () => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  conversationId: null,
  title: "",
  messages: [],
  loading: false,
  loadingHistory: false,
  error: "",

  startNew: () =>
    set({ conversationId: null, title: "", messages: [], error: "" }),

  loadConversation: async (id) => {
    // Already showing this one — skip. This also guards against React's
    // double-invoked effects and the navigation right after a new chat is
    // created (where the store already holds the correct messages).
    if (get().conversationId === id) return;

    set({
      conversationId: id,
      title: "",
      messages: [],
      error: "",
      loadingHistory: true,
    });

    try {
      const data = await getConversation(id);
      set({
        title: data.conversation.Title,
        messages: data.messages.map(toMessage),
        loadingHistory: false,
      });
    } catch (err) {
      console.error(err);
      set({ loadingHistory: false, error: "Couldn't load this conversation." });
    }
  },

  ask: async (query) => {
    const trimmed = query.trim();
    if (!trimmed || get().loading) return null;

    // Show the question immediately.
    set((state) => ({
      messages: [
        ...state.messages,
        { id: newId(), role: "user", content: trimmed },
      ],
      loading: true,
      error: "",
    }));

    try {
      let id = get().conversationId;

      // First message of a brand-new chat: create the conversation first.
      if (!id) {
        const conversation = await createConversation();
        id = conversation.Conversation_Id;
        set({ conversationId: id });
      }

      if (!id) throw new Error("Conversation ID could not be initialized");
      const data = await sendMessage(id, trimmed);

      set((state) => ({
        messages: [
          ...state.messages,
          {
            id: newId(),
            role: "assistant",
            content: data.answer,
            sources: data.sources,
          },
        ],
        loading: false,
      }));

      return id;
    } catch (err) {
      console.error(err);
      set({
        loading: false,
        error: "Couldn't reach the answer service. Try asking again.",
      });
      return null;
    }
  },

  removeCurrent: async () => {
    const id = get().conversationId;
    if (!id) return;
    await deleteConversation(id);
    set({ conversationId: null, title: "", messages: [], error: "" });
  },

  dismissError: () => set({ error: "" }),
}));
