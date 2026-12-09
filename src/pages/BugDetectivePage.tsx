import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  Bug,
  CheckCircle2,
  Flame,
  HelpCircle,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Terminal,
  Trophy,
} from 'lucide-react';
import { apiRequest, ApiError } from '@/lib/api';
import { PythonEditor } from '@/components/PythonEditor';
import { CodeBloomMascot } from '@/components/Mascot';

interface BugTask {
  id: string;
  slug: string;
  title: string;
  mystery_story?: string;
  description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  buggy_code: string;
  hint: string;
  hints?: string[];
  xp_reward: number;
  test_cases: Array<{ input: string; expected: string }>;
  solved: boolean;
  attemptsCount?: number;
  error_type?: 'syntax' | 'logical' | 'runtime';
  bug_category?: string;
  error_line?: number;
  explanation?: string;
  fixed_code?: string;
}

interface DetectiveStats {
  solvedCount: number;
  totalCount: number;
  streak: number;
  bestStreak: number;
}

const BUG_CATEGORY_CHOICES: Array<{
  category: string;
  errorType: 'syntax' | 'runtime' | 'logical';
  tagline: string;
}> = [
  { category: 'SyntaxError', errorType: 'syntax', tagline: 'Missing colon, bracket, or grammar' },
  { category: 'IndentationError', errorType: 'syntax', tagline: 'Block spacing mismatch' },
  { category: 'TypeError', errorType: 'runtime', tagline: 'Incompatible value types' },
  { category: 'NameError', errorType: 'runtime', tagline: 'Undefined / misspelled name' },
  { category: 'IndexError', errorType: 'runtime', tagline: 'List index out of bounds' },
  { category: 'ZeroDivisionError', errorType: 'runtime', tagline: 'Dividing by zero' },
  { category: 'KeyError', errorType: 'runtime', tagline: 'Missing dictionary key' },
  { category: 'AttributeError', errorType: 'runtime', tagline: 'Invalid method on object' },
  { category: 'LogicalError', errorType: 'logical', tagline: 'Runs without crash, wrong output' },
];

const DIFFICULTY_LABELS: Record<'beginner' | 'intermediate' | 'advanced', string> = {
  beginner: 'Easy',
  intermediate: 'Medium',
  advanced: 'Hard',
};

export const BugDetectivePage: React.FC = () => {
  const [tasks, setTasks] = useState<BugTask[]>([]);
  const [stats, setStats] = useState<DetectiveStats>({ solvedCount: 0, totalCount: 0, streak: 0, bestStreak: 0 });
  const [selected, setSelected] = useState<BugTask | null>(null);
  const [code, setCode] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('SyntaxError');
  const [selectedErrorType, setSelectedErrorType] = useState<'syntax' | 'runtime' | 'logical'>('syntax');
  const [hintLevel, setHintLevel] = useState(0);
  const [showGuide, setShowGuide] = useState(false);

  const [inspectedLine, setInspectedLine] = useState<number | null>(null);
  const [lineClue, setLineClue] = useState<{ isSuspectLine: boolean; feedback: string } | null>(null);

  const [runningTest, setRunningTest] = useState(false);
  const [runConsole, setRunConsole] = useState<{ stdout: string; stderr: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    passed: boolean;
    score: number;
    errorTypeMatches: boolean;
    bugCategoryMatches?: boolean;
    expectedErrorType?: string;
    expectedBugCategory?: string;
    testResults: Array<{ input: string; expected: string; actual: string; passed: boolean; error?: string }>;
    stderr: string;
    explanation?: string;
    fixedCode?: string;
    xpAwarded: number;
    newlyUnlockedAchievements?: Array<{ slug: string; title: string }>;
  } | null>(null);
  const [errMsg, setErrMsg] = useState('');
  const [diffFilter, setDiffFilter] = useState('all');

  const loadTasks = async (keepSelection = true) => {
    const res = await apiRequest<{ tasks: BugTask[]; stats?: DetectiveStats }>('/bugs');
    setTasks(res.tasks);
    if (res.stats) setStats(res.stats);
    if ((!selected || !keepSelection) && res.tasks.length > 0) {
      selectTask(res.tasks[0]);
    } else if (selected) {
      const updated = res.tasks.find((t) => t.id === selected.id);
      if (updated) setSelected(updated);
    }
  };

  useEffect(() => {
    void loadTasks(false);
  }, []);

  const selectTask = (task: BugTask) => {
    setSelected(task);
    setCode(task.solved && task.fixed_code ? task.fixed_code : task.buggy_code);
    if (task.solved && task.bug_category && task.error_type) {
      setSelectedCategory(task.bug_category);
      setSelectedErrorType(task.error_type);
    } else {
      setSelectedCategory('SyntaxError');
      setSelectedErrorType('syntax');
    }
    setHintLevel(0);
    setInspectedLine(null);
    setLineClue(null);
    setRunConsole(null);
    setResult(null);
    setErrMsg('');
  };

  const handleInspectLine = async (lineNumber: number) => {
    if (!selected) return;
    setInspectedLine(lineNumber);
    try {
      const clue = await apiRequest<{ isSuspectLine: boolean; lineNumber: number; feedback: string }>(
        `/bugs/${selected.id}/inspect-line`,
        {
          method: 'POST',
          body: JSON.stringify({ lineNumber }),
        }
      );
      setLineClue(clue);
    } catch {
      // Ignore transient line check error
    }
  };

  const handleTestRun = async () => {
    if (!selected || !code.trim()) return;
    setRunningTest(true);
    setErrMsg('');
    try {
      const sampleInput = selected.test_cases?.[0]?.input;
      const snippet = sampleInput
        ? `${code}\n\nprint("Sample output:", repr(solve(${sampleInput})))`
        : code;
      const res = await apiRequest<{ stdout: string; stderr: string }>('/playground/run', {
        method: 'POST',
        body: JSON.stringify({ code: snippet, source: 'bug_detective_test' }),
      });
      setRunConsole(res);
    } catch (err) {
      setErrMsg(err instanceof ApiError ? err.message : 'Test run failed.');
    } finally {
      setRunningTest(false);
    }
  };

  const handleSubmit = async () => {
    if (!selected) return;
    setSubmitting(true);
    setErrMsg('');
    try {
      const res = await apiRequest<NonNullable<typeof result> & { stats?: DetectiveStats }>(`/bugs/${selected.id}/submit`, {
        method: 'POST',
        body: JSON.stringify({
          code,
          identifiedErrorType: selectedErrorType,
          identifiedBugCategory: selectedCategory,
        }),
      });
      setResult(res);
      if (res.stats) setStats(res.stats);
      void loadTasks(true);
    } catch (err) {
      setErrMsg(err instanceof ApiError ? err.message : 'Evaluation failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const visibleTasks = diffFilter === 'all' ? tasks : tasks.filter((t) => t.difficulty === diffFilter);
  const availableHints = selected ? (selected.hints && selected.hints.length > 0 ? selected.hints : [selected.hint]) : [];
  const buggyLines = selected ? selected.buggy_code.split('\n') : [];

  return (
    <div className="space-y-5 min-w-0">
      {/* Header & Detective Progress Stats */}
      <div className="bloom-hero-gradient rounded-3xl border border-[#E5DBFF] shadow-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#FFEAEA] border border-rose-200 text-rose-500 flex items-center justify-center shrink-0 shadow-sm">
              <Bug className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-[#171936]">Bug Detective Mystery Lab</h1>
              <p className="text-xs text-[#524E78] font-medium">
                Inspect broken Python scripts line by line, diagnose the exact bug type, and prove your fix with real tests.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowGuide((g) => !g)}
              className="px-3.5 py-1.5 rounded-full bg-white border border-[#DFD2FF] text-xs font-bold text-[#6540D7] hover:bg-[#F5F0FF] inline-flex items-center gap-1 transition shadow-sm"
            >
              <BookOpen className="w-3.5 h-3.5" /> {showGuide ? 'Hide Field Guide' : 'Detective Field Guide'}
            </button>
            {[
              { id: 'all', label: 'All Cases' },
              { id: 'beginner', label: 'Easy' },
              { id: 'intermediate', label: 'Medium' },
              { id: 'advanced', label: 'Hard' },
            ].map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDiffFilter(d.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                  diffFilter === d.id
                    ? 'bg-gradient-to-r from-[#8B65F8] to-[#6540D7] text-white shadow-sm'
                    : 'bg-white border border-[#E5DBFF] text-[#5B5E7B] hover:border-[#8B65F8] hover:text-[#171936]'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        {/* Live Detective Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="px-4 py-2.5 rounded-2xl bg-white/90 border border-[#DFD2FF] flex items-center justify-between shadow-sm">
            <span className="text-xs font-bold text-[#6540D7] inline-flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-[#7555D9]" /> Mysteries Solved
            </span>
            <span className="text-sm font-black text-[#171936]">
              {stats.solvedCount} / {stats.totalCount || tasks.length}
            </span>
          </div>
          <div className="px-4 py-2.5 rounded-2xl bg-[#FFF8EC] border border-[#F6DFB8] flex items-center justify-between shadow-sm">
            <span className="text-xs font-bold text-amber-700 inline-flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-amber-500" /> Detective Streak
            </span>
            <span className="text-sm font-black text-amber-800">{stats.streak} cases</span>
          </div>
          <div className="px-4 py-2.5 rounded-2xl bg-[#EEFBF3] border border-[#CBEFD8] flex items-center justify-between shadow-sm">
            <span className="text-xs font-bold text-emerald-700 inline-flex items-center gap-1.5">
              <Award className="w-4 h-4 text-emerald-600" /> Best Streak
            </span>
            <span className="text-sm font-black text-emerald-800">{stats.bestStreak} cases</span>
          </div>
        </div>
      </div>

      {/* Collapsible Field Guide */}
      {showGuide && (
        <div className="bloom-card p-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-2 flex-1">
              <h2 className="text-sm font-extrabold text-[#171936]">
                How Bug Detective Works — 3 Investigation Steps
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-[#F5F0FF] border border-[#E2D6FF]">
                  <div className="font-bold text-[#6540D7]">1. Syntax &amp; Indentation</div>
                  <p className="text-[#4A4969] mt-1">
                    Grammar errors (missing `:`, unclosed `(`, bad spacing) prevent Python from parsing the script.
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200">
                  <div className="font-bold text-rose-700">2. Runtime Exceptions</div>
                  <p className="text-[#4A4969] mt-1">
                    Crashes during execution: <code className="text-[#6540D7] font-semibold">TypeError</code>, <code className="text-[#6540D7] font-semibold">NameError</code>, <code className="text-[#6540D7] font-semibold">IndexError</code>, <code className="text-[#6540D7] font-semibold">KeyError</code>, <code className="text-[#6540D7] font-semibold">ZeroDivisionError</code>.
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#FFF8EC] border border-[#F6DFB8]">
                  <div className="font-bold text-amber-700">3. Logical Bugs</div>
                  <p className="text-[#594A2D] mt-1">
                    No crash, yet wrong answer (off-by-one loops, premature <code className="text-[#6540D7] font-semibold">return</code>, shared mutable defaults).
                  </p>
                </div>
              </div>
            </div>
            <CodeBloomMascot expression="thinking" size="sm" message="Click a line to inspect clues!" />
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Case Files Sidebar */}
        <div className="lg:col-span-4 space-y-2.5 max-h-[700px] overflow-y-auto pr-1">
          {visibleTasks.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => selectTask(t)}
              className={`w-full text-left p-4 rounded-2xl border transition ${
                selected?.id === t.id
                  ? 'bg-[#F5F0FF] border-[#7555D9] shadow-card'
                  : 'bg-white border-[#EDE6FF] hover:border-[#C5B3FF]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-[#EDE5FF] text-[#6540D7]">
                  {DIFFICULTY_LABELS[t.difficulty]}
                </span>
                {t.solved ? (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
                    <CheckCircle2 className="w-4 h-4" /> Case Solved
                  </span>
                ) : (
                  <span className="text-xs font-bold text-[#6540D7]">+{t.xp_reward} XP</span>
                )}
              </div>
              <div className="font-extrabold text-sm text-[#171936] mt-2">{t.title}</div>
              <div className="text-xs text-[#5B5E7B] mt-0.5 line-clamp-2">{t.mystery_story || t.description}</div>
              {t.attemptsCount ? (
                <div className="text-[10.5px] text-[#6540D7] font-semibold mt-1">Attempts: {t.attemptsCount}</div>
              ) : null}
            </button>
          ))}
        </div>

        {/* Investigation Board */}
        {selected && (
          <div className="lg:col-span-8 bloom-card p-5 sm:p-6 space-y-5 min-w-0">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1.5 flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EDE5FF] text-[#6540D7] text-[10.5px] font-bold uppercase">
                    {DIFFICULTY_LABELS[selected.difficulty]} Mystery
                  </span>
                  {selected.solved && selected.bug_category && (
                    <span className="px-2.5 py-0.5 rounded-full bg-[#E2F6EA] text-emerald-700 text-[10.5px] font-bold">
                      Verified: {selected.bug_category}
                    </span>
                  )}
                </div>
                <h2 className="text-lg font-black text-[#171936]">{selected.title}</h2>
                {selected.mystery_story && (
                  <p className="text-xs italic text-[#6540D7] font-medium">{selected.mystery_story}</p>
                )}
                <p className="text-sm text-[#4A4969]">{selected.description}</p>
              </div>

              <div className="flex flex-wrap gap-2 shrink-0">
                <button
                  type="button"
                  disabled={hintLevel >= availableHints.length}
                  onClick={() => setHintLevel((h) => Math.min(availableHints.length, h + 1))}
                  className="px-3 py-1.5 rounded-xl bg-[#F5F0FF] border border-[#E2D6FF] text-xs font-bold text-[#6540D7] hover:bg-[#EAE0FF] inline-flex items-center gap-1 disabled:opacity-50 transition"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  {hintLevel === 0
                    ? 'Reveal Clue 1'
                    : hintLevel < availableHints.length
                      ? `Next Clue (${hintLevel}/${availableHints.length})`
                      : 'All Clues Shown'}
                </button>
                <button
                  type="button"
                  onClick={() => setCode(selected.buggy_code)}
                  className="px-3 py-1.5 rounded-xl bg-[#FAF8FF] border border-[#EDE6FF] text-xs font-bold text-[#5B5E7B] hover:text-[#171936] inline-flex items-center gap-1 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset Code
                </button>
              </div>
            </div>

            {hintLevel > 0 && (
              <div className="p-3.5 rounded-2xl bg-[#FFF9E6] border border-[#F7DF9C] space-y-1.5 text-xs text-[#594A2D]">
                {availableHints.slice(0, hintLevel).map((clue, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <Sparkles className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-500" />
                    <span>
                      <strong className="text-[#171936]">Clue {idx + 1}:</strong> {clue}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Step 1: Forensic Line Inspector */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-[#171936] inline-flex items-center gap-1.5">
                  <Search className="w-3.5 h-3.5 text-[#6540D7]" />
                  Step 1: Click a Line to Inspect the Buggy Evidence
                </span>
                {lineClue && (
                  <span
                    className={`text-xs font-bold px-3 py-1 rounded-full border ${
                      lineClue.isSuspectLine
                        ? 'bg-[#EEFBF3] border-[#CBEFD8] text-emerald-700'
                        : 'bg-[#FFF8EC] border-[#F6DFB8] text-amber-800'
                    }`}
                  >
                    {lineClue.feedback}
                  </span>
                )}
              </div>

              <div className="rounded-xl bg-[#19163B] p-3 font-mono text-xs overflow-x-auto">
                {buggyLines.map((ln, idx) => {
                  const lineNo = idx + 1;
                  if (idx === buggyLines.length - 1 && ln === '') return null;
                  const active = inspectedLine === lineNo;
                  const confirmed = active && lineClue?.isSuspectLine;
                  return (
                    <button
                      key={lineNo}
                      type="button"
                      onClick={() => handleInspectLine(lineNo)}
                      className={`w-full text-left flex items-center gap-3 px-2.5 py-1 rounded transition ${
                        confirmed
                          ? 'bg-emerald-500/25 text-emerald-300 font-bold'
                          : active
                            ? 'bg-amber-500/25 text-amber-300'
                            : 'text-[#D3CEF2] hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <span className="w-5 text-right text-[#9A92C8] select-none">{lineNo}</span>
                      <span className="whitespace-pre">{ln || ' '}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Select Exact Bug Category */}
            <div>
              <label className="block text-xs font-extrabold text-[#171936] mb-2">
                Step 2: Diagnose Bug Category
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {BUG_CATEGORY_CHOICES.map((opt) => {
                  const active = selectedCategory === opt.category;
                  return (
                    <button
                      key={opt.category}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(opt.category);
                        setSelectedErrorType(opt.errorType);
                      }}
                      className={`text-left px-3 py-2 rounded-xl border transition ${
                        active
                          ? 'bg-[#EDE5FF] border-[#7555D9] text-[#171936] shadow-sm'
                          : 'bg-[#FAF8FF] border-[#EDE6FF] text-[#4A4969] hover:border-[#C5B3FF] hover:text-[#171936]'
                      }`}
                    >
                      <div className="text-xs font-extrabold">{opt.category}</div>
                      <div className="text-[10.5px] opacity-80">{opt.tagline}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Patch & Test Code */}
            <div>
              <label className="block text-xs font-extrabold text-[#171936] mb-1.5">
                Step 3: Fix the Python Code (Reference fix unlocks after solving)
              </label>
              <PythonEditor value={code} onChange={setCode} height="220px" />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleTestRun}
                disabled={runningTest}
                className="px-4 py-2.5 rounded-xl bg-[#F5F0FF] border border-[#E2D6FF] text-[#6540D7] hover:bg-[#EAE0FF] text-sm font-bold inline-flex items-center gap-2 disabled:opacity-50 transition"
              >
                <Terminal className="w-4 h-4" />
                <span>{runningTest ? 'Running Sample...' : 'Test Sample Call'}</span>
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                className="bloom-btn-primary px-5 py-2.5 text-sm inline-flex items-center gap-2 disabled:opacity-50"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>{submitting ? 'Verifying Fix...' : 'Verify & Submit Fix'}</span>
              </button>
            </div>

            {runConsole && (
              <div className="rounded-xl bg-[#19163B] text-white p-3.5 font-mono text-xs space-y-1">
                <div className="text-[10px] uppercase text-[#B6AFD8] font-bold">Sample Python Execution Output</div>
                {runConsole.stdout && <pre className="text-emerald-300 whitespace-pre-wrap">{runConsole.stdout}</pre>}
                {runConsole.stderr && <pre className="text-rose-300 whitespace-pre-wrap">{runConsole.stderr}</pre>}
              </div>
            )}

            {errMsg && (
              <div className="p-3.5 rounded-xl bg-[#FFF8EC] border border-[#F6DFB8] text-amber-800 text-xs flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span>{errMsg}</span>
              </div>
            )}

            {result && (
              <div className="space-y-3 pt-1">
                <div
                  className={`p-4 rounded-xl border text-sm font-bold flex items-center justify-between gap-3 ${
                    result.passed
                      ? 'bg-[#EEFBF3] border-[#CBEFD8] text-emerald-800'
                      : 'bg-rose-50 border-rose-200 text-rose-800'
                  }`}
                >
                  <div>
                    <div>
                      {result.passed
                        ? `Mystery Solved! Score: ${result.score}% ${result.xpAwarded > 0 ? `(+${result.xpAwarded} XP)` : ''}`
                        : `Not solved yet — Score: ${result.score}%`}
                    </div>
                    {!result.passed && result.testResults.every((t) => t.passed) && !result.bugCategoryMatches && (
                      <div className="text-xs font-normal mt-1">
                        Your code passed all tests, so double-check which Bug Category caused the original crash!
                      </div>
                    )}
                    {result.newlyUnlockedAchievements && result.newlyUnlockedAchievements.length > 0 && (
                      <div className="text-xs mt-1 text-emerald-700">
                        Badge unlocked: {result.newlyUnlockedAchievements.map((a) => a.title).join(', ')}!
                      </div>
                    )}
                  </div>
                  <CodeBloomMascot expression={result.passed ? 'celebrating' : 'error'} size="xs" animate={false} />
                </div>

                {result.testResults.length > 0 && (
                  <div className="space-y-1.5">
                    {result.testResults.map((tr, i) => (
                      <div
                        key={i}
                        className={`px-3.5 py-2 rounded-xl text-xs font-mono flex flex-wrap justify-between gap-2 border ${
                          tr.passed
                            ? 'bg-[#EEFBF3] border-[#CBEFD8] text-emerald-900'
                            : 'bg-rose-50 border-rose-200 text-rose-800'
                        }`}
                      >
                        <span>Input: {tr.input}</span>
                        <span>Expected: {tr.expected}</span>
                        <span>Actual: {tr.error || tr.actual}</span>
                      </div>
                    ))}
                  </div>
                )}

                {result.explanation && result.fixedCode && (
                  <div className="p-4 rounded-2xl bg-[#FAF8FF] border border-[#EDE6FF] text-xs space-y-2">
                    <div className="font-extrabold text-[#171936]">
                      Case Closed Explanation ({result.expectedBugCategory || result.expectedErrorType})
                    </div>
                    <p className="text-[#4A4969]">{result.explanation}</p>
                    <div className="font-bold text-[#6540D7] pt-1">Verified Solution:</div>
                    <pre className="p-3 rounded-xl bg-[#19163B] text-emerald-300 font-mono overflow-x-auto">
                      {result.fixedCode}
                    </pre>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
