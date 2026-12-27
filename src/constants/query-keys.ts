export const queryKeys = {
  documents: {
    all: ["documents"] as const,
    lists: ["documents", "lists"] as const,
    detail: (id: string) => ["documents", "detail", id] as const,
    rename: ["documents", "rename"] as const,
  },
} as const;
