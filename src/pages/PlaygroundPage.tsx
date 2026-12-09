import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  Clock,
  CornerDownLeft,
  Eraser,
  FolderOpen,
  Play,
  RotateCcw,
  Save,
  Square,
  Terminal,
  Trash2,
} from 'lucide-react';
import { apiRequest, ApiError, buildApiUrl } from '@/lib/api';
import { PythonEditor } from '@/components/PythonEditor';

const EXAMPLE_PROGRAMS = [
  {
    name: 'Interactive Two-Number Sum (Live input)',
    code: `# Interactive input() pauses live for your typing!\na = int(input("Enter a: "))\nb = int(input("Enter b: "))\nprint("Sum =", a + b)`,
  },
  {
    name: 'Hello CodeBloom',
    code: `# Welcome to CodeBloom Python Interpreter!\nname = "Coder"\nprint(f"Hello, {name}! Ready to learn Python.")\nfor i in range(1, 4):\n    print("Step", i)`,
  },
  {
    name: 'Interactive Profile Greeter',
    code: `name = input("Your name: ")\nage = int(input("Your age: "))\nscore = float(input("Your Python quiz score: "))\nprint(f"Hi {name}, age {age}, score {score:.1f}!")`,
  },
  {
    name: 'Loops, Lists & OOP Example',
    code: `class Learner:\n    def __init__(self, name, xp=0):\n        self.name = name\n        self.xp = xp\n    def earn(self, pts):\n        self.xp += pts\n        return f"{self.name}: {self.xp} XP"\n\nl = Learner("Vedanti", 100)\nprint(l.earn(50))\nprint([n * n for n in range(1, 6)])`,
  },
];

interface SavedProgram {
  id: string;
  title: string;
  code: string;
  updated_at: string;
}

interface ExecHistoryItem {
  id: string;
  code: string;
  stdout: string;
  stderr: string;
  exit_code: number;
  execution_time_ms: number;
  created_at: string;
}

type ConsoleState = 'idle' | 'running' | 'waiting_input' | 'completed' | 'stopped' | 'error';

export const PlaygroundPage: React.FC = () => {
  const [code, setCode] = useState(EXAMPLE_PROGRAMS[0].code);
  const [programTitle, setProgramTitle] = useState('');
  const [activeId, setActiveId] = useState<string | undefined>(undefined);

  const [consoleState, setConsoleState] = useState<ConsoleState>('idle');
  const [stdoutText, setStdoutText] = useState('');
  const [stderrText, setStderrText] = useState('');
  const [exitInfo, setExitInfo] = useState<{ exitCode: number; executionTimeMs: number } | null>(null);
  const [execError, setExecError] = useState('');

  const [sessionId, setSessionId] = useState<string | null>(null);
  const [liveInput, setLiveInput] = useState('');
  const [upfrontStdin, setUpfrontStdin] = useState('');
  const [showStdinBox, setShowStdinBox] = useState(false);
  const eventSourceRef = useRef<EventSource | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const codeUsesInput = /\binput\s*\(/.test(code);

  const [savedList, setSavedList] = useState<SavedProgram[]>([]);
  const [historyList, setHistoryList] = useState<ExecHistoryItem[]>([]);
  const [sideTab, setSideTab] = useState<'saved' | 'history'>('saved');
  const [saveMessage, setSaveMessage] = useState('');

  const loadSidebar = async () => {
    const [sRes, hRes] = await Promise.all([
      apiRequest<{ items: SavedProgram[] }>('/playground/saved'),
      apiRequest<{ history: ExecHistoryItem[] }>('/playground/history'),
    ]);
    setSavedList(sRes.items);
    setHistoryList(hRes.history);
  };

  useEffect(() => {
    void loadSidebar();
    return () => {
      eventSourceRef.current?.close();
    };
  }, []);

  useEffect(() => {
    if (consoleState === 'waiting_input') {
      inputRef.current?.focus();
    }
  }, [consoleState]);

  const handleClearConsole = () => {
    setStdoutText('');
    setStderrText('');
    setExitInfo(null);
    setExecError('');
    if (consoleState === 'completed' || consoleState === 'stopped' || consoleState === 'error') {
      setConsoleState('idle');
    }
  };

  const handleStop = async () => {
    if (sessionId) {
      await apiRequest(`/playground/session/${sessionId}/stop`, { method: 'POST' }).catch(() => {});
    }
    eventSourceRef.current?.close();
    setSessionId(null);
    setConsoleState('stopped');
  };

  const handleRun = async () => {
    eventSourceRef.current?.close();
    setStdoutText('');
    setStderrText('');
    setExitInfo(null);
    setExecError('');
    setLiveInput('');
    setConsoleState('running');

    try {
      const { sessionId: newId, streamToken } = await apiRequest<{ sessionId: string; streamToken: string }>(
        '/playground/session/start',
        {
          method: 'POST',
          body: JSON.stringify({ code, stdin: upfrontStdin, source: 'playground' }),
        }
      );
      setSessionId(newId);

      const es = new EventSource(
        buildApiUrl(`/playground/session/${newId}/stream?st=${encodeURIComponent(streamToken)}`)
      );
      eventSourceRef.current = es;

      es.onmessage = (event) => {
        const msg = JSON.parse(event.data) as {
          type: 'stdout' | 'stderr' | 'input_request' | 'exit' | 'stopped';
          text?: string;
          exitCode?: number;
          executionTimeMs?: number;
        };
        if (msg.type === 'stdout' && msg.text) {
          setStdoutText((prev) => prev + msg.text);
        } else if (msg.type === 'stderr' && msg.text) {
          setStderrText((prev) => prev + msg.text);
        } else if (msg.type === 'input_request') {
          setConsoleState('waiting_input');
        } else if (msg.type === 'stopped') {
          setStderrText((prev) => prev + (msg.text || '\n[Execution stopped]'));
          setConsoleState('stopped');
        } else if (msg.type === 'exit') {
          const exitCode = msg.exitCode ?? 0;
          setExitInfo({ exitCode, executionTimeMs: msg.executionTimeMs ?? 0 });
          setConsoleState((prev) => (prev === 'stopped' ? 'stopped' : exitCode === 0 ? 'completed' : 'error'));
          setSessionId(null);
          es.close();
          void loadSidebar();
        }
      };

      es.onerror = () => {
        es.close();
        setSessionId(null);
        setConsoleState((prev) => (prev === 'running' || prev === 'waiting_input' ? 'error' : prev));
      };
    } catch (err) {
      setExecError(err instanceof ApiError ? err.message : 'Execution failed.');
      setConsoleState('error');
    }
  };

  const handleSendInput = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionId || consoleState !== 'waiting_input') return;
    const val = liveInput;
    setLiveInput('');
    setConsoleState('running');
    await apiRequest(`/playground/session/${sessionId}/input`, {
      method: 'POST',
      body: JSON.stringify({ value: val }),
    });
  };

  const handleSave = async () => {
    const title = programTitle.trim() || `Python Snippet ${new Date().toLocaleTimeString()}`;
    const res = await apiRequest<{ item: SavedProgram }>('/playground/saved', {
      method: 'POST',
      body: JSON.stringify({ id: activeId, title, code }),
    });
    setActiveId(res.item.id);
    setProgramTitle(res.item.title);
    setSaveMessage('Program saved to database!');
    setTimeout(() => setSaveMessage(''), 2500);
    void loadSidebar();
  };

  const handleDeleteSaved = async (id: string) => {
    await apiRequest(`/playground/saved/${id}`, { method: 'DELETE' });
    if (activeId === id) setActiveId(undefined);
    void loadSidebar();
  };

  const isActive = consoleState === 'running' || consoleState === 'waiting_input';

  const statusBadge = {
    idle: { label: 'Ready', cls: 'bg-[#FAF8FF] border border-[#EDE6FF] text-[#5B5E7B]' },
    running: { label: 'Running...', cls: 'bg-[#E8F1FF] border border-blue-200 text-blue-700' },
    waiting_input: { label: 'Waiting for input()...', cls: 'bg-[#FFF3DC] border border-amber-300 text-amber-800 animate-pulse' },
    completed: { label: 'Completed (Exit 0)', cls: 'bg-[#E2F6EA] border border-emerald-300 text-emerald-800' },
    stopped: { label: 'Stopped', cls: 'bg-[#F3F1FA] text-[#5B5E7B]' },
    error: { label: `Error (Exit ${exitInfo?.exitCode ?? 1})`, cls: 'bg-rose-50 border border-rose-200 text-rose-700' },
  }[consoleState];

  return (
    <div className="space-y-5">
      {/* Header & Controls */}
      <div className="bloom-hero-gradient rounded-3xl border border-[#E5DBFF] shadow-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#EDE5FF] border border-[#DFD2FF] text-[#6540D7] flex items-center justify-center shadow-sm">
            <Terminal className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-[#171936]">
              Interactive Python Interpreter
            </h1>
            <p className="text-xs text-[#524E78] mt-0.5 font-medium">
              Real Python 3 runtime with live interactive <code className="font-mono text-[#6540D7] font-bold">input()</code> pause &amp; resume inside an isolated sandbox.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            onChange={(e) => {
              const ex = EXAMPLE_PROGRAMS.find((x) => x.name === e.target.value);
              if (ex) {
                setCode(ex.code);
                setActiveId(undefined);
                handleClearConsole();
              }
            }}
            defaultValue=""
            className="px-3 py-2 rounded-full bg-white border border-[#DFD2FF] text-xs font-bold text-[#171936]"
          >
            <option value="" disabled>
              Load Example Program...
            </option>
            {EXAMPLE_PROGRAMS.map((ex) => (
              <option key={ex.name} value={ex.name}>
                {ex.name}
              </option>
            ))}
          </select>

          <button
            onClick={() => {
              setCode(EXAMPLE_PROGRAMS[0].code);
              setActiveId(undefined);
              setProgramTitle('');
              handleClearConsole();
            }}
            className="px-3.5 py-2 rounded-full bg-white border border-[#DFD2FF] text-xs font-bold text-[#5B5E7B] hover:border-[#8B65F8] hover:text-[#171936] inline-flex items-center gap-1 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Code
          </button>

          <button
            onClick={handleClearConsole}
            className="px-3.5 py-2 rounded-full bg-white border border-[#DFD2FF] text-xs font-bold text-[#5B5E7B] hover:border-[#8B65F8] hover:text-[#171936] inline-flex items-center gap-1 transition"
          >
            <Eraser className="w-3.5 h-3.5" /> Clear Console
          </button>

          {isActive && (
            <button
              onClick={() => void handleStop()}
              className="px-4 py-2 rounded-full bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Square className="w-3.5 h-3.5 fill-white" /> Stop Execution
            </button>
          )}

          <button
            onClick={() => void handleRun()}
            disabled={isActive}
            className="bloom-btn-primary px-5 py-2 text-xs inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5 fill-white" />
            <span>{isActive ? 'Running...' : 'Run Code'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Editor + Live Interactive Console */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bloom-card p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={programTitle}
                onChange={(e) => setProgramTitle(e.target.value)}
                placeholder="Program title (optional)..."
                className="flex-1 min-w-[180px] px-3.5 py-2 rounded-xl text-xs"
              />
              <button
                onClick={handleSave}
                className="bloom-btn-primary px-4 py-2 text-xs inline-flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" /> {activeId ? 'Update Saved' : 'Save Code'}
              </button>
              {saveMessage && <span className="text-xs font-semibold text-emerald-600">{saveMessage}</span>}
            </div>

            <PythonEditor value={code} onChange={setCode} height="330px" />

            {(codeUsesInput || showStdinBox) && (
              <div className="p-3 rounded-xl bg-[#FAF8FF] border border-[#E2D6FF] space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-bold text-[#5E3AC4]">
                  <span>Program Input (optional upfront stdin — one value per line, or leave blank to enter live when prompted)</span>
                  {!codeUsesInput && (
                    <button type="button" onClick={() => setShowStdinBox(false)} className="text-[#5B5E7B] hover:underline">
                      Hide
                    </button>
                  )}
                </div>
                <textarea
                  value={upfrontStdin}
                  onChange={(e) => setUpfrontStdin(e.target.value)}
                  rows={2}
                  placeholder={'Example:\nVedanti\n21'}
                  className="w-full rounded-lg border border-[#DFD2FF] bg-white px-3 py-2 font-mono text-xs text-[#171936]"
                />
              </div>
            )}
            {!codeUsesInput && !showStdinBox && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowStdinBox(true)}
                  className="text-[11px] font-semibold text-[#5E3AC4] hover:underline"
                >
                  + Provide Custom Stdin Input
                </button>
              </div>
            )}
          </div>

          {/* Interactive Terminal Console */}
          <div className="rounded-2xl bg-[#19163B] text-white p-5 shadow-card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#B6AFD8]">
                Interactive Python Console
              </span>
              <div className="flex items-center gap-2 text-[11px]">
                <span className={`px-2.5 py-0.5 rounded-full font-bold ${statusBadge.cls}`}>
                  {statusBadge.label}
                </span>
                {exitInfo && <span className="text-[#B6AFD8]">{exitInfo.executionTimeMs} ms</span>}
              </div>
            </div>

            {execError && (
              <div className="p-3 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-200 text-xs flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
                <span>{execError}</span>
              </div>
            )}

            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#B6AFD8] mb-1.5">
                Standard Output (stdout)
              </div>
              <pre className="font-mono text-xs text-emerald-300 whitespace-pre-wrap min-h-[56px] bg-[#110F29] p-3 rounded-xl border border-emerald-500/25">
                {stdoutText || (consoleState === 'idle' ? 'Click "Run Code" to execute Python interactively...' : '(Waiting for output...)')}
              </pre>
            </div>

            <form
              onSubmit={handleSendInput}
              className={`p-3 rounded-xl border transition ${
                consoleState === 'waiting_input'
                  ? 'bg-[#7555D9]/25 border-[#8B65F8]'
                  : 'bg-[#110F29]/80 border-white/10 opacity-85'
              }`}
            >
              <label className="block text-[10px] font-bold uppercase tracking-wider text-amber-300 mb-1.5">
                Interactive Input (stdin){' '}
                {consoleState === 'waiting_input'
                  ? '— Program paused at input(), type your value and press Enter'
                  : '— Activates automatically whenever input() runs'}
              </label>
              <div className="flex gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  disabled={consoleState !== 'waiting_input'}
                  value={liveInput}
                  onChange={(e) => setLiveInput(e.target.value)}
                  placeholder={consoleState === 'waiting_input' ? 'Type input value and press Enter...' : 'Idle'}
                  className="flex-1 px-3 py-2 rounded-lg font-mono text-xs !bg-white !text-[#171936]"
                />
                <button
                  type="submit"
                  disabled={consoleState !== 'waiting_input'}
                  className="bloom-btn-primary px-4 py-2 text-xs inline-flex items-center gap-1 disabled:opacity-40"
                >
                  <CornerDownLeft className="w-3.5 h-3.5" /> Send
                </button>
              </div>
            </form>

            {stderrText && (
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-rose-300 mb-1.5">
                  Standard Error &amp; Traceback (stderr)
                </div>
                <pre className="font-mono text-xs text-rose-300 whitespace-pre-wrap bg-rose-500/15 p-3 rounded-xl border border-rose-500/35">
                  {stderrText}
                </pre>
              </div>
            )}
          </div>
        </div>

        {/* Saved Programs & Execution History */}
        <div className="lg:col-span-4 bloom-card p-5 flex flex-col max-h-[680px]">
          <div className="flex bg-[#FAF8FF] border border-[#EDE6FF] p-1 rounded-xl mb-4">
            <button
              onClick={() => setSideTab('saved')}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition ${
                sideTab === 'saved' ? 'bg-gradient-to-r from-[#8B65F8] to-[#6540D7] text-white shadow-sm' : 'text-[#5B5E7B] hover:text-[#171936]'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" /> Saved ({savedList.length})
            </button>
            <button
              onClick={() => setSideTab('history')}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition ${
                sideTab === 'history' ? 'bg-gradient-to-r from-[#8B65F8] to-[#6540D7] text-white shadow-sm' : 'text-[#5B5E7B] hover:text-[#171936]'
              }`}
            >
              <Clock className="w-3.5 h-3.5" /> History ({historyList.length})
            </button>
          </div>

          <div className="flex-1 overflow-y-auto space-y-2.5">
            {sideTab === 'saved' ? (
              savedList.length === 0 ? (
                <div className="text-xs text-[#5B5E7B] text-center py-8">
                  No saved programs yet. Save your first Python snippet!
                </div>
              ) : (
                savedList.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-xl border border-[#EDE6FF] hover:border-[#8B65F8] transition bg-[#FAF8FF]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <button
                        onClick={() => {
                          setCode(item.code);
                          setProgramTitle(item.title);
                          setActiveId(item.id);
                        }}
                        className="text-xs font-bold text-[#171936] hover:text-[#6540D7] text-left truncate flex items-center gap-1.5"
                      >
                        <FolderOpen className="w-3.5 h-3.5 text-[#6540D7] shrink-0" />
                        <span className="truncate">{item.title}</span>
                      </button>
                      <button
                        onClick={() => handleDeleteSaved(item.id)}
                        className="text-[#8D89A9] hover:text-rose-600 p-1"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="text-[10.5px] text-[#8D89A9] mt-1">
                      Updated {new Date(item.updated_at).toLocaleString()}
                    </div>
                  </div>
                ))
              )
            ) : historyList.length === 0 ? (
              <div className="text-xs text-[#5B5E7B] text-center py-8">No execution history yet.</div>
            ) : (
              historyList.map((h) => (
                <button
                  key={h.id}
                  onClick={() => setCode(h.code)}
                  className="w-full text-left p-3 rounded-xl border border-[#EDE6FF] hover:border-[#8B65F8] bg-[#FAF8FF] transition"
                >
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span className={h.exit_code === 0 ? 'text-emerald-600' : 'text-rose-600'}>
                      {h.exit_code === 0 ? 'Success' : 'Error'} • {h.execution_time_ms}ms
                    </span>
                    <span className="text-[#8D89A9]">{new Date(h.created_at).toLocaleTimeString()}</span>
                  </div>
                  <pre className="text-[11px] font-mono text-[#4A4969] mt-1 line-clamp-2">{h.code}</pre>
                </button>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
