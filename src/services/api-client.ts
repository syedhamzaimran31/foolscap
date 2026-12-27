import axios, { isAxiosError } from "axios";
import { EXPECTED_USER_HEADER } from "@/constants/session";
import { useSessionStore } from "@/stores/session-store";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export const apiClient = axios.create({ baseURL: "/api", withCredentials: true, timeout: 20_000 });

apiClient.interceptors.request.use((config) => {
  const { userId } = useSessionStore.getState();
  if (userId) config.headers.set(EXPECTED_USER_HEADER, userId);
  return config;
});

function messageFor(status: number, message?: string) {
  if (message) return message;
  return status === 413 ? "This is too large to save." : "Something went wrong. Please try again.";
}

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (!isAxiosError<{ message?: string }>(error)) return Promise.reject(error);
    const message = error.response
      ? messageFor(error.response.status, error.response.data?.message)
      : "Could not reach the server. Check your connection.";
    return Promise.reject(new ApiError(message, error.response?.status ?? 0));
  },
);
