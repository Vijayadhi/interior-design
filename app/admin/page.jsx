import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { adminSession } from "../../lib/auth";
import { db, siteMedia } from "../../lib/db";
import { AdminDashboard, AdminLogin } from "./controls";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const signedIn = await adminSession();
  return <main className="admin">
    <header className="admin-header"><Link href="/" className="wordmark">STILLFORM<span> STUDIO</span></Link><Link href="/" className="text-link">View site <ArrowUpRight size={16} /></Link></header>
    {signedIn ? <AdminDashboard media={siteMedia()} enquiries={db().prepare("SELECT * FROM enquiries ORDER BY created_at DESC, id DESC").all().map(row => ({ ...row }))} /> : <AdminLogin />}
  </main>;
}
