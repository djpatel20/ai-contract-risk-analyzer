import type { ContractStatus, SourceFormat } from "@prisma/client";

export interface ContractListItem {
  id: string;
  title: string;
  counterparty: string | null;
  status: ContractStatus;
  createdAt: string;
  versions: { fileSize: number; sourceFormat: SourceFormat }[];
}
