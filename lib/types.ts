export type Severity = "Low" | "Medium" | "High" | "Critical";
export type IncidentStatus = "Open" | "Investigating" | "Blocked" | "Resolved";
export type InvestigationStage = "Incident" | "Evidence" | "Hypotheses" | "Tests" | "Diagnosis" | "Resolution";

export type Evidence = {
  id: string;
  kind: "log" | "error" | "request" | "screenshot" | "note";
  title: string;
  content: string;
  source: string;
  createdAt: string;
};

export type Hypothesis = {
  id: string;
  title: string;
  confidence: number;
  rationale: string;
  status: "unverified" | "supported" | "rejected";
  evidenceIds: string[];
};

export type DiagnosticTest = {
  id: string;
  title: string;
  command?: string;
  expected: string;
  result?: string;
  status: "pending" | "running" | "passed" | "failed";
  hypothesisId: string;
};

export type InvestigationEvent = {
  id: string;
  stage: InvestigationStage;
  title: string;
  description: string;
  timestamp: string;
};

export type Incident = {
  id: number;
  title: string;
  description: string;
  category: string;
  severity: Severity;
  status: IncidentStatus;
  updated: string;
  stage: InvestigationStage;
  evidence: Evidence[];
  hypotheses: Hypothesis[];
  tests: DiagnosticTest[];
  events: InvestigationEvent[];
};
