"use client";
import { useMemo, useState } from "react";
import { ArrowDown, ArrowUpRight, CalendarClock, Check, ChevronDown, Download, Filter, Plus, Search, SlidersHorizontal, Sparkles, X,
  Users, UserPlus, BriefcaseBusiness, CalendarDays, Clock3, AlertTriangle, CheckCircle2, FileCheck2, IndianRupee,
  ChartNoAxesCombined, CalendarRange, Wallet, AlertCircle, Eye, ListTodo, FileClock, FileUp, ReceiptText,
  TrendingUp, MessageCircle, Mail, Building2, FileText, Receipt, ShieldCheck, KeyRound
} from "lucide-react";

export type Column = { key: string; label: string; type?: "status" | "money" | "date" | "person" | "tag" };
export type Row = Record<string, string>;
export function PageHeader({eyebrow,title,description,action="Create new",onAction}:{eyebrow:string;title:string;description:string;action?:string;onAction?:()=>void}) {
 return <div className="page-heading"><div><div className="eyebrow"><span/>{eyebrow}</div><h1>{title}</h1><p>{description}</p></div><div className="heading-actions"><button className="button button-secondary" onClick={()=>alert("Export will be enabled with the connected database workflow.")}><Download size={16}/> Export</button><button className="button button-primary" onClick={onAction ?? (()=>alert("The create form will be connected to the database in the next milestone."))}><Plus size={17}/>{action}</button></div></div>
}
const metricIcons: Record<string, React.ComponentType<{ size?: number }>> = {
  Users, UserPlus, BriefcaseBusiness, CalendarDays, Clock3, AlertTriangle, CheckCircle2, FileCheck2,
  IndianRupee, ChartNoAxesCombined, CalendarRange, Wallet, AlertCircle, Eye, ListTodo, FileClock,
  FileUp, ReceiptText, TrendingUp, MessageCircle, Mail, Building2, FileText, Receipt, ShieldCheck, KeyRound
};
export function MetricCard({label,value,detail,icon,tone="blue",trend}:{label:string;value:string;detail:string;icon:string;tone?:string;trend?:string}) {
 const Icon = metricIcons[icon] ?? ChartNoAxesCombined;
 return <div className={`metric-card tone-${tone}`}><div className="metric-top"><span>{label}</span><span className="metric-icon"><Icon size={18}/></span></div><div className="metric-value">{value}</div><div className="metric-bottom"><span>{detail}</span>{trend && <b>{trend}</b>}</div></div>
}
export function StatusPill({value}:{value:string}) { const v=value.toLowerCase(); const tone=v.includes("overdue")||v.includes("rejected")||v.includes("void")?"danger":v.includes("due")||v.includes("waiting")||v.includes("review")||v.includes("pending")?"warning":v.includes("paid")||v.includes("filed")||v.includes("verified")||v.includes("complete")?"success":v.includes("progress")||v.includes("issued")?"info":"neutral"; return <span className={`status-pill ${tone}`}><i/>{value}</span>; }
export function DataTable({columns,rows,searchPlaceholder="Search records",emptyTitle="No records found",emptyDescription="Try changing your search or filters."}:{columns:Column[];rows:Row[];searchPlaceholder?:string;emptyTitle?:string;emptyDescription?:string}) {
 const [query,setQuery]=useState(""); const [filter,setFilter]=useState("All");
 const filtered=useMemo(()=>rows.filter(r=>Object.values(r).join(" ").toLowerCase().includes(query.toLowerCase()) && (filter==="All" || Object.values(r).some(v=>v===filter))),[rows,query,filter]);
 return <section className="panel table-panel"><div className="table-toolbar"><div className="table-search"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={searchPlaceholder}/></div><div className="table-tools"><button className="tool-button" onClick={()=>setFilter(filter==="All"?"In progress":"All")}><Filter size={15}/>{filter==="All"?"Filter":"Clear filter"}</button><button className="tool-button" onClick={()=>alert("Sort options will be connected to server-side sorting.")}><SlidersHorizontal size={15}/>Sort</button></div></div>
 <div className="table-scroll"><table className="data-table"><thead><tr>{columns.map(c=><th key={c.key}>{c.label}</th>)}<th aria-label="Actions"/></tr></thead><tbody>{filtered.map((r,i)=><tr key={`${r[columns[0].key]}-${i}`}>{columns.map(c=><td key={c.key}>{c.type==="status"?<StatusPill value={r[c.key]}/>:c.type==="person"?<span className="person-cell"><i>{r[c.key].split(" ").map(x=>x[0]).slice(0,2).join("")}</i>{r[c.key]}</span>:<span className={c.type==="money"||c.type==="date"?"tnum":""}>{r[c.key]}</span>}</td>)}<td><button className="row-more" aria-label={`More actions for ${r[columns[0].key]}`} onClick={()=>alert(`Selected: ${r[columns[0].key]}`)}>•••</button></td></tr>)}</tbody></table></div>
 {filtered.length===0&&<div className="empty-state"><span className="empty-icon"><Search size={20}/></span><b>{emptyTitle}</b><p>{emptyDescription}</p></div>}
 <div className="table-foot"><span>Showing <b>{filtered.length}</b> of <b>{rows.length}</b> records</span><div><button disabled>Previous</button><button className="current-page">1</button><button disabled>Next</button></div></div></section>
}
export function ModulePage({eyebrow,title,description,action,metrics,columns,rows,filters,children}:{eyebrow:string;title:string;description:string;action:string;metrics?:{label:string;value:string;detail:string;icon:string;tone?:string;trend?:string}[];columns:Column[];rows:Row[];filters?:string[];children?:React.ReactNode}) {
 const [activeFilter,setActiveFilter]=useState(filters?.[0]??"All");
 return <><PageHeader eyebrow={eyebrow} title={title} description={description} action={action}/>{metrics&&<div className="metric-grid">{metrics.map(m=><MetricCard key={m.label} {...m}/>)}</div>}{children}{filters&&<div className="filter-tabs">{filters.map(f=><button key={f} className={activeFilter===f?"selected":""} onClick={()=>setActiveFilter(f)}>{f}</button>)}</div>}<DataTable columns={columns} rows={activeFilter==="All"?rows:rows.filter(r=>Object.values(r).some(v=>v.toLowerCase().replaceAll("_"," ").includes(activeFilter.toLowerCase().replaceAll("_"," "))))}/></>;
}
export function SectionTitle({title,link,children}:{title:string;link?:string;children?:React.ReactNode}) {return <div className="section-title"><div><h2>{title}</h2>{children&&<p>{children}</p>}</div>{link&&<button className="text-link" onClick={()=>alert(`${link} view`)}>{link}<ArrowUpRight size={15}/></button>}</div>}
