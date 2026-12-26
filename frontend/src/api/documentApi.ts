import api from "./axios";
import type {
  AccessLevel,
  DocumentDetail,
  DocumentRecord,
} from "../types/document";

export const uploadDocument = async (
  file: File,
  accessLevel: AccessLevel,
  teamId: string | null
) => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("access_level", accessLevel);
  if (teamId) formData.append("team_id", teamId);

  const response = await api.post("/documents/upload", formData);
  return response.data;
};

export const getDocuments = async (): Promise<DocumentRecord[]> => {
  const response = await api.get("/documents/");
  return response.data;
};

export const getDocumentById = async (
  documentId: string
): Promise<DocumentDetail> => {
  const response = await api.get(`/documents/${documentId}`);
  return response.data;
};

export const deleteDocument = async (documentId: string) => {
  const response = await api.delete(`/documents/${documentId}`);
  return response.data;
};

/**
 * Fetches the PDF as bytes (auth header attached automatically by the
 * axios interceptor) rather than linking directly to storage. MinIO sets
 * X-Frame-Options: DENY, so it can never be iframed directly — this proxies
 * through our own backend instead, and the caller turns the bytes into a
 * Blob URL for the <iframe>.
 */
export const streamDocument = async (documentId: string): Promise<Blob> => {
  const response = await api.get(`/documents/${documentId}/stream`, {
    responseType: "blob",
  });
  return response.data;
};
