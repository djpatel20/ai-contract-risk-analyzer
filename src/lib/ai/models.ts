// Registry of model ids in use. Centralized so a model swap is a one-line
// change instead of a grep across services.
export const MODELS = {
  chat: "gemini-3.6-flash",
  extraction: "gemini-3.6-flash",
  reduce: "gemini-3.6-flash",
} as const;

export const SUMMARY_PROMPT_VERSION = "summary/v1";
export const RISK_PROMPT_VERSION = "risk/v1";
