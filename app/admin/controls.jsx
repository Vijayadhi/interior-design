"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Folder, ImagePlus, Images, Inbox, LayoutDashboard, LockKeyhole, LogOut, Mail, Trash2, UploadCloud } from "lucide-react";
import { placements, statuses } from "../../lib/content";
import { FigureSettings, ContactSettings, PasswordSettings, ProjectsPanel } from "./settings";

async function request(path, method, body) {
  const payload = body instanceof FormData ? { body } : { body: JSON.stringify(body), headers: { "Content-Type": "application/json" } };
  const response = await fetch(path, { method, ...payload });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "The request could not be completed.");
}

export function AdminLogin() {
  const router = useRouter();
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  async function submit(event) {
    event.preventDefault();
    setNotice("");
    setSaving(true);
    try {
      await request("/api/admin/session", "POST", { password: new FormData(event.currentTarget).get("password") });
      router.refresh();
    } catch (error) {
      setNotice(error.message);
    } finally {
      setSaving(false);
    }
  }
  return <form className="admin-panel admin-login" method="post" action="/api/admin/session" onSubmit={submit}><p className="eyebrow"><span /> Studio admin</p><h1>Sign in</h1><label>Password<input type="password" name="password" autoComplete="current-password" maxLength={256} required /></label><button className="button button-dark" disabled={saving}>{saving ? "Signing in…" : "Sign in"}</button>{notice && <p role="alert">{notice}</p>}</form>;
}

export function AdminDashboard({ media, enquiries, projects, figures, contact, requiresCurrentPassword }) {
  const router = useRouter();
  const [tab, setTab] = useState("Overview");
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState("all");
  const [enquiryFilter, setEnquiryFilter] = useState("all");
  const [placement, setPlacement] = useState("hero");
  const [dimensions, setDimensions] = useState(null);
  const rule = placements[placement];
  const matched = dimensions && dimensions.width === rule.width && dimensions.height === rule.height;
  const closest = dimensions && Object.values(placements).reduce((best, candidate) => {
    const score = item => Math.abs(Math.log(dimensions.width / item.width)) + Math.abs(Math.log(dimensions.height / item.height));
    return score(candidate) < score(best) ? candidate : best;
  });
  const navigation = [["Overview", LayoutDashboard], ["Studio figures", LayoutDashboard], ["Projects", Folder], ["Media library", Images],
    ["Enquiries", Inbox], ["Contact details", Mail], ["Password", LockKeyhole]];
  const metrics = [["Uploaded images", media.length, Images], ["New enquiries", enquiries.filter(item => item.status === "new").length, Mail], ["Total enquiries", enquiries.length, Inbox]];

  async function mutate(path, method, body, message) {
    setBusy(true);
    setNotice(null);
    try {
      await request(path, method, body);
      if (message) setNotice({ message });
      router.refresh();
      return true;
    } catch (error) {
      setNotice({ error: true, message: error.message });
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function inspect(event) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    setDimensions(null);
    if (!file) return;
    try {
      const bitmap = await createImageBitmap(file);
      if (input.files?.[0] === file) setDimensions({ width: bitmap.width, height: bitmap.height });
      bitmap.close();
    } catch {
      if (input.files?.[0] === file) setNotice({ error: true, message: "The browser could not read that image." });
    }
  }

  async function upload(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (await mutate("/api/admin/media", "POST", new FormData(form), "Image published.")) {
      form.reset();
      setPlacement("hero");
      setDimensions(null);
    }
  }

  return <div className="admin-layout">
    <aside className="admin-sidebar">
      <nav aria-label="Administration">{navigation.map(([name, Icon]) => <button key={name} aria-current={tab === name ? "page" : undefined} onClick={() => { setTab(name); setNotice(null); }}><Icon size={18} /> {name}</button>)}</nav>
      <button disabled={busy} onClick={() => mutate("/api/admin/session", "DELETE", null)}><LogOut size={18} /> Sign out</button>
    </aside>
    <div className="admin-content">
      <div className="admin-title"><div><p className="eyebrow"><span /> Studio admin</p><h1>{tab}</h1></div>{tab === "Overview" && <button className="button button-dark" onClick={() => setTab("Media library")}><ImagePlus size={17} /> Upload image</button>}</div>
      {notice && <p className="admin-notice" role={notice.error ? "alert" : "status"}>{notice.message}</p>}
      {tab === "Overview" && <>
        <div className="metrics">{metrics.map(([name, value, Icon]) => <div className="admin-panel metric" key={name}><Icon size={21} /><p>{name}</p><strong>{value}</strong></div>)}</div>
        <section className="admin-panel"><h2>Recent enquiries</h2>{enquiries.length ? enquiries.slice(0, 4).map(item => <button className="enquiry-link" key={item.id} onClick={() => setTab("Enquiries")}><span>{item.name} · {item.service}</span><span className="status">{item.status}</span></button>) : <p>Enquiries submitted through the website will appear here.</p>}</section>
      </>}
      {tab === "Studio figures" && <FigureSettings key={JSON.stringify(figures)} figures={figures} busy={busy} mutate={mutate} />}
      {tab === "Projects" && <ProjectsPanel projects={projects} busy={busy} mutate={mutate} />}
      {tab === "Contact details" && <ContactSettings contact={contact} busy={busy} mutate={mutate} />}
      {tab === "Password" && <PasswordSettings requiresCurrentPassword={requiresCurrentPassword} busy={busy} mutate={mutate} />}
      {tab === "Media library" && <>
        <form className="admin-panel upload-form" method="post" action="/api/admin/media" encType="multipart/form-data" onSubmit={upload}>
          <h2><UploadCloud size={23} /> Upload an image</h2>
          <div className="form-row">
            <label>Placement<select name="placement" value={placement} onChange={event => setPlacement(event.target.value)}>{Object.entries(placements).map(([key, item]) => <option key={key} value={key}>{item.label}</option>)}</select></label>
            {(placement === "cover" || placement === "gallery") && <label>Project<select name="project" required defaultValue=""><option value="" disabled>Select a project</option>{projects.map(item => <option key={item.slug} value={item.slug}>{item.title}</option>)}</select></label>}
          </div>
          <p className="placement-guide"><strong>{rule.width} × {rule.height} px required.</strong> {rule.hint}</p>
          <label>Image file<input type="file" name="image" accept="image/jpeg,image/png,image/webp" required onChange={inspect} /></label>
          {dimensions && <p className="placement-guide" role="status">{dimensions.width} × {dimensions.height} px. {matched ? "Matches this placement." : "Closest fit: " + closest.label + " (" + closest.width + " × " + closest.height + " px). Resize to the exact dimensions before uploading."}</p>}
          <label>Alternative text<input name="alt" required minLength={5} maxLength={180} placeholder="Describe the room and its focal point" /></label>
          <p>JPG, PNG or WebP, up to 8 MB. Uploading to a single-image slot replaces its current image.</p>
          <button className="button button-dark" disabled={busy || Boolean(dimensions && !matched)}><ImagePlus size={17} /> Publish image</button>
        </form>
        <section className="admin-panel"><div className="admin-title"><h2>Published images</h2><select aria-label="Filter images by placement" value={filter} onChange={event => setFilter(event.target.value)}><option value="all">All placements</option>{Object.entries(placements).map(([key, item]) => <option key={key} value={key}>{item.label}</option>)}</select></div>
          <div className="media-grid">{media.filter(item => filter === "all" || item.placement === filter).map(item => <article key={item.id}><img src={item.src} alt={item.alt} loading="lazy" /><p><strong>{placements[item.placement].label}</strong><br />{projects.find(project => project.slug === item.project)?.title || item.alt}</p><button className="icon-button" aria-label={"Delete " + item.alt} disabled={busy} onClick={() => { if (window.confirm("Remove this image from the website?")) mutate("/api/admin/media", "DELETE", { id: item.id }, "Image removed."); }}><Trash2 size={17} /></button></article>)}</div>
          {!media.some(item => filter === "all" || item.placement === filter) && <p>No uploaded images for this placement.</p>}
        </section>
      </>}
      {tab === "Enquiries" && <section className="admin-panel"><div className="admin-title"><h2>Enquiry inbox</h2><select aria-label="Filter enquiries by status" value={enquiryFilter} onChange={event => setEnquiryFilter(event.target.value)}><option value="all">All statuses</option>{statuses.map(status => <option key={status}>{status}</option>)}</select></div>
        {enquiries.filter(item => enquiryFilter === "all" || item.status === enquiryFilter).map(item => <details key={item.id} className="enquiry"><summary><span>{item.name} · {item.service}</span><span className="status">{item.status}</span></summary><p><a href={"mailto:" + item.email}>{item.email}</a> · {item.created_at.slice(0, 10)}</p><p className="message">{item.message}</p><label>Enquiry status<select value={item.status} disabled={busy} onChange={event => mutate("/api/admin/enquiries", "PATCH", { id: item.id, status: event.target.value }, "Enquiry updated.")}>{statuses.map(status => <option key={status}>{status}</option>)}</select></label></details>)}
        {!enquiries.some(item => enquiryFilter === "all" || item.status === enquiryFilter) && <p>No enquiries match this filter.</p>}
      </section>}
    </div>
  </div>;
}
