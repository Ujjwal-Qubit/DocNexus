import { create } from "zustand";

import {
  getDocuments,
  uploadDocument,
  deleteDocument,
} from "../api/documentApi";
import type { AccessLevel, DocumentRecord } from "../types/document";

interface DocumentState {
  documents: DocumentRecord[];
  loading: boolean;
  uploading: boolean;
  error: string;
  notice: string;

  fetch: () => Promise<void>;
  upload: (
    file: File,
    accessLevel: AccessLevel,
    teamId: string | null
  ) => Promise<boolean>;
  remove: (documentId: string) => Promise<void>;
  dismiss: () => void;
}

export const useDocumentStore = create<DocumentState>((set, get) => ({
  documents: [],
  loading: false,
  uploading: false,
  error: "",
  notice: "",

  fetch: async () => {
    set({ loading: true, error: "" });
    try {
      set({ documents: await getDocuments(), loading: false });
    } catch (err) {
      console.error(err);
      set({ loading: false, error: "Couldn't load your documents." });
    }
  },

  upload: async (file, accessLevel, teamId) => {
    set({ uploading: true, error: "", notice: "" });
    try {
      await uploadDocument(file, accessLevel, teamId);
      await get().fetch();
      set({ uploading: false, notice: `${file.name} is indexed and ready.` });
      return true;
    } catch (err) {
      console.error(err);
      set({ uploading: false, error: `Couldn't upload ${file.name}.` });
      return false;
    }
  },

  remove: async (documentId) => {
    // Optimistic: pull it from the list, restore if the server disagrees.
    const previous = get().documents;
    set({
      documents: previous.filter((d) => d.Document_Id !== documentId),
      error: "",
      notice: "",
    });

    try {
      await deleteDocument(documentId);
      set({ notice: "Document deleted." });
    } catch (err) {
      console.error(err);
      set({ documents: previous, error: "Couldn't delete that document." });
    }
  },

  dismiss: () => set({ error: "", notice: "" }),
}));
