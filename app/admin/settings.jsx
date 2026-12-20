"use client";

import { useState } from "react";
import Link from "next/link";
import { socialProfiles } from "../../lib/contact-fields";

export function ProjectsPanel({ projects, busy, mutate }) {
  const [selected, setSelected] = useState("");
  const project = projects.find(item => item.slug === selected);
  return <>
    <section className="admin-panel">
      <div className="admin-title">
        <h2>Published projects</h2>
        <button className="button button-dark" type="button" onClick={() => setSelected("")}>New project</button>
      </div>
      <ul className="admin-projects">{projects.map(item => <li key={item.slug}>
        <button className="enquiry-link" aria-pressed={selected === item.slug} onClick={() => setSelected(item.slug)}>{item.title}</button>
        <Link className="text-link" href={"/projects/" + item.slug} aria-label={"View " + item.title}>View</Link>
      </li>)}</ul>
    </section>
    <ProjectForm key={project ? "edit:" + project.slug : "create"} project={project} busy={busy} mutate={mutate} onPublished={setSelected} />
  </>;
}

function ProjectForm({ project, busy, mutate, onPublished }) {
  const [title, setTitle] = useState(project?.title || "");
  const [customSlug, setCustomSlug] = useState(null);
  const slug = project?.slug ?? customSlug ?? title.normalize("NFKD").replace(/\p{M}/gu, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 100).replace(/^-|-$/g, "");
  async function submit(event) {
    event.preventDefault();
    const body = { ...Object.fromEntries(new FormData(event.currentTarget)), slug };
    body.featured = event.currentTarget.elements.featured.checked;
    const saved = await mutate("/api/admin/projects", project ? "PATCH" : "POST", body,
      project ? "Project updated." : "Project published. Add a cover or gallery images in Media library.");
    if (saved && !project) onPublished(slug);
  }
  return <form className="admin-panel upload-form" method="post" onSubmit={submit}>
    <h2>{project ? "Edit project" : "Create a project"}</h2>
    <div className="form-row">
      <label>Project title<input name="title" value={title} onChange={event => setTitle(event.target.value)} required minLength={2} maxLength={100} /></label>
      <label>Category<input name="kind" defaultValue={project?.kind} required maxLength={60} /></label>
    </div>
    <label>Project URL<input value={slug} onChange={event => setCustomSlug(event.target.value)} readOnly={Boolean(project)} required maxLength={100} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" /></label>
    <label>Service<input name="service" defaultValue={project?.service} required maxLength={120} /></label>
    <div className="form-row">
      <label>Project location<input name="location" defaultValue={project?.location || ""} maxLength={100} /></label>
      <label>Public budget or range<input name="budget" defaultValue={project?.budget || ""} maxLength={60} placeholder="Include the currency" /></label>
    </div>
    <label className="featured-option"><input name="featured" type="checkbox" defaultChecked={project?.featured !== 0} /> Include in the homepage carousel when a cover is available</label>
    <label>Project description<textarea name="detail" defaultValue={project?.detail} required minLength={10} maxLength={1000} rows={4} /></label>
    <button className="button button-dark" disabled={busy}>{project ? "Save changes" : "Publish project"}</button>
  </form>;
}

export function ContactSettings({ contact, busy, mutate }) {
  return <form className="admin-panel upload-form" method="post" onSubmit={event => {
    event.preventDefault();
    mutate("/api/admin/contact", "PUT", Object.fromEntries(new FormData(event.currentTarget)), "Public contact information updated.");
  }}>
    <h2>Public contact information</h2>
    <p>Leave a field blank to hide it from the website.</p>
    <div className="form-row">
      <label>Public email<input type="email" name="email" defaultValue={contact.email} maxLength={254} /></label>
      <label>Public phone<input type="tel" name="phone" defaultValue={contact.phone} maxLength={35} /></label>
    </div>
    <label>Studio address<textarea name="address" defaultValue={contact.address} maxLength={300} rows={3} /></label>
    <h2>Social profiles</h2>
    <div className="form-row">{socialProfiles.map(({ key, label }) => <label key={key}>{label}
      <input type="url" name={key} defaultValue={contact[key]} maxLength={500} />
    </label>)}</div>
    <button className="button button-dark" disabled={busy}>Save contact information</button>
  </form>;
}

export function PasswordSettings({ requiresCurrentPassword, busy, mutate }) {
  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (await mutate("/api/admin/password", "PATCH", Object.fromEntries(new FormData(form)),
      "Password updated. Other sessions were signed out.")) form.reset();
  }
  return <form className="admin-panel upload-form" method="post" action="/api/admin/password" onSubmit={submit}>
    <h2>Change password</h2>
    {requiresCurrentPassword && <label>Current password<input name="currentPassword" type="password" autoComplete="current-password" required maxLength={256} /></label>}
    <label>New password<input name="newPassword" type="password" autoComplete="new-password" required minLength={16} maxLength={256} /></label>
    <label>Confirm new password<input name="confirmPassword" type="password" autoComplete="new-password" required minLength={16} maxLength={256} /></label>
    <p>Use at least 16 characters.</p>
    <button className="button button-dark" disabled={busy}>Update password</button>
  </form>;
}
export function FigureSettings({ figures, busy, mutate }) {
  const { rows, source } = figures;
  function save(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const updated = rows.map((_,i)=>({label:form.get("label"+i),value:Number(form.get("value"+i)),suffix:form.get("suffix"+i)}));
    mutate("/api/admin/figures","PUT",{figures:updated},"Studio figures updated.");
  }
  return <form className="admin-panel upload-form" method="post" onSubmit={save}>
    <h2>About the studio</h2>
    {source === "reference" && <p>The homepage labels these as example figures. Enter the studio’s actual figures before publishing them as studio data.</p>}
    {rows.map((row,i)=><div className="form-row figure-row" key={i}>
      <label>Figure {i+1} label<input name={"label"+i} required maxLength={55} defaultValue={row.label}/></label>
      <label>Value<input name={"value"+i} type="number" required min={0} max={999999} defaultValue={row.value}/></label>
      <label>Optional suffix<input name={"suffix"+i} maxLength={8} defaultValue={row.suffix || ""} placeholder="% or +"/></label>
    </div>)}
    <button className="button button-dark" disabled={busy}>Save figures</button>
    <button type="button" className="button" disabled={busy} onClick={()=>mutate("/api/admin/figures","PUT",{automatic:true},"Using live portfolio counts.")}>Use live portfolio counts</button>
    <button type="button" className="button" disabled={busy || source === "reference"} onClick={()=>mutate("/api/admin/figures","PUT",{reference:true},"Showing the reference figures.")}>Use reference figures</button>
  </form>;
}
