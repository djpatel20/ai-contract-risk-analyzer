import { requireAdmin } from "@/lib/auth-guards";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Admin</h1>
      {children}
    </div>
  );
}
