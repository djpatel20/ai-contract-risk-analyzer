import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { AppError } from "@/lib/errors";

// ---- Server Component / Server Action guards (redirect on failure) ----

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

// ---- Route Handler guards (throw AppError -> JSON response, no redirect) ----

export async function requireUserApi() {
  const session = await auth();
  if (!session?.user) throw new AppError("Unauthorized", 401);
  return session.user;
}

export async function requireContractAccessApi(contractId: string) {
  const user = await requireUserApi();
  const contract = await prisma.contract.findUnique({
    where: { id: contractId },
    select: { id: true, userId: true },
  });
  if (!contract) throw new AppError("Not found", 404);
  if (contract.userId !== user.id) throw new AppError("Forbidden", 403);
  return { userId: user.id, contractId: contract.id };
}
