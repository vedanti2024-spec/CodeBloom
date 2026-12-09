import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BookOpen,
  Box,
  Check,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Edit3,
  Layers,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  Terminal,
} from 'lucide-react';
import { apiRequest, ApiError } from '@/lib/api';
import { PythonEditor } from '@/components/PythonEditor';
import { ExecutionFlowchart } from '@/components/ExecutionFlowchart';
import type {
  FlowchartGraph,
  TraceErrorInfo,
  TraceFrameInfo,
  TraceStep,
} from '@/types/visualizer';

interface VisualizerPreset {
  name: string;
  conceptKey: string;
  code: string;
  defaultStdin?: string;
}

const VISUALIZER_PRESETS: VisualizerPreset[] = [
  {
    name: 'For Loop',
    conceptKey: 'loops',
    code: `for i in range(1, 4):\n    print("Number:", i)`,
  },
  {
    name: 'String Iteration',
    conceptKey: 'strings',
    code: `student = "Vedanti"\n\nfor letter in student:\n    print(letter)`,
  },
  {
    name: 'Variables & Assignment',
    conceptKey: 'variables',
    code: `score = 80\nbonus = 15\nscore = score + bonus\nprint("Final Score:", score)`,
  },
  {
    name: 'If-Else Conditionals',
    conceptKey: 'conditionals',
    code: `age = 20\n\nif age >= 18:\n    print("Eligible")\nelse:\n    print("Not Eligible")`,
  },
  {
    name: 'While Loop Countdown',
    conceptKey: 'loops',
    code: `count = 3\nwhile count > 0:\n    print("Tick:", count)\n    count -= 1\nprint("Liftoff!")`,
  },
  {
    name: 'Nested Loops',
    conceptKey: 'nested_loops',
    code: `for row in range(1, 3):\n    for col in range(1, 3):\n        print(f"({row},{col})")`,
  },
  {
    name: 'Lists, Dicts & Aliasing',
    conceptKey: 'collections',
    code: `a = [10, 20]\nb = a\nb.append(30)\nstats = {"count": len(a), "top": a[-1]}\nprint("List:", a, "| Stats:", stats)`,
  },
  {
    name: 'Functions & Call Stack',
    conceptKey: 'functions',
    code: `def square(x):\n    res = x * x\n    return res\n\nans = square(4)\nprint("Square:", ans)`,
  },
  {
    name: 'Input & Output',
    conceptKey: 'io',
    code: `name = input("Enter name: ")\nage = int(input("Enter age: "))\nprint("Hello", name, "- Age:", age)`,
    defaultStdin: 'Vedanti\n21',
  },
  {
    name: 'Runtime Error Demo',
    conceptKey: 'errors',
    code: `total = 100\ncount = 0\navg = total / count\nprint(avg)`,
  },
];

interface ConceptGuide {
  title: string;
  summary: string;
  points: Array<{ label: string; detail: string }>;
  diagram: string[];
  sampleCode: string;
  expectedOutput: string;
}

const CONCEPT_GUIDES: Record<string, ConceptGuide> = {
  variables: {
    title: 'Variables & Assignment',
    summary: 'Variables are named labels pointing to objects in memory. Reassigning updates which object the name points to.',
    points: [
      { label: 'What is a variable?', detail: 'A human-friendly name bound to a value using `=`.' },
      { label: 'How updates work', detail: 'Python evaluates the right-hand side first, then updates the variable reference.' },
      { label: 'Data types', detail: 'Every value has a concrete runtime type (`int`, `str`, `float`, `bool`, `list`).' },
    ],
    diagram: ['Evaluate RHS expression', 'Bind variable name -> object', 'Read or update value later'],
    sampleCode: `x = 10\nx = x + 5\nprint(x)`,
    expectedOutput: '15',
  },
  conditionals: {
    title: 'Conditional Statements (if / elif / else)',
    summary: 'Python checks boolean conditions top-to-bottom and executes ONLY the first True branch.',
    points: [
      { label: 'Why needed?', detail: 'Allows programs to make decisions based on real values.' },
      { label: 'True branch (Yes)', detail: 'Enters indented lines immediately below `if`.' },
      { label: 'False branch (No)', detail: 'Skips the `if` body and takes `elif` or `else` instead.' },
    ],
    diagram: ['Evaluate condition', 'True -> Enter if block', 'False -> Take else / skip'],
    sampleCode: `age = 20\nif age >= 18:\n    print("Eligible")\nelse:\n    print("Not Eligible")`,
    expectedOutput: 'Eligible',
  },
  loops: {
    title: 'For & While Loops',
    summary: 'Loops repeat a block cleanly without copying code—either over items (`for`) or while a test holds (`while`).',
    points: [
      { label: 'How a for loop works', detail: 'Pulls one item at a time from a range, string, or list until exhausted.' },
      { label: 'How a while loop works', detail: 'Re-checks its condition before every iteration and runs while True.' },
      { label: 'When does it stop?', detail: 'When all items are consumed (`for`) or the condition becomes False (`while`).' },
    ],
    diagram: ['Initialize / get first item', 'Test condition / next item', 'Run body -> Loop back until done'],
    sampleCode: `for i in range(1, 4):\n    print("Number:", i)`,
    expectedOutput: 'Number: 1\nNumber: 2\nNumber: 3',
  },
  nested_loops: {
    title: 'Nested Loops (Outer & Inner)',
    summary: 'For every single pass of the outer loop, the inner loop runs completely from start to finish.',
    points: [
      { label: 'Outer loop', detail: 'Moves one step (e.g., `row = 1`), then triggers the entire inner loop.' },
      { label: 'Inner loop', detail: 'Finishes all iterations (`col = 1, 2`) before outer loop advances to `row = 2`.' },
      { label: 'Real usage', detail: '2D grids, matrices, multiplication tables, and comparing pairs.' },
    ],
    diagram: ['Outer step 1 -> Inner runs 1..N', 'Outer step 2 -> Inner runs 1..N', 'Exit outer loop'],
    sampleCode: `for r in range(1, 3):\n    for c in range(1, 3):\n        print(r, c)`,
    expectedOutput: '1 1\n1 2\n2 1\n2 2',
  },
  strings: {
    title: 'Strings & Character Iteration',
    summary: 'Strings are ordered, immutable sequences of characters—looping visits one character per step.',
    points: [
      { label: 'Indexing', detail: '`s[0]` reads the first character; `s[-1]` reads the last character.' },
      { label: 'Iteration', detail: '`for ch in text:` sets `ch` to each letter sequentially.' },
      { label: 'Immutability', detail: 'Operations create new strings without altering existing characters.' },
    ],
    diagram: ['Bind string variable', 'Pick next char s[idx]', 'Process char -> Advance idx'],
    sampleCode: `for ch in "Py":\n    print(ch)`,
    expectedOutput: 'P\ny',
  },
  collections: {
    title: 'Lists, Dictionaries & Heap References',
    summary: 'Mutable collections live on the heap so variables referencing the same object share in-place changes.',
    points: [
      { label: 'Lists (`[]`)', detail: 'Ordered, mutable sequences supporting `.append()`, indexing, and slicing.' },
      { label: 'Dictionaries (`{}`)', detail: 'Key-value mappings with fast O(1) lookup and updates.' },
      { label: 'Aliasing vs Copy', detail: '`b = a` shares the same heap object; `.copy()` creates a separate list.' },
    ],
    diagram: ['Allocate collection on heap', 'Mutate in place (.append / [k]=v)', 'All shared aliases see update'],
    sampleCode: `nums = [1, 2]\nnums.append(3)\nprint(nums)`,
    expectedOutput: '[1, 2, 3]',
  },
  functions: {
    title: 'Functions & Call Stack',
    summary: 'Defining a function stores it in memory; calling it pushes a fresh stack frame with parameters and local variables.',
    points: [
      { label: 'Definition (`def`)', detail: 'Registers function signature without running its body yet.' },
      { label: 'Function Call', detail: 'Pushes a new stack frame binding arguments to parameters.' },
      { label: 'Return', detail: 'Sends value back to the caller and pops the stack frame.' },
    ],
    diagram: ['Define def fn(params)', 'Call fn(args) -> Push Stack Frame', 'Run body -> Return value & Pop Frame'],
    sampleCode: `def double(n):\n    return n * 2\nprint(double(6))`,
    expectedOutput: '12',
  },
  io: {
    title: 'Input & Output Flow',
    summary: 'Programs receive data via `input()` (as `str`), convert/process it, and display results with `print()`.',
    points: [
      { label: 'Input (`input()`)', detail: 'Reads a line of text (`str`) from user stdin.' },
      { label: 'Conversion', detail: 'Wrap with `int()` or `float()` when performing numeric calculations.' },
      { label: 'Output (`print()`)', detail: 'Formats text onto the Output Console.' },
    ],
    diagram: ['Read Stdin -> str', 'Convert / Process Data', 'Format & Print Output'],
    sampleCode: `name = input("Name: ")\nprint("Hi", name)`,
    expectedOutput: 'Name: Vedanti\nHi Vedanti',
  },
  errors: {
    title: 'Understanding Python Errors',
    summary: 'Syntax errors happen before running; runtime exceptions stop execution at the exact failing line.',
    points: [
      { label: 'SyntaxError', detail: 'Grammar problem parsed before Step 1 begins.' },
      { label: 'Runtime Exceptions', detail: 'Errors like `ZeroDivisionError`, `NameError`, or `IndexError` during execution.' },
      { label: 'Debugging Tip', detail: 'Inspect variable values right above the failing line to spot the cause.' },
    ],
    diagram: ['Execute valid lines cleanly', 'Hit invalid operation', 'Stop & report exact line + reason'],
    sampleCode: `x = 10\nprint(x / 0)`,
    expectedOutput: 'ZeroDivisionError: division by zero',
  },
};

const ARCHITECTURE_STAGES = [
  {
    stage: '1. Python Source Code',
    role: 'Your readable `.py` code written in the editor (`for`, `if`, `def`, variables).',
    tone: 'bg-[#EDE5FF] border-[#D3C2FF] text-[#5E3AC4]',
  },
  {
    stage: '2. Parsing & Compilation',
    role: 'Python checks syntax, builds an Abstract Syntax Tree (AST), and compiles it internally into bytecode.',
    tone: 'bg-[#E8F1FF] border-[#C5DCFF] text-blue-700',
  },
  {
    stage: '3. Python Bytecode',
    role: 'Low-level platform-independent instructions (`.pyc`) optimized for the Python interpreter — NOT raw native CPU machine code.',
    tone: 'bg-[#F5F0FF] border-[#DFD2FF] text-[#6540D7]',
  },
  {
    stage: '4. Python Virtual Machine (PVM)',
    role: 'CPython’s runtime engine fetches each bytecode instruction, manages stack frames, objects on the heap, and garbage collection.',
    tone: 'bg-[#FFF3DC] border-[#F5DDA0] text-amber-800',
  },
  {
    stage: '5. Execution',
    role: 'Statements execute step by step, updating variables, evaluating conditions, looping, and calling functions.',
    tone: 'bg-[#EEFBF3] border-[#CBEFD8] text-emerald-700',
  },
  {
    stage: '6. Output',
    role: 'Printed results (`stdout`) or exceptions (`stderr`) appear cleanly in your console.',
    tone: 'bg-[#19163B] border-[#312B66] text-emerald-300',
  },
];

export const VisualizerPage: React.FC = () => {
  const [selectedPreset, setSelectedPreset] = useState(VISUALIZER_PRESETS[0].name);
  const [code, setCode] = useState(VISUALIZER_PRESETS[0].code);
  const [stdin, setStdin] = useState('');
  const [showStdin, setShowStdin] = useState(false);
  const [codeEditMode, setCodeEditMode] = useState(false);
  const [learnPanelTab, setLearnPanelTab] = useState<'memory' | 'concept' | 'architecture'>('memory');

  const [steps, setSteps] = useState<TraceStep[]>([]);
  const [flowchart, setFlowchart] = useState<FlowchartGraph | undefined>(undefined);
  const [errorInfo, setErrorInfo] = useState<TraceErrorInfo | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedFrameIdx, setSelectedFrameIdx] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(750);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [unsupportedReasons, setUnsupportedReasons] = useState<string[]>([]);
  const [truncated, setTruncated] = useState(false);
  const [traceStderr, setTraceStderr] = useState('');

  useEffect(() => {
    if (!playing || steps.length === 0) return;
    if (currentIdx >= steps.length - 1) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => {
      setCurrentIdx((i) => Math.min(steps.length - 1, i + 1));
    }, speedMs);
    return () => clearTimeout(timer);
  }, [playing, currentIdx, steps.length, speedMs]);

  const runTrace = async (sourceCode = code, stdinText = stdin, autoAnimate = true) => {
    setLoading(true);
    setPlaying(false);
    setError('');
    setErrorInfo(null);
    setUnsupportedReasons([]);
    setTruncated(false);
    setTraceStderr('');
    try {
      const res = await apiRequest<{
        steps: TraceStep[];
        stdout: string;
        stderr: string;
        flowchart?: FlowchartGraph;
        errorInfo?: TraceErrorInfo | null;
        needsInput?: boolean;
        unsupported?: boolean;
        unsupportedReasons?: string[];
        truncated?: boolean;
      }>('/visualizer/trace', {
        method: 'POST',
        body: JSON.stringify({ code: sourceCode, stdin: stdinText }),
      });

      const nextSteps = res.steps || [];
      setSteps(nextSteps);
      setFlowchart(res.flowchart);
      setErrorInfo(res.errorInfo || null);
      setCurrentIdx(0);
      setSelectedFrameIdx(null);
      setTraceStderr(res.stderr || '');
      setTruncated(Boolean(res.truncated));
      if (res.needsInput) {
        setShowStdin(true);
      }
      if (res.unsupported && res.unsupportedReasons && res.unsupportedReasons.length > 0) {
        setUnsupportedReasons(res.unsupportedReasons);
        setCodeEditMode(true);
      } else if (res.errorInfo && nextSteps.length === 0) {
        setCodeEditMode(false);
      } else {
        setCodeEditMode(false);
        if (autoAnimate && nextSteps.length > 1) {
          setPlaying(true);
        }
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to trace execution.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Load & animate initial preset cleanly on open
    void runTrace(VISUALIZER_PRESETS[0].code, '', false);
  }, []);

  const activeStep = steps[currentIdx] || null;
  const codeLines = code.split('\n');
  const activeLineSrc = activeStep && activeStep.line > 0 ? codeLines[activeStep.line - 1] || '' : '';
  const stepProgressPct = steps.length > 0 ? Math.round(((currentIdx + 1) / steps.length) * 100) : 0;

  const visitedNodeIds = useMemo(() => {
    const ids = new Set<string>(['start']);
    steps.slice(0, currentIdx + 1).forEach((s) => {
      if (s.flowNodeId) ids.add(s.flowNodeId);
    });
    return ids;
  }, [steps, currentIdx]);

  const executedLinesSet = useMemo(
    () => new Set(steps.slice(0, currentIdx + 1).map((s) => s.line)),
    [steps, currentIdx]
  );

  const frames: TraceFrameInfo[] =
    activeStep?.frames && activeStep.frames.length > 0
      ? activeStep.frames
      : activeStep
        ? [
            {
              name: activeStep.functionName === '<module>' ? '<module>' : `${activeStep.functionName}()`,
              line: activeStep.line,
              locals: activeStep.locals,
            },
          ]
        : [];
  const inspectedFrameIdx =
    selectedFrameIdx !== null && selectedFrameIdx >= 0 && selectedFrameIdx < frames.length
      ? selectedFrameIdx
      : Math.max(0, frames.length - 1);
  const inspectedFrame = frames[inspectedFrameIdx] || null;
  const inspectedLocals = inspectedFrame ? inspectedFrame.locals : activeStep?.locals || {};
  const isTopFrame = inspectedFrameIdx === frames.length - 1;

  const heapEntries = activeStep?.heap ? Object.values(activeStep.heap) : [];
  const pointersByRefId = new Map<string, string[]>();
  for (const fr of frames) {
    for (const [varName, info] of Object.entries(fr.locals)) {
      if (info.refId) {
        const list = pointersByRefId.get(info.refId) || [];
        list.push(`${fr.name}.${varName}`);
        pointersByRefId.set(info.refId, list);
      }
    }
  }

  const createdSet = new Set(activeStep?.changedVars?.created || []);
  const updatedSet = new Set(activeStep?.changedVars?.updated || []);
  const activeConceptKey =
    VISUALIZER_PRESETS.find((p) => p.name === selectedPreset)?.conceptKey ||
    (/\bdef\s+/.test(code)
      ? 'functions'
      : /\bfor\b/.test(code) || /\bwhile\b/.test(code)
        ? 'loops'
        : /\bif\b/.test(code)
          ? 'conditionals'
          : 'variables');
  const activeConcept = CONCEPT_GUIDES[activeConceptKey] || CONCEPT_GUIDES.variables;

  return (
    <div className="space-y-5 min-w-0">
      {/* Compact Header Strip matching Screenshot */}
      <div className="bloom-hero-gradient rounded-3xl border border-[#E5DBFF] shadow-card px-5 py-4 sm:px-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#8B65F8] to-[#6540D7] text-white flex items-center justify-center shadow-sm shrink-0">
            <Play className="w-4 h-4 fill-white ml-0.5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-black text-[#171936] leading-tight">Code Visualizer</h1>
            <p className="text-xs text-[#524E78] font-medium">See Python Code &amp; Execution Flowchart in Action!</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedPreset}
            aria-label="Sample Python Program"
            onChange={(e) => {
              const p = VISUALIZER_PRESETS.find((x) => x.name === e.target.value);
              if (p) {
                setSelectedPreset(p.name);
                setCode(p.code);
                const nextStdin = p.defaultStdin || '';
                setStdin(nextStdin);
                if (nextStdin) setShowStdin(true);
                void runTrace(p.code, nextStdin, true);
              }
            }}
            className="px-3.5 py-2 rounded-full bg-white border border-[#DFD2FF] text-xs font-bold text-[#171936]"
          >
            {VISUALIZER_PRESETS.map((p) => (
              <option key={p.name} value={p.name}>
                Sample: {p.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowStdin((s) => !s)}
            className="px-3.5 py-2 rounded-full bg-white border border-[#DFD2FF] text-xs font-bold text-[#6540D7] hover:bg-[#F5F0FF] transition"
          >
            {showStdin ? 'Hide Stdin' : 'Sample Stdin'}
          </button>

          <button
            type="button"
            onClick={() => void runTrace(code, stdin, true)}
            disabled={loading}
            data-testid="visualizer-run-btn"
            className="bloom-btn-primary px-5 py-2 text-xs inline-flex items-center gap-1.5 transition disabled:opacity-60"
          >
            <Play className="w-3.5 h-3.5 fill-white" />
            <span>{loading ? 'Tracing Python...' : 'Run & Visualize'}</span>
          </button>
        </div>
      </div>

      {showStdin && (
        <div className="bloom-card p-3.5 space-y-1.5">
          <label className="block text-[11px] font-extrabold text-[#6540D7]">
            Sample Stdin Input Lines (one value per line for programs calling <code>input()</code>)
          </label>
          <textarea
            rows={2}
            value={stdin}
            onChange={(e) => setStdin(e.target.value)}
            placeholder={'Example:\nVedanti\n21'}
            className="w-full px-3 py-2 rounded-xl border border-[#E2D6FF] font-mono text-xs"
          />
        </div>
      )}

      {/* Honest Notices / Syntax & Unsupported Diagnostics */}
      {unsupportedReasons.length > 0 && (
        <div
          data-testid="visualizer-unsupported-banner"
          className="p-4 rounded-2xl bg-[#FFF8EC] border border-[#F6DFB8] text-amber-800 text-xs space-y-1.5"
        >
          <div className="font-extrabold flex items-center gap-2 text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
            Visualizer Input / Scope Notice
          </div>
          <ul className="list-disc pl-5 space-y-0.5">
            {unsupportedReasons.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </div>
      )}

      {errorInfo && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs space-y-1">
          <div className="font-extrabold flex items-center gap-2 text-rose-900">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            {errorInfo.type} on Line {errorInfo.line}: {errorInfo.message}
          </div>
          <p>{errorInfo.explanation}</p>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {truncated && (
        <div className="px-4 py-2 rounded-xl bg-[#FFF8EC] border border-[#F6DFB8] text-amber-800 text-xs">
          Trace capped at 400 steps cleanly to keep your browser responsive.
        </div>
      )}

      {/* TOP 2-COLUMN ANIMATED STAGE (Matches Reference Layout) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Dark macOS Code Window + Playback Controls */}
        <div className="lg:col-span-6 flex flex-col justify-between gap-3 min-w-0">
          <div className="rounded-3xl bg-[#19163B] text-white border border-[#2C2760] shadow-card overflow-hidden flex-1 flex flex-col">
            {/* macOS Header Bar */}
            <div className="px-4 py-2.5 bg-[#131030] border-b border-white/10 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-rose-500" />
                <span className="w-3 h-3 rounded-full bg-amber-400" />
                <span className="w-3 h-3 rounded-full bg-emerald-400" />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono text-[#B6AFD8]">python3 • editor</span>
                <button
                  type="button"
                  onClick={() => setCodeEditMode((m) => !m)}
                  className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-[11px] font-bold text-white inline-flex items-center gap-1 transition"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>{codeEditMode || steps.length === 0 ? 'Live Trace View' : 'Edit Code'}</span>
                </button>
              </div>
            </div>

            {codeEditMode || steps.length === 0 ? (
              <div className="p-3 bg-white flex-1">
                <PythonEditor value={code} onChange={setCode} height="270px" />
              </div>
            ) : (
              <div
                data-testid="visualizer-line-trace"
                className="p-4 font-mono text-xs sm:text-[13px] overflow-x-auto flex-1 space-y-1 min-h-[250px]"
              >
                {codeLines.map((ln, idx) => {
                  const lineNo = idx + 1;
                  const isCurrent = activeStep?.line === lineNo;
                  const isErrLine = errorInfo?.line === lineNo && (activeStep?.event === 'exception' || steps.length === 0 || currentIdx === steps.length - 1);
                  const wasExecuted = executedLinesSet.has(lineNo);
                  return (
                    <div
                      key={lineNo}
                      data-active-line={isCurrent ? 'true' : 'false'}
                      onClick={() => {
                        const matchingIdx = steps.findIndex((s) => s.line === lineNo);
                        if (matchingIdx >= 0) {
                          setPlaying(false);
                          setCurrentIdx(matchingIdx);
                        }
                      }}
                      className={`flex items-center gap-3 px-2.5 py-1 rounded-lg cursor-pointer transition ${
                        isErrLine
                          ? 'bg-rose-500/30 border border-rose-400/50 text-white font-bold'
                          : isCurrent
                            ? 'bg-gradient-to-r from-[#8B65F8]/85 to-[#6540D7]/60 text-white font-bold shadow-sm'
                            : wasExecuted
                              ? 'bg-emerald-500/10 text-white/95 hover:bg-white/5'
                              : 'text-[#9A92C8] hover:bg-white/5'
                      }`}
                    >
                      <span className="w-5 text-right text-[#8A82B8] select-none">{lineNo}</span>
                      <span className="w-3 text-amber-300 font-bold">{isCurrent ? '▶' : wasExecuted ? '•' : ''}</span>
                      <span className="whitespace-pre">{ln || ' '}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Playback Transport + Progress Bar matching Reference */}
          <div className="bloom-card p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    if (steps.length === 0) return;
                    if (currentIdx >= steps.length - 1) setCurrentIdx(0);
                    setCodeEditMode(false);
                    setPlaying((p) => !p);
                  }}
                  disabled={steps.length === 0}
                  data-testid="visualizer-play-btn"
                  className="bloom-btn-primary px-4 py-1.5 text-xs inline-flex items-center gap-1.5 disabled:opacity-50"
                >
                  {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-white" />}
                  <span>{playing ? 'Pause' : 'Play'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    setCodeEditMode(false);
                    setCurrentIdx((i) => Math.max(0, i - 1));
                  }}
                  disabled={currentIdx === 0 || steps.length === 0}
                  data-testid="visualizer-prev-btn"
                  className="px-3 py-1.5 rounded-full bg-white border border-[#DFD2FF] hover:border-[#8B65F8] text-xs font-bold text-[#171936] inline-flex items-center gap-1 disabled:opacity-40 transition"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Prev
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    setCodeEditMode(false);
                    setCurrentIdx((i) => Math.min(steps.length - 1, i + 1));
                  }}
                  disabled={steps.length === 0 || currentIdx >= steps.length - 1}
                  data-testid="visualizer-next-btn"
                  className="px-3.5 py-1.5 rounded-full bg-white border border-[#DFD2FF] hover:border-[#8B65F8] text-xs font-bold text-[#171936] inline-flex items-center gap-1 disabled:opacity-40 transition"
                >
                  Next Step <ChevronRight className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    setCodeEditMode(false);
                    setCurrentIdx(0);
                  }}
                  disabled={steps.length === 0}
                  data-testid="visualizer-reset-btn"
                  className="px-3.5 py-1.5 rounded-full bg-white border border-[#DFD2FF] hover:border-[#8B65F8] text-xs font-bold text-[#171936] inline-flex items-center gap-1 disabled:opacity-40 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset
                </button>
              </div>

              <select
                value={speedMs}
                onChange={(e) => setSpeedMs(Number(e.target.value))}
                aria-label="Playback Speed"
                className="px-3 py-1.5 rounded-full bg-[#FAF8FF] border border-[#DFD2FF] text-xs font-bold text-[#171936]"
              >
                <option value={1250}>0.5x</option>
                <option value={750}>1x</option>
                <option value={450}>1.5x</option>
                <option value={240}>2x</option>
              </select>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex-1 relative h-2.5 rounded-full bg-[#EDE5FF] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#8B65F8] to-[#6540D7] transition-all duration-200"
                  style={{ width: `${stepProgressPct}%` }}
                />
              </div>
              <input
                type="range"
                min={0}
                max={Math.max(0, steps.length - 1)}
                value={currentIdx}
                disabled={steps.length === 0}
                onChange={(e) => {
                  setPlaying(false);
                  setCodeEditMode(false);
                  setCurrentIdx(Number(e.target.value));
                }}
                aria-label="Execution Step Slider"
                className="w-24 accent-[#7555D9] hidden sm:block"
              />
              <span data-testid="visualizer-step-counter" className="text-xs font-extrabold text-[#6540D7] shrink-0">
                {steps.length > 0 ? `Step ${currentIdx + 1} / ${steps.length}` : 'Ready'}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Animated SVG Execution Flowchart */}
        <div className="lg:col-span-6 min-w-0">
          <ExecutionFlowchart
            graph={flowchart}
            activeNodeId={activeStep?.flowNodeId}
            activeBranch={activeStep?.flowBranch}
            visitedNodeIds={visitedNodeIds}
            activeLine={activeStep?.line}
            hasError={Boolean(activeStep?.event === 'exception' || errorInfo)}
            onSelectLine={(line) => {
              const targetIdx = steps.findIndex((s) => s.line === line && s.step >= (activeStep?.step || 1));
              const fallbackIdx = targetIdx >= 0 ? targetIdx : steps.findIndex((s) => s.line === line);
              if (fallbackIdx >= 0) {
                setPlaying(false);
                setCodeEditMode(false);
                setCurrentIdx(fallbackIdx);
              }
            }}
          />
        </div>
      </div>

      {/* BOTTOM 4 SYNCHRONIZED CARDS (Matches Reference Screenshot Composition) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
        {/* Card 1: What's Happening Right Now? / Understand The Execution */}
        <section className="bloom-card p-4 space-y-3 flex flex-col justify-between" data-testid="visualizer-explanation-panel">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold text-[#171936] flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4 text-amber-500 fill-amber-400" />
                What&apos;s Happening Right Now?
              </h2>
            </div>

            {activeStep ? (
              <div className="p-3 rounded-2xl bg-[#F5F0FF] border border-[#E2D6FF] space-y-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#6540D7] text-white font-black text-[11px] flex items-center justify-center shrink-0">
                    {activeStep.step}
                  </span>
                  <span className="font-extrabold text-[#171936]">
                    {activeStep.stepDetail?.title || 'Executing Step'}
                  </span>
                </div>
                <p className="text-[#2D2F52] leading-relaxed font-medium">
                  {activeStep.stepDetail?.what || activeStep.explanation}
                </p>
                {activeLineSrc.trim() && (
                  <div className="px-2.5 py-1.5 rounded-lg bg-white border border-[#DFD2FF] font-mono text-[11px] text-[#5E3AC4] truncate">
                    {activeLineSrc.trim()}
                  </div>
                )}
              </div>
            ) : (
              <div className="p-3 rounded-2xl bg-[#FAF8FF] border border-[#EDE6FF] text-xs text-[#5B5E7B]">
                Click <strong>Run &amp; Visualize</strong> to trace your code step by step.
              </div>
            )}
          </div>

          {activeStep?.stepDetail && (
            <div className="p-2.5 rounded-xl bg-[#FAF8FF] border border-[#EDE6FF] text-[11px] text-[#4A4969] space-y-1">
              <div className="font-extrabold uppercase tracking-wide text-[10px] text-[#6540D7]">
                Understand The Execution
              </div>
              <div>
                <strong>Why:</strong> {activeStep.stepDetail.why}
              </div>
              <div>
                <strong>Next:</strong> {activeStep.stepDetail.nextStep}
              </div>
            </div>
          )}
        </section>

        {/* Card 2: Variables Explorer */}
        <section className="bloom-card p-4 space-y-3" data-testid="visualizer-variables-panel">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold text-[#171936] flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-[#6540D7]" /> Variables Explorer
            </h2>
            {activeStep && (
              <span className="text-[10.5px] font-bold text-[#6540D7] font-mono">
                {inspectedFrame?.name || '<module>'}
              </span>
            )}
          </div>

          {!activeStep ? (
            <div className="text-xs text-[#5B5E7B] py-6 text-center">No trace loaded yet.</div>
          ) : Object.keys(inspectedLocals).length === 0 ? (
            <div className="text-xs text-[#5B5E7B] py-4">No variables created in this frame yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-[#EDE6FF] text-[#5B5E7B]">
                    <th className="py-1.5 pr-2 font-bold">Variable</th>
                    <th className="py-1.5 pr-2 font-bold">Type</th>
                    <th className="py-1.5 font-bold">Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2ECFF] font-mono">
                  {Object.entries(inspectedLocals).map(([k, info]) => {
                    const isNew = isTopFrame && createdSet.has(k);
                    const isUpdated = isTopFrame && updatedSet.has(k);
                    const prevVal = isTopFrame ? activeStep.previousValues?.[k] : undefined;
                    return (
                      <tr key={k} className={isNew ? 'bg-[#EEFBF3]' : isUpdated ? 'bg-[#FFF9E6]' : ''}>
                        <td className="py-2 pr-2 font-bold text-[#171936]">{k}</td>
                        <td className="py-2 pr-2">
                          <span className="px-2 py-0.5 rounded bg-[#EDE5FF] text-[#6540D7] font-semibold text-[11px]">
                            {info.type}
                          </span>
                        </td>
                        <td className="py-2 text-emerald-700 font-bold break-all">
                          {prevVal ? (
                            <span>
                              <span className="line-through text-[#8D89A9] mr-1">{prevVal}</span>→ {info.value}
                            </span>
                          ) : (
                            info.value
                          )}
                          {isNew && <span className="ml-1.5 text-[9.5px] font-sans text-emerald-700">NEW</span>}
                          {isUpdated && <span className="ml-1.5 text-[9.5px] font-sans text-amber-700">UPD</span>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Card 3: Output Console */}
        <section
          className="bloom-card p-4 space-y-2.5 flex flex-col"
          data-testid="visualizer-console-panel"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold text-[#171936] flex items-center gap-1.5">
              <Terminal className="w-4 h-4 text-[#6540D7]" /> Output Console
            </h2>
            {activeStep?.stdout && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E2F6EA] text-emerald-700">
                Live Output
              </span>
            )}
          </div>
          <div className="rounded-2xl bg-[#19163B] text-white p-3.5 font-mono text-xs flex-1 min-h-[120px] overflow-auto">
            <pre className="text-emerald-300 whitespace-pre-wrap">
              {activeStep?.stdout || '(No output printed yet at this step)'}
            </pre>
            {(activeStep?.error || traceStderr) && (
              <pre className="mt-2 text-rose-300 whitespace-pre-wrap border-t border-white/10 pt-2">
                {activeStep?.error || traceStderr}
              </pre>
            )}
          </div>
        </section>

        {/* Card 4: Execution Steps Stepper */}
        <section className="bloom-card p-4 space-y-2.5 flex flex-col">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold text-[#171936] flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-[#6540D7]" /> Execution Steps
            </h2>
            <span className="text-[11px] font-semibold text-[#5B5E7B]">{steps.length} total</span>
          </div>

          <div className="space-y-1.5 max-h-[195px] overflow-y-auto pr-1 flex-1">
            {steps.length === 0 ? (
              <div className="text-xs text-[#5B5E7B] py-4 text-center">No steps recorded.</div>
            ) : (
              steps.map((st, idx) => {
                const isActive = idx === currentIdx;
                const isDone = idx < currentIdx;
                return (
                  <button
                    key={st.step}
                    type="button"
                    onClick={() => {
                      setPlaying(false);
                      setCodeEditMode(false);
                      setCurrentIdx(idx);
                    }}
                    className={`w-full text-left px-2.5 py-2 rounded-xl border text-xs flex items-center gap-2.5 transition ${
                      isActive
                        ? 'bg-[#EDE5FF] border-[#8B65F8] text-[#171936] font-bold shadow-xs'
                        : 'bg-[#FAF8FF] border-[#EDE6FF] text-[#4A4969] hover:border-[#C5B3FF]'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-[10px] font-black ${
                        isActive
                          ? 'bg-[#6540D7] text-white'
                          : isDone
                            ? 'bg-emerald-500 text-white'
                            : 'bg-[#E5DCFF] text-[#5E3AC4]'
                      }`}
                    >
                      {isActive ? <Play className="w-2.5 h-2.5 fill-white" /> : isDone ? <Check className="w-3 h-3" /> : st.step}
                    </span>
                    <span className="truncate flex-1">
                      {st.stepDetail?.title || `Line ${st.line}`}
                      {st.line > 0 ? ` (L${st.line})` : ''}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </section>
      </div>

      {/* SECONDARY EDUCATIONAL BAR: Call Stack & Memory / Concept Guide / How Python Runs */}
      <div className="bloom-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFEAFF] pb-3">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'memory', label: 'Memory & Call Stack', icon: Box },
              { id: 'concept', label: `Concept Guide: ${activeConcept.title}`, icon: BookOpen },
              { id: 'architecture', label: 'How Python Executes Code (Architecture)', icon: Cpu },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = learnPanelTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setLearnPanelTab(tab.id as typeof learnPanelTab)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition ${
                    active
                      ? 'bg-gradient-to-r from-[#8B65F8] to-[#6540D7] text-white shadow-sm'
                      : 'bg-[#FAF8FF] border border-[#EDE6FF] text-[#4A4969] hover:border-[#8B65F8]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {learnPanelTab === 'memory' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4" data-testid="visualizer-memory-panel">
            <div className="space-y-2">
              <div className="text-xs font-extrabold text-[#171936]">
                Active Call Stack Frames ({frames.length})
              </div>
              {frames.length === 0 ? (
                <div className="text-xs text-[#5B5E7B]">Run a trace to inspect call stack frames.</div>
              ) : (
                <div className="space-y-2">
                  {frames.map((fr, idx) => (
                    <button
                      key={`${fr.name}-${idx}`}
                      type="button"
                      onClick={() => setSelectedFrameIdx(idx)}
                      className={`w-full text-left p-3 rounded-xl border text-xs transition ${
                        idx === inspectedFrameIdx
                          ? 'bg-[#F5F0FF] border-[#7555D9]'
                          : 'bg-[#FAF8FF] border-[#EDE6FF] hover:border-[#8B65F8]'
                      }`}
                    >
                      <div className="flex items-center justify-between font-mono font-bold text-[#6540D7]">
                        <span>
                          {fr.name} {idx === frames.length - 1 ? '(Active)' : '(Caller)'}
                        </span>
                        <span className="text-[10.5px] text-[#5B5E7B]">Line {fr.line}</span>
                      </div>
                      <div className="mt-1.5 flex flex-wrap gap-1.5 font-mono">
                        {Object.keys(fr.locals).length === 0 ? (
                          <span className="text-[11px] text-[#8D89A9]">(no frame locals)</span>
                        ) : (
                          Object.entries(fr.locals).map(([vk, vv]) => (
                            <span
                              key={vk}
                              className="px-2 py-0.5 rounded bg-white border border-[#EDE6FF] text-[11px] text-[#171936]"
                            >
                              <strong className="text-[#6540D7]">{vk}</strong>: {vv.value}
                            </span>
                          ))
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <div className="text-xs font-extrabold text-[#171936]">
                Heap Objects &amp; Shared References ({heapEntries.length})
              </div>
              {heapEntries.length === 0 ? (
                <div className="p-3 rounded-xl bg-[#FAF8FF] border border-[#EDE6FF] text-xs text-[#5B5E7B]">
                  No mutable heap containers (`list`, `dict`, `set`, `tuple`) allocated yet. Primitive types (`int`, `str`, `bool`) rebind directly when reassigned.
                </div>
              ) : (
                <div className="space-y-2">
                  {heapEntries.map((obj) => {
                    const refs = pointersByRefId.get(obj.id) || [];
                    return (
                      <div key={obj.id} className="p-3 rounded-xl bg-[#FAF8FF] border border-[#EDE6FF] space-y-1.5 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2 font-mono">
                          <div className="flex flex-wrap gap-1.5">
                            {refs.map((r) => (
                              <span key={r} className="px-2 py-0.5 rounded-full bg-[#EDE5FF] text-[#6540D7] font-bold text-[11px]">
                                {r}
                              </span>
                            ))}
                            {refs.length > 1 && (
                              <span className="px-2 py-0.5 rounded-full bg-[#FFF3DC] text-amber-700 font-bold text-[10px]">
                                Shared Reference!
                              </span>
                            )}
                          </div>
                          <span className="text-[10.5px] text-[#5B5E7B]">
                            {obj.type} @{obj.id.slice(-6)}
                          </span>
                        </div>
                        <div className="font-mono text-emerald-700 font-semibold">{obj.repr}</div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {learnPanelTab === 'concept' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 text-xs">
            <div className="lg:col-span-7 space-y-3">
              <div>
                <h3 className="text-sm font-extrabold text-[#171936]">{activeConcept.title}</h3>
                <p className="text-[#4A4969] mt-0.5">{activeConcept.summary}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {activeConcept.points.map((pt, i) => (
                  <div key={i} className="p-3 rounded-xl bg-[#FAF8FF] border border-[#EDE6FF] space-y-1">
                    <div className="font-bold text-[#6540D7]">{pt.label}</div>
                    <p className="text-[#4A4969] leading-snug">{pt.detail}</p>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {activeConcept.diagram.map((stepTxt, i) => (
                  <React.Fragment key={i}>
                    <span className="px-3 py-1.5 rounded-xl bg-[#EDE5FF] text-[#171936] font-bold">{stepTxt}</span>
                    {i < activeConcept.diagram.length - 1 && <span className="font-black text-[#6540D7]">→</span>}
                  </React.Fragment>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl bg-[#19163B] text-white p-4 space-y-2.5 font-mono">
              <div className="flex items-center justify-between font-sans">
                <span className="text-[11px] font-bold uppercase text-[#B6AFD8]">Concept Mini-Example</span>
                <button
                  type="button"
                  onClick={() => {
                    setCode(activeConcept.sampleCode);
                    setCodeEditMode(false);
                    void runTrace(activeConcept.sampleCode, '', true);
                  }}
                  className="px-2.5 py-1 rounded-full bg-[#7D5CF0] hover:bg-[#6540D7] text-white text-[11px] font-bold"
                >
                  Run in Visualizer
                </button>
              </div>
              <pre className="text-xs text-white whitespace-pre-wrap">{activeConcept.sampleCode}</pre>
              <div className="border-t border-white/10 pt-2">
                <div className="text-[10px] font-sans uppercase text-[#B6AFD8] mb-0.5">Expected Output</div>
                <pre className="text-emerald-300 text-xs whitespace-pre-wrap">{activeConcept.expectedOutput}</pre>
              </div>
            </div>
          </div>
        )}

        {learnPanelTab === 'architecture' && (
          <div className="space-y-3 text-xs">
            <p className="text-[#4A4969]">
              Unlike traditional ahead-of-time native compilers (such as C), Python compiles your source code into{' '}
              <strong>platform-independent bytecode</strong> first and executes it inside the{' '}
              <strong>Python Virtual Machine (PVM)</strong>:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
              {ARCHITECTURE_STAGES.map((st, idx) => (
                <div key={idx} className={`p-3 rounded-2xl border space-y-1 ${st.tone}`}>
                  <div className="font-extrabold">{st.stage}</div>
                  <p className="text-[11px] leading-snug opacity-90">{st.role}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
