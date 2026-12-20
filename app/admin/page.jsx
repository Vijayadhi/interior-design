import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { adminSession } from "../../lib/auth";
import { db, siteMedia } from "../../lib/db";
import { siteProjects, studioContact, studioFigures } from "../../lib/site-data";
import { AdminDashboard, AdminLogin } from "./controls";
import { BrandLink } from "../brand";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await adminSession();
  const projects = session ? siteProjects() : [];
  return <main className="admin">
    <header className="admin-header"><BrandLink /><Link href="/" className="text-link">View site <ArrowUpRight size={16} /></Link></header>
    {session ? <AdminDashboard media={siteMedia()} projects={projects} figures={studioFigures(projects)} contact={studioContact()}
      requiresCurrentPassword={!session.recovery}
      enquiries={db().prepare("SELECT * FROM enquiries ORDER BY created_at DESC, id DESC").all().map(row => ({ ...row }))} /> : <AdminLogin />}
  </main>;
}
