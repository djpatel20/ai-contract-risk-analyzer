import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";

export async function requireUser() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  return session.user;
}

export async function requireAdmin() {
  const user = await requireUser();
  // Re-read from the DB: the JWT role claim can be stale.
  const fresh = await prisma.user.findUnique({
    where: { id: user.id },
    select: { role: true },
  });
  if (fresh?.role !== "ADMIN") redirect("/dashboard?error=forbidden");
  return user;
}

export async function requireContractAccess(contractId: string) {
  const user = await requireUser();
  const contract = await prisma.contract.findUnique({
    where: { id: contractId },
    select: { id: true, userId: true },
  });
  if (!contract || contract.userId !== user.id) redirect("/contracts?error=not_found");
  return { userId: user.id, contractId: contract.id };
}
