import { prisma } from "@/lib/db";
import { getObject } from "@/lib/storage/blob";
import { extractDocument } from "@/lib/extract";
import type { ExtractedDoc } from "@/types/contract";

export async function extractVersionText(versionId: string): Promise<ExtractedDoc> {
  const version = await prisma.contractVersion.findUniqueOrThrow({
    where: { id: versionId },
    select: { storageKey: true, sourceFormat: true },
  });

  const buf = await getObject(version.storageKey);
  const doc = await extractDocument(buf, version.sourceFormat);

  await prisma.contractVersion.update({
    where: { id: versionId },
    data: {
      extractedText: doc.text,
      pageCount: doc.pageCount,
      charCount: doc.text.length,
      pageOffsets: doc.pageOffsets,
      extractedAt: new Date(),
    },
  });

  return doc;
}
