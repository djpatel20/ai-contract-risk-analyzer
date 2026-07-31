import { z } from "zod";

export const ALLOWED_MIME_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document", // .docx
] as const;

export const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB
export const MAX_PAGE_COUNT = 300;

export const searchSchema = z.object({
  query: z.string().min(1).max(500),
  k: z.number().int().min(1).max(50).optional(),
});

export const chatRequestSchema = z.object({
  chatSessionId: z.string().uuid(),
  contractId: z.string().uuid(),
  messages: z.array(z.any()),
});

export const renameContractSchema = z.object({
  title: z.string().trim().min(1).max(200),
});
