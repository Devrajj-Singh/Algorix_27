import { pageMeta } from "@/lib/meta";
import { PageHeader } from "@/components/layout/PageHeader";
import { AdminPortal } from "@/components/admin/AdminPortal";

export const metadata = pageMeta("/admin", "Admin", "Organiser registration management, team directory, and CSV/JSON export.");

export default function AdminPage() {
  return (
    <>
      <PageHeader
        index="Organiser / Console"
        title="Admin portal"
        intro="Start or stop registrations, enforce team caps, view registered teams and teammate details, and export CSV/JSON."
      />
      <div className="shell section-tight">
        <AdminPortal />
      </div>
    </>
  );
}
