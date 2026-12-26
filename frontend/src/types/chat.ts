export interface Source {
  citation: string;
  chunk_id: string;
  document_id: string;
  document_name: string;
  page_number: number;
  chunk_text: string;
}

export interface ChatResponse {
  answer: string;
  sources: Source[];
}

export interface SourceDocument {
  pdf_url: string;
  page_number?: number;
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: Source[];
}

export interface Conversation {
  Conversation_Id: string;
  Title: string;
  Last_Message?: string;
  Updated_At: string;
}

export interface StoredMessage {
  Role: "user" | "assistant";
  Content: string;
  Sources?: Source[];
  Created_At: string;
}