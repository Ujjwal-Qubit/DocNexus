import api from "./axios";
import type { ChatResponse, SourceDocument } from "../types/chat";
import type {
  Conversation,
  StoredMessage,
} from "../types/chat";

export const askQuestion = async (
  query: string
): Promise<ChatResponse> => {
  const response = await api.post(
    "/chat/",
    { query }
  );

  return response.data;
};

export const getSource = async (
  chunkId: string
): Promise<SourceDocument> => {
  const response = await api.get(
    `/chat/source/${chunkId}`
  );

  return response.data;
};

export const createConversation = async (
  title?: string
) => {
  const response = await api.post(
    "/chat/conversations",
    {
      title,
    }
  );

  return response.data;
};

export const getConversations = async (): Promise<
  Conversation[]
> => {
  const response = await api.get(
    "/chat/conversations"
  );

  return response.data;
};

export const getConversation = async (
  conversationId: string
): Promise<{
  conversation: Conversation;
  messages: StoredMessage[];
}> => {
  const response = await api.get(
    `/chat/conversations/${conversationId}`
  );

  return response.data;
};

export const sendMessage = async (
  conversationId: string,
  query: string
): Promise<ChatResponse> => {
  const response = await api.post(
    `/chat/conversations/${conversationId}/message`,
    {
      query,
    }
  );

  return response.data;
};

export const deleteConversation = async (
  conversationId: string
) => {
  const response = await api.delete(
    `/chat/conversations/${conversationId}`
  );

  return response.data;
};