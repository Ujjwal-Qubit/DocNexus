export type AccessLevel = "PRIVATE" | "TEAM" | "PUBLIC";

export interface DocumentRecord {
  Document_Id: string;
  File_Name: string;
  Access_Level: AccessLevel;
  Uploaded_At: string;
}

export interface DocumentDetail extends DocumentRecord {
  Download_URL: string;
}
