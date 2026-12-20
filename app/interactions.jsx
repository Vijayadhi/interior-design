"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";

export function Reveal({ children, className = "" }) {
  const ref = useRef(null);
  useEffect(() => {
    const node = ref.current;
    if (!node || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (node.getBoundingClientRect().top < innerHeight) return;
    node.dataset.reveal = "waiting";
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      node.dataset.reveal = "visible";
      observer.disconnect();
    }, { rootMargin: "0px 0px -28px 0px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return <div className={className} ref={ref}>{children}</div>;
}

export function ContactForm() {
  const [status, setStatus] = useState({ pending: false });
  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setStatus({ pending: true });
    try {
      const response = await fetch("/api/enquiries", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(form))) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      form.reset();
      setStatus({ done: true, message: "Thank you. Your enquiry has been received." });
    } catch (error) {
      setStatus({ message: error.message || "Please try again." });
    }
  }
  return <form className="contact-form" method="post" action="/api/enquiries" onSubmit={submit}>
    <div className="form-row"><label>Your name<input name="name" required minLength={2} maxLength={120} autoComplete="name" /></label><label>Email address<input name="email" type="email" required maxLength={254} autoComplete="email" /></label></div>
    <label>Type of project<select name="service" defaultValue="" required><option value="" disabled>Select a service</option>{["Residential design", "Commercial design", "Renovation & furnishing", "Something else"].map(service => <option key={service}>{service}</option>)}</select></label>
    <label>Tell us about your project<textarea name="message" required minLength={15} maxLength={3000} rows={3} /></label>
    <label hidden>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
    <button className="button button-light" disabled={status.pending}>{status.pending ? "Sending…" : "Send enquiry"} <ArrowUpRight size={17} /></button>
    {status.message && <p role={status.done ? "status" : "alert"}>{status.message}</p>}
  </form>;
}
