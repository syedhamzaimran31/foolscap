import type { CreateDocumentInput, SaveContentInput, ShareInput, TitleInput } from "@/schemas/document";
import type { DocumentDetail, DocumentLists } from "@/types/document";
import { apiClient } from "./api-client";

export const getDocuments = async () => (await apiClient.get<DocumentLists>("/documents")).data;

export const getDocument = async (id: string) => (await apiClient.get<DocumentDetail>(`/documents/${id}`)).data;

export const createDocument = async (input: CreateDocumentInput) =>
  (await apiClient.post<{ id: string }>("/documents", input)).data;

export const importDocument = async (file: File) => {
  const form = new FormData();
  form.append("file", file);
  return (await apiClient.post<{ id: string }>("/documents/import", form)).data;
};

export const renameDocument = async (id: string, input: TitleInput) =>
  (await apiClient.patch<{ title: string }>(`/documents/${id}`, input)).data;

export const saveContent = async (id: string, input: SaveContentInput) =>
  (await apiClient.patch<{ version: number }>(`/documents/${id}`, input)).data;

export const deleteDocument = (id: string) => apiClient.delete(`/documents/${id}`);

export const shareDocument = (id: string, input: ShareInput) => apiClient.put(`/documents/${id}/shares`, input);

export const unshareDocument = (id: string, userId: string) =>
  apiClient.delete(`/documents/${id}/shares`, { data: { userId } });
