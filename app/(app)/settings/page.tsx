"use client";

import { useEffect, useMemo, useState } from "react";
import { PageHeader } from "@/components/page-kit";
import {
  Building2, Users, ShieldCheck, FileText, Receipt, Mail, KeyRound,
  ChevronRight, Save, Landmark, Loader2, CheckCircle2, AlertCircle
} from "lucide-react";

type Firm = { id: string; name: string; address: string | null; state: string; gstin: string | null; phone: string | null; email: string | null };
type Audit = { id: string; action: string; entity: string; createdAt: string };
const iconMap = { Building2, FileText, Users, Receipt, Mail, ShieldCheck, KeyRound };
const sections = [
  { id: "firm", title: "Firm profile", desc: "Business name, address and contact details", icon: "Building2" },
  { id: "letterhead", title: "Letterhead & documents", desc: "Logo, signature, footer and engagement letter", icon: "FileText" },
  { id: "users", title: "Users & roles", desc: "Manage team access and role permissions", icon: "Users" },
  { id: "billing", title: "Billing preferences", desc: "GST, SAC, UPI and invoice numbering", icon: "Receipt" },
  { id: "reminders", title: "Email & reminders", desc: "SMTP configuration and message templates", icon: "Mail" },
  { id: "security", title: "Security & audit log", desc: "Audit activity, sessions and security settings", icon: "ShieldCheck" },
  { id: "licence", title: "Licence", desc: "Product licence and update entitlement", icon: "KeyRound" },
];

export default function Settings() {
  const [active, setActive] = useState("firm");
  const [firm, setFirm] = useState<Firm | null>(null);
  const [audit, setAudit] = useState<Audit[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const current = sections.find(s => s.id === active)!;
  const Icon = iconMap[current.icon as keyof typeof iconMap];

  async function load() {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/settings/firm", { cache: "no-store" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Could not load settings.");
      setFirm(body.firm); setAudit(body.audit || []);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load settings."); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);

  async function saveFirm() {
    if (!firm) return;
    setSaving(true); setMessage(""); setError("");
    try {
      const response = await fetch("/api/settings/firm", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(firm),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Could not save firm settings.");
      setFirm(body.firm); setMessage("Firm profile saved successfully."); void load();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not save settings."); }
    finally { setSaving(false); }
  }

  const update = (key: keyof Firm, value: string) => setFirm(prev => prev ? ({ ...prev, [key]: value }) : prev);
  const unsupported = useMemo(() => active !== "firm" && active !== "security", [active]);

  return <>
    <PageHeader eyebrow="PRACTICE CONFIGURATION" title="Settings" description="Manage your firm profile and review available configuration areas." action="Save changes" onAction={saveFirm} />
    <div className="settings-layout">
      <aside className="panel settings-nav">
        {sections.map(s => { const I = iconMap[s.icon as keyof typeof iconMap]; return <button key={s.id} className={active === s.id ? "selected" : ""} onClick={() => { setActive(s.id); setMessage(""); setError(""); }}>
          <I size={17}/><span><b>{s.title}</b><small>{s.desc}</small></span><ChevronRight size={15}/>
        </button>; })}
      </aside>
      <section className="panel settings-content">
        <div className="settings-title"><span className="settings-icon"><Icon size={20}/></span><div><h2>{current.title}</h2><p>{current.desc}</p></div></div>
        {loading ? <div className="settings-placeholder"><Loader2 className="animate-spin" size={22}/><p>Loading settings…</p></div> :
          error ? <div className="settings-info"><AlertCircle size={16}/><span>{error}</span><button className="button button-secondary" onClick={() => void load()}>Retry</button></div> :
          active === "firm" && firm ? <div className="settings-form">
            <label>Firm name<input className="field-input" value={firm.name} onChange={e => update("name", e.target.value)}/></label>
            <label>Address<textarea className="field-input" rows={3} value={firm.address || ""} onChange={e => update("address", e.target.value)}/></label>
            <div className="form-two">
              <label>State<input className="field-input" value={firm.state} onChange={e => update("state", e.target.value)}/></label>
              <label>GSTIN<input className="field-input" maxLength={15} value={firm.gstin || ""} onChange={e => update("gstin", e.target.value.toUpperCase())} placeholder="Optional GSTIN"/></label>
            </div>
            <div className="form-two">
              <label>Phone<input className="field-input" value={firm.phone || ""} onChange={e => update("phone", e.target.value)}/></label>
              <label>Email<input className="field-input" type="email" value={firm.email || ""} onChange={e => update("email", e.target.value)}/></label>
            </div>
            {message && <div className="settings-info"><CheckCircle2 size={16}/><span>{message}</span></div>}
            <button className="button button-primary" onClick={saveFirm} disabled={saving}>{saving ? <Loader2 size={16} className="animate-spin"/> : <Save size={16}/>}Save firm profile</button>
            <div className="settings-info"><Landmark size={16}/><span>Firm profile is saved to your PracticeOS database. Only the firm Partner can update these details.</span></div>
          </div> :
          active === "security" ? <div className="settings-placeholder">
            <span className="settings-empty"><ShieldCheck size={24}/></span><b>Security & audit activity</b>
            <p>Recent firm profile changes are recorded below. Session revocation and advanced security policies are not enabled yet.</p>
            <div className="settings-audit-list">{audit.length ? audit.map(item => <div key={item.id} className="settings-audit-row"><span><b>{item.action.replaceAll("_", " ")}</b><small>{item.entity}</small></span><time>{new Date(item.createdAt).toLocaleString()}</time></div>) : <p>No audit activity recorded yet.</p>}</div>
          </div> :
          unsupported ? <div className="settings-placeholder">
            <span className="settings-empty"><Icon size={24}/></span><b>{current.title} is not configured yet</b>
            <p>This area is visible in navigation, but its database workflow is not enabled in this release. No changes will be shown as saved until the corresponding feature is implemented.</p>
          </div> : null}
      </section>
    </div>
  </>;
}
