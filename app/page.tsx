"use client";

import { useState } from "react";
import { Activity, Bug, CheckCircle2, ChevronRight, CircleDot, FileText, Filter, LayoutDashboard, Plus, Search, Settings2, ShieldAlert, Sparkles, Terminal, X } from "lucide-react";

type Incident = { id:number; title:string; category:string; severity:string; status:string; updated:string };

const seed: Incident[] = [
  { id:1, title:"AxiosError: Network Error on evaluation endpoint", category:"API", severity:"High", status:"Investigating", updated:"8 min ago" },
  { id:2, title:"Supabase session expires after refresh", category:"Authentication", severity:"Medium", status:"Open", updated:"42 min ago" },
  { id:3, title:"Production checkout webhook timeout", category:"Payments", severity:"Critical", status:"Resolved", updated:"Yesterday" },
  { id:4, title:"Next.js build fails during deployment", category:"Deployment", severity:"High", status:"Resolved", updated:"2 days ago" },
];

export default function Home() {
  const [incidents, setIncidents] = useState(seed);
  const [showCreate, setShowCreate] = useState(false);
  const [selected, setSelected] = useState<Incident | null>(null);
  const [query, setQuery] = useState("");

  const filtered = incidents.filter(i => `${i.title} ${i.category} ${i.status}`.toLowerCase().includes(query.toLowerCase()));
  const createIncident = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const data = new FormData(e.currentTarget);
    const next = { id:Date.now(), title:String(data.get("title")), category:String(data.get("category")), severity:String(data.get("severity")), status:"Open", updated:"just now" };
    setIncidents([next, ...incidents]); setShowCreate(false); setSelected(next);
  };

  return <div className="app">
    <aside className="sidebar">
      <div className="brand"><div className="logo">TF</div>TraceFlow</div>
      <div className="nav">
        <button className="active"><LayoutDashboard size={15}/> Dashboard</button>
        <button><Activity size={15}/> Investigations</button>
        <button><ShieldAlert size={15}/> Incidents</button>
        <button><FileText size={15}/> Reports</button>
      </div>
      <div className="side-label">Workspace</div>
      <div className="nav"><button><Terminal size={15}/> Evidence library</button><button><Settings2 size={15}/> Settings</button></div>
      <div style={{position:"absolute",bottom:18,padding:"0 10px",color:"#596475",fontSize:10}}>TRACEFLOW v0.1 · LOCAL</div>
    </aside>
    <main className="main">
      <header className="topbar"><div className="crumb">Workspace / <b>Overview</b></div><div className="avatar">TA</div></header>
      <div className="content">
        <div className="header"><div><h1>Incident overview</h1><p className="subtitle">Turn messy debugging evidence into structured investigations.</p></div><button className="primary" onClick={()=>setShowCreate(true)}><Plus size={14}/> New incident</button></div>
        <section className="stats">
          <Stat label="Total incidents" value={incidents.length} foot="All investigations" icon={<Bug size={14}/>} />
          <Stat label="Open" value={incidents.filter(x=>x.status!=="Resolved").length} foot="Require attention" icon={<CircleDot size={14}/>} />
          <Stat label="Resolved" value={incidents.filter(x=>x.status==="Resolved").length} foot="Closed investigations" icon={<CheckCircle2 size={14}/>} />
          <Stat label="Critical" value={incidents.filter(x=>x.severity==="Critical").length} foot="Priority incidents" icon={<ShieldAlert size={14}/>} />
        </section>
        <div className="grid">
          <section className="card"><div className="panel-head"><span style={{color:"var(--text)",fontWeight:600}}>Recent incidents</span><div style={{display:"flex",gap:8}}><div style={{position:"relative"}}><Search size={12} style={{position:"absolute",left:8,top:8,color:"#596475"}}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search" style={{width:130,background:"#0a0d12",border:"1px solid var(--border)",borderRadius:6,padding:"6px 8px 6px 25px",color:"var(--text)",fontSize:10}}/></div><Filter size={14} color="#596475"/></div></div>
            {filtered.map(i=><button key={i.id} onClick={()=>setSelected(i)} className="incident" style={{width:"100%",background:"transparent",color:"inherit",borderLeft:0,borderRight:0,borderTop:0,textAlign:"left"}}><div><div className="incident-title">{i.title}</div><div className="meta"><span className={`badge ${i.severity.toLowerCase()}`}>{i.severity}</span><span>{i.category}</span><span>·</span><span>{i.updated}</span></div></div><ChevronRight size={14} color="#596475"/></button>)}
          </section>
          <section className="card"><div className="panel-head">Investigation activity <span>Latest events</span></div><div className="timeline">
            <Event title="AI analysis completed" desc="Generated 5 ranked hypotheses for Axios network failure." time="8 min ago" icon={<Sparkles size={12}/>}/>
            <Event title="Evidence added" desc="Browser console CORS error attached to incident #1." time="11 min ago"/>
            <Event title="Incident created" desc="AxiosError investigation opened." time="18 min ago"/>
            <Event title="Resolution recorded" desc="Checkout webhook timeout marked resolved." time="Yesterday" icon={<CheckCircle2 size={12}/>}/>
          </div></section>
        </div>
      </div>
    </main>
    {showCreate && <Modal title="Create incident" onClose={()=>setShowCreate(false)}><form onSubmit={createIncident} style={{display:"grid",gap:14}}><Field label="Title" name="title" placeholder="e.g. API request fails in production"/><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}><Select label="Category" name="category" options={["Frontend","Backend","Database","API","Authentication","Networking","Deployment","Payments","Python","JavaScript/TypeScript","Other"]}/><Select label="Severity" name="severity" options={["Low","Medium","High","Critical"]}/></div><Field label="Description" name="description" placeholder="What happened? Include the initial symptoms." area/><button className="primary" type="submit">Create investigation</button></form></Modal>}
    {selected && <Modal title={selected.title} onClose={()=>setSelected(null)}><div style={{display:"grid",gap:16}}><div className="meta"><span className={`badge ${selected.severity.toLowerCase()}`}>{selected.severity}</span><span>{selected.category}</span><span>{selected.status}</span></div><div className="card" style={{padding:16}}><div style={{fontSize:11,color:"var(--muted)",marginBottom:9}}>INVESTIGATION LIFECYCLE</div><div style={{display:"flex",alignItems:"center",gap:6,fontSize:11}}>{["Incident","Evidence","Hypotheses","Tests","Diagnosis","Resolution"].map((x,n)=><span key={x} style={{display:"flex",alignItems:"center",gap:6}}><span style={{padding:"6px 8px",border:"1px solid var(--border)",borderRadius:6}}>{x}</span>{n<5&&<ChevronRight size={11} color="#596475"/>}</span>)}</div></div><div><div style={{fontSize:13,fontWeight:600,marginBottom:7}}>Next useful step</div><p className="subtitle">Add the strongest piece of evidence you have. TraceFlow will use observed evidence to rank hypotheses rather than presenting guesses as confirmed diagnoses.</p></div><button className="primary" onClick={()=>setSelected(null)}>Open full workspace</button></div></Modal>}
  </div>
}

function Stat({label,value,foot,icon}:{label:string,value:number,foot:string,icon:React.ReactNode}){return <div className="card stat"><div style={{display:"flex",justifyContent:"space-between"}}><div className="stat-label">{label}</div><span style={{color:"#596475"}}>{icon}</span></div><div className="stat-value">{value}</div><div className="stat-foot">{foot}</div></div>}
function Event({title,desc,time,icon}:{title:string,desc:string,time:string,icon?:React.ReactNode}){return <div className="event"><div className="dot">{icon}</div><div><strong>{title}</strong><p>{desc}</p><time>{time}</time></div></div>}
function Modal({title,onClose,children}:{title:string,onClose:()=>void,children:React.ReactNode}){return <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.68)",display:"grid",placeItems:"center",zIndex:10,padding:20}}><div className="card" style={{width:"min(600px,100%)",padding:22,boxShadow:"0 20px 70px rgba(0,0,0,.5)"}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}><b style={{fontSize:15}}>{title}</b><button onClick={onClose} style={{background:"transparent",border:0,color:"#7e8999"}}><X size={17}/></button></div>{children}</div></div>}
function Field({label,name,placeholder,area=false}:{label:string,name:string,placeholder:string,area?:boolean}){return <label style={{display:"grid",gap:6,fontSize:11,color:"#7e8999"}}>{label}{area?<textarea name={name} placeholder={placeholder} rows={4} style={inputStyle}/>:<input required name={name} placeholder={placeholder} style={inputStyle}/>}</label>}
function Select({label,name,options}:{label:string,name:string,options:string[]}){return <label style={{display:"grid",gap:6,fontSize:11,color:"#7e8999"}}>{label}<select name={name} style={inputStyle}>{options.map(o=><option key={o}>{o}</option>)}</select></label>}
const inputStyle={background:"#0a0d12",border:"1px solid #232a35",borderRadius:7,padding:"10px 11px",color:"#e7ebf2",outline:"none",fontSize:12,width:"100%"};
