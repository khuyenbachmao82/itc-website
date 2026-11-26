import { getAdminSession } from "@/lib/auth";
import AdminHeader from "@/components/admin/AdminHeader";

export const instant = false;

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();

  if (!session) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col">
      <AdminHeader adminName={session.name || session.email} />
      <div className="flex-1">{children}</div>
    </div>
  );
}
