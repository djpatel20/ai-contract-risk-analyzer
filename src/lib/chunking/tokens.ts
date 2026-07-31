import { getEncoding } from "js-tiktoken";

let encoding: ReturnType<typeof getEncoding> | null = null;

export function countTokens(text: string): number {
  encoding ??= getEncoding("cl100k_base");
  return encoding.encode(text).length;
}
