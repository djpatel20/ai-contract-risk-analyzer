import { mkdir, readFile, writeFile, unlink } from "node:fs/promises";
import { join } from "node:path";

// MVP: local filesystem. Swap for S3/Vercel Blob later behind this same
// three-function interface — no call site changes needed.
const UPLOAD_ROOT = join(process.cwd(), ".uploads");

export async function putObject(key: string, data: Buffer): Promise<void> {
  const path = join(UPLOAD_ROOT, key);
  await mkdir(join(path, ".."), { recursive: true });
  await writeFile(path, data);
}

export async function getObject(key: string): Promise<Buffer> {
  return readFile(join(UPLOAD_ROOT, key));
}

export async function deleteObject(key: string): Promise<void> {
  await unlink(join(UPLOAD_ROOT, key)).catch(() => {});
}
