import { put, del } from "@vercel/blob";

export async function putObject(key: string, data: Buffer): Promise<string> {
  const { url } = await put(key, data, { access: "private" });
  return url;
}

export async function getObject(url: string): Promise<Buffer> {
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${process.env.BLOB_READ_WRITE_TOKEN}` },
  });
  if (!res.ok) throw new Error(`Blob fetch failed: ${res.status} ${res.statusText}`);
  return Buffer.from(await res.arrayBuffer());
}

export async function deleteObject(url: string): Promise<void> {
  await del(url).catch(() => {});
}
