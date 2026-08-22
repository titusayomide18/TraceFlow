"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, CheckCircle2, ChevronRight, ClipboardCheck, FilePlus2, FlaskConical, GitBranch, Plus, Search, ShieldAlert, Sparkles, Terminal, X } from "lucide-react";
import { incidents } from "../../../lib/mock-data";
import type { Evidence, Incident, InvestigationStage } from "../../../lib/types";

const stages: InvestigationStage[] = ["Incident", "Evidence", "Hypotheses", "Tests", "Diagnosis", "Resolution"];

export default function Investigation({ params }: { params: { id: string } }) {
  const incident = useMemo(() => incidents.find((item) => item.id === Number(params.id)) ?? incidents[0], [params.id]);
  const [evidence, setEvidence] = useState<Evidence[]>(incident.evidence);
  const [tab, setTab] = useState("Overview");
  const [showEvidence, setShowEvidence] = useState(false);

  const activeIndex = stages.indexOf(incident.stage);

  function addEvidence(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const item: Evidence = {
      id: `ev-${Date.now()}`,
      kind: String(form.get("kind")) as Evidence["kind"],
      title: String(form.get("title")),
      content: String(form.get("content")),
      source: String(form.get("source")),
      createdAt: "just now",
    };
    setEvidence((current) => [item, ...current]);
    setShowEvidence(false);
  }

  return <div className="workspace-shell">
    <header className="workspace-topbar">
      <a href="/" className="back-link"><ArrowLeft size={14}/> Dashboard</a>
      <div className="workspace-actions"><span className={`badge ${incident.severity.toLowerCase()}`}>{incident.severity}</span><span className="status-pill">{incident.status}</span><button className="icon-button"><Search size={15}/></button></div>
    </header>
    <main className="workspace-content">
      <div className="workspace-titlebar">
        <div><div className="eyebrow">INCIDENT #{incident.id} · {incident.category.toUpperCase()}</div><h1>{incident.title}</h1><p>{incident.description}</p></div>
        <button className="primary" onClick={() => setShowEvidence(true)}><FilePlus2 size={14}/> Add evidence</button>
      </div>

      <section className="stage-card card">
        <div className="stage-header"><div><div className="eyebrow">INVESTIGATION PROGRESS</div><strong>{incident.stage}</strong><span> · Stage {activeIndex + 1} of {stages.length}</span></div><button className="quiet-button"><Sparkles size={13}/> Analyze evidence</button></div>
        <div className="stage-track">{stages.map((stage, index) => <div className={`stage ${index < activeIndex ? "complete" : index === activeIndex ? "current" : ""}`} key={stage}><div className="stage-dot">{index < activeIndex ? <CheckCircle2 size={12}/> : index + 1}</div><span>{stage}</span>{index < stages.length - 1 && <div className="stage-line"/>}</div>)}</div>
      </section>

      <div className="workspace-tabs">{["Overview", "Evidence", "Hypotheses", "Tests", "Timeline"].map((name) => <button className={tab === name ? "selected" : ""} onClick={() => setTab(name)} key={name}>{name}</button>)}</div>

      {tab === "Overview" && <div className="workspace-grid">
        <section className="card workspace-panel"><PanelHeading icon={<ShieldAlert size={14}/>} title="Current diagnosis" action="Not confirmed"/><div className="diagnosis"><div className="diagnosis-score">82<span>%</span></div><div><h3>Browser-to-API CORS or origin policy</h3><p>Strongest current hypothesis based on the browser transport error and available backend evidence. It remains a hypothesis until a diagnostic test confirms the causal chain.</p><div className="confidence"><div style={{width:"82%"}}/></div></div></div></section>
        <section className="card workspace-panel"><PanelHeading icon={<FlaskConical size={14}/>} title="Next diagnostic test" action="Pending"/><div className="test-card"><div className="test-icon"><Terminal size={15}/></div><div><h3>Call endpoint outside the browser</h3><p>Determine whether the API returns a response when browser-origin constraints are removed.</p><code>curl -i -X POST &lt;endpoint&gt;</code></div></div><button className="secondary full"><ClipboardCheck size={14}/> Mark test result</button></section>
        <section className="card workspace-panel"><PanelHeading icon={<GitBranch size={14}/>} title="Evidence summary" action={`${evidence.length} items`}/><div className="evidence-list">{evidence.slice(0,3).map((item) => <EvidenceRow key={item.id} item={item}/>)}{evidence.length === 0 && <Empty text="No evidence has been attached yet."/>}</div></section>
        <section className="card workspace-panel"><PanelHeading icon={<Sparkles size={14}/>} title="Ranked hypotheses" action={`${incident.hypotheses.length} candidates`}/>{incident.hypotheses.map((hypothesis) => <div className="hypothesis" key={hypothesis.id}><div><strong>{hypothesis.title}</strong><p>{hypothesis.rationale}</p></div><span className={`confidence-number ${hypothesis.status}`}>{hypothesis.confidence}%</span></div>)}</section>
      </div>}

      {tab === "Evidence" && <section className="card workspace-panel large-panel"><PanelHeading icon={<GitBranch size={14}/>} title="Evidence ledger" action={`${evidence.length} observations`}/><div className="evidence-list spacious">{evidence.map((item) => <EvidenceRow key={item.id} item={item} detailed/>)}<button className="secondary" onClick={() => setShowEvidence(true)}><Plus size={14}/> Add observation</button></div></section>}
      {tab === "Hypotheses" && <section className="card workspace-panel large-panel"><PanelHeading icon={<Sparkles size={14}/>} title="Hypothesis matrix" action="Ranked by evidence"/>{incident.hypotheses.map((h) => <div className="hypothesis expanded" key={h.id}><div><div className="hypothesis-title"><strong>{h.title}</strong><span className={`state ${h.status}`}>{h.status}</span></div><p>{h.rationale}</p><small>Supported by {h.evidenceIds.length} evidence item(s)</small></div><span className="confidence-number">{h.confidence}%</span></div>)}</section>}
      {tab === "Tests" && <section className="card workspace-panel large-panel"><PanelHeading icon={<FlaskConical size={14}/>} title="Diagnostic tests" action={`${incident.tests.length} tests`}/>{incident.tests.map((test) => <div className="test-row" key={test.id}><div className={`test-state ${test.status}`}>{test.status === "passed" ? <CheckCircle2 size={13}/> : <span/>}</div><div><strong>{test.title}</strong><p>{test.expected}</p>{test.command && <code>{test.command}</code>}{test.result && <div className="result">Result: {test.result}</div>}</div><span className="state">{test.status}</span></div>)}</section>}
      {tab === "Timeline" && <section className="card workspace-panel large-panel"><PanelHeading icon={<GitBranch size={14}/>} title="Investigation timeline" action={`${incident.events.length} events`}/><div className="full-timeline">{incident.events.map((event) => <div className="timeline-row" key={event.id}><div className="timeline-marker"/><div><div className="eyebrow">{event.stage}</div><strong>{event.title}</strong><p>{event.description}</p><time>{event.timestamp}</time></div></div>)}</div></section>}
    </main>

    {showEvidence && <div className="modal-backdrop"><div className="modal card"><div className="modal-title"><strong>Add evidence</strong><button className="icon-button" onClick={() => setShowEvidence(false)}><X size={15}/></button></div><p className="modal-help">Record an observation, not a conclusion. Evidence is what TraceFlow uses to evaluate hypotheses.</p><form onSubmit={addEvidence} className="evidence-form"><label>Title<input required name="title" placeholder="e.g. Browser console error"/></label><label>Type<select name="kind"><option value="error">Error</option><option value="log">Log</option><option value="request">Request</option><option value="screenshot">Screenshot</option><option value="note">Note</option></select></label><label>Source<input required name="source" placeholder="Chrome console, terminal, Sentry..."/></label><label>Observation<textarea required name="content" rows={5} placeholder="Paste the exact observed evidence here."/></label><button className="primary" type="submit">Attach evidence</button></form></div></div>}
  </div>
}

function PanelHeading({ icon, title, action }: { icon: React.ReactNode; title: string; action: string }) { return <div className="workspace-panel-heading"><span>{icon}<strong>{title}</strong></span><small>{action}</small></div>; }
function EvidenceRow({ item, detailed = false }: { item: Evidence; detailed?: boolean }) { return <div className={`evidence-row ${detailed ? "detailed" : ""}`}><div className="evidence-kind">{item.kind}</div><div><strong>{item.title}</strong><p>{item.content}</p>{detailed && <small>{item.source} · {item.createdAt}</small>}</div></div>; }
function Empty({ text }: { text: string }) { return <div className="empty">{text}</div>; }
