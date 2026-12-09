export interface TraceHeapObject {
  id: string;
  type: string;
  repr: string;
  items?: string[];
  entries?: Array<[string, string]>;
}

export interface TraceFrameInfo {
  name: string;
  line: number;
  locals: Record<string, { value: string; type: string; refId?: string }>;
}

export interface FlowchartNode {
  id: string;
  kind: 'start' | 'end' | 'process' | 'decision' | 'output' | 'input' | 'function';
  label: string;
  line: number;
  scope?: string;
}

export interface FlowchartEdge {
  from: string;
  to: string;
  kind: 'next' | 'yes' | 'no' | 'loop_back';
  label?: string;
}

export interface FlowchartGraph {
  nodes: FlowchartNode[];
  edges: FlowchartEdge[];
}

export interface StepExplanationDetail {
  title: string;
  what: string;
  why: string;
  nextStep: string;
  effect: string;
}

export interface TraceErrorInfo {
  line: number;
  type: string;
  message: string;
  explanation: string;
}

export interface TraceStep {
  step: number;
  line: number;
  event: 'line' | 'call' | 'return' | 'exception';
  functionName: string;
  stack: string[];
  frames?: TraceFrameInfo[];
  locals: Record<string, { value: string; type: string; refId?: string }>;
  heap?: Record<string, TraceHeapObject>;
  changedVars?: { created: string[]; updated: string[]; deleted?: string[] };
  previousValues?: Record<string, string>;
  explanation?: string;
  stepDetail?: StepExplanationDetail;
  flowNodeId?: string;
  flowBranch?: 'yes' | 'no' | 'loop' | null;
  returnValue?: string;
  stdout: string;
  error?: string;
}
