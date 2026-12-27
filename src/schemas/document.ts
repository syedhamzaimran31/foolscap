import type { JSONContent } from "@tiptap/core";
import { z } from "zod";

export const MAX_TITLE_LENGTH = 120;

const contentSchema = z.custom<JSONContent>(
  (value) => typeof value === "object" && value !== null && (value as JSONContent).type === "doc",
);

export const titleSchema = z.object({
  title: z.string().max(MAX_TITLE_LENGTH, `Use ${MAX_TITLE_LENGTH} characters or fewer.`),
});

export const createDocumentSchema = z.object({
  title: z.string().max(500).optional(),
  content: contentSchema.optional(),
});

export const saveContentSchema = z.strictObject({ content: contentSchema, version: z.int().positive() });

export const updateDocumentSchema = z.union([titleSchema.strict(), saveContentSchema]);

export const shareSchema = z.object({
  userId: z.string().min(1, "Choose a person.").max(100),
  role: z.enum(["VIEWER", "EDITOR"]),
});

export const unshareSchema = shareSchema.pick({ userId: true });

export type TitleInput = z.infer<typeof titleSchema>;
export type CreateDocumentInput = z.infer<typeof createDocumentSchema>;
export type SaveContentInput = z.infer<typeof saveContentSchema>;
export type ShareInput = z.infer<typeof shareSchema>;
