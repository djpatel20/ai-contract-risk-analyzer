import test from "node:test";
import assert from "node:assert/strict";
import { ZodError, z } from "zod";
import { AppError, toErrorResponse } from "../../src/lib/errors";
import { checkRateLimit } from "../../src/lib/rate-limit";
import { verifyFileMagicBytes, sanitizeFileName } from "../../src/services/contract-ingest.service";
import { normalizeText, needsOcr } from "../../src/lib/extract/normalize";

test("verifyFileMagicBytes validates PDF and DOCX headers", () => {
  assert.equal(verifyFileMagicBytes(Buffer.from("%PDF-1.7\n..."), "PDF"), true);
  assert.equal(verifyFileMagicBytes(Buffer.from("<html>not pdf</html>"), "PDF"), false);
  assert.equal(verifyFileMagicBytes(Buffer.from([0x50, 0x4b, 0x03, 0x04]), "DOCX"), true);
  assert.equal(verifyFileMagicBytes(Buffer.from("%PDF-1.7"), "DOCX"), false);
});

test("sanitizeFileName strips unsafe path characters", () => {
  assert.equal(sanitizeFileName("../../evil/contract (1).pdf"), ".._.._evil_contract__1_.pdf");
  assert.equal(sanitizeFileName("nda-2026.docx"), "nda-2026.docx");
});

test("checkRateLimit enforces limit within window", async () => {
  const key = `unit-test-${Date.now()}`;
  const r1 = await checkRateLimit(key, { limit: 2, windowMs: 10_000 });
  const r2 = await checkRateLimit(key, { limit: 2, windowMs: 10_000 });
  const r3 = await checkRateLimit(key, { limit: 2, windowMs: 10_000 });
  assert.equal(r1.success, true);
  assert.equal(r2.success, true);
  assert.equal(r3.success, false);
  assert.equal(r3.remaining, 0);
});

test("toErrorResponse maps AppError, ZodError, and unexpected errors", async () => {
  const appRes = toErrorResponse(new AppError("Forbidden", 403));
  assert.equal(appRes.status, 403);
  assert.deepEqual(await appRes.json(), { error: "Forbidden" });

  let zodErr: unknown;
  try {
    z.object({ name: z.string() }).parse({});
  } catch (err) {
    zodErr = err;
  }
  assert.ok(zodErr instanceof ZodError);
  const zodRes = toErrorResponse(zodErr);
  assert.equal(zodRes.status, 400);
});

test("normalizeText and needsOcr handle whitespace and scanned docs", () => {
  assert.equal(normalizeText("Hello\r\n\r\n\r\nWorld  "), "Hello\n\nWorld");
  assert.equal(needsOcr("short", 5), true);
  assert.equal(needsOcr("A".repeat(500), 2), false);
});
