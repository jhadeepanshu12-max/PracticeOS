"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Activity, Bell, BookOpenCheck, BriefcaseBusiness, CalendarDays, ChartNoAxesCombined,
  CheckSquare, ChevronDown, CircleHelp, FileCheck2, FileText, Gauge, LayoutDashboard,
  Menu, MessageCircle, Moon, Search, Settings2, ShieldCheck, Sun, Users, Wallet,
  X, ClipboardList, Landmark
} from "lucide-react";

const groups = [
  { label: "WORKSPACE", links: [
    { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { label: "Clients", href: "/clients", icon: Users },
    { label: "Compliance calendar", href: "/calendar", icon: CalendarDays },
    { label: "Tasks & filings", href: "/tasks", icon: CheckSquare },
    { label: "Document collection", href: "/documents", icon: FileCheck2 },
    { label: "Reminders", href: "/reminders", icon: MessageCircle },
  ]},
  { label: "FINANCE & TEAM", links: [
    { label: "Billing & receipts", href: "/billing", icon: Wallet },
    { label: "Team workload", href: "/workload", icon: BriefcaseBusiness },
    { label: "Reports", href: "/reports", icon: ChartNoAxesCombined },
  ]},
  { label: "ADMINISTRATION", links: [
    { label: "Settings", href: "/settings", icon: Settings2 },
  ]},
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [profile, setProfile] = useState<{name:string;role:string;firm:string}>({name:"Loading...",role:"",firm:"Practice workspace"});
  useEffect(() => { fetch("/api/auth/me").then(r=>r.ok?r.json():Promise.reject()).then(d=>setProfile({name:d.user.name,role:d.user.role,firm:d.firm.name})).catch(()=>{}); }, []);
  async function signOut() { await fetch("/api/auth/logout", { method: "POST" }); window.location.assign("/login"); }
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setMobileOpen(false); setSearchOpen(false); }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
  const active = (href: string) => pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
  const nav = <nav className="sidebar-nav">
    {groups.map(group => <div className="nav-group" key={group.label}>
      <p className="nav-label">{group.label}</p>
      {group.links.map(item => { const Icon = item.icon; return <Link key={item.href} href={item.href} aria-current={active(item.href) ? "page" : undefined} onClick={() => setMobileOpen(false)} className={`nav-link ${active(item.href) ? "active" : ""}`}>
        <Icon size={17} strokeWidth={1.9}/><span>{item.label}</span>{item.href === "/tasks" && <i className="nav-dot"/>}
      </Link>; })}
    </div>)}
  </nav>;
  return <div className={`app-frame ${dark ? "dark" : ""}`}>
    <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
      <Link href="/dashboard" className="brand-lockup"><span className="brand-mark"><Landmark size={19}/></span><span><b>Practice<span>OS</span></b><small>FIRM MANAGEMENT</small></span></Link>
      <div className="firm-switch"><span className="firm-avatar">AA</span><span className="firm-copy"><b>{profile.firm}</b><small>Chartered Accountants</small></span><ChevronDown size={15}/></div>
      {nav}
      <div className="sidebar-bottom">
        <div className="help-card"><span className="help-icon"><CircleHelp size={17}/></span><b>Need a hand?</b><p>Find quick answers and product guides.</p><button type="button" onClick={() => alert("Help centre will be connected in the next integration milestone.")}>Open help centre <span>↗</span></button></div>
        <div className="profile-row"><div className="profile-avatar">{profile.name.split(" ").map(x=>x[0]).slice(0,2).join("").toUpperCase()}</div><div className="profile-copy"><b>{profile.name}</b><small>{profile.role}</small></div><button aria-label="Sign out" title="Sign out" className="icon-button" onClick={signOut}><ChevronDown size={16}/></button></div>
      </div>
    </aside>
    {mobileOpen && <button aria-label="Close navigation" className="mobile-scrim" onClick={() => setMobileOpen(false)} />}
    <div className="main-column">
      <header className="topbar">
        <button aria-label="Open navigation" className="icon-button mobile-menu" onClick={() => setMobileOpen(true)}><Menu size={20}/></button>
        <div className="breadcrumb"><span>Workspace</span><b>/</b><strong>{groups.flatMap(g=>g.links).find(x=>active(x.href))?.label ?? "Overview"}</strong></div>
        <div className="top-actions">
          <span className="workspace-chip"><i/> Workspace</span>
          <button className={`global-search ${searchOpen ? "search-active" : ""}`} onClick={() => setSearchOpen(!searchOpen)}><Search size={16}/><span>Search anything</span><kbd>⌘ K</kbd></button>
          <button className="icon-button theme-button" aria-label="Toggle theme" onClick={() => {setDark(!dark); document.documentElement.classList.toggle("dark", !dark);}}>{dark ? <Sun size={18}/> : <Moon size={18}/>}</button>
          <button className="icon-button notification-button" aria-label="Notifications" onClick={() => alert("You are all caught up.")}><Bell size={18}/><i/></button>
          <div className="top-avatar" title={profile.name}>{profile.name.split(" ").map(x=>x[0]).slice(0,2).join("").toUpperCase()}</div>
        </div>
      </header>
      {searchOpen && <div className="search-popover"><Search size={17}/><input autoFocus placeholder="Search clients, tasks, invoices..." onKeyDown={e=>{if(e.key==="Escape")setSearchOpen(false)}}/><kbd>ESC</kbd></div>}
      <main className="page-content">{children}</main>
      <footer className="app-footer"><span>PracticeOS <b>·</b> Workspace</span><span>Built for focused practice management</span></footer>
    </div>
  </div>;
}
