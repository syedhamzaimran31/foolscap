import { apiClient } from "./api-client";

export const signIn = (userId: string) => apiClient.post("/session", { userId });

export const signOut = () => apiClient.delete("/session");
