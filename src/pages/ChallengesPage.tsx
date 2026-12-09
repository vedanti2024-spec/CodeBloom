import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code2,
  Cpu,
  Flag,
  HelpCircle,
  Play,
  Sparkles,
  Star,
  Terminal,
  Trophy,
  XCircle,
} from 'lucide-react';
import { apiRequest, ApiError } from '@/lib/api';
import { useInteractivePython } from '@/lib/useInteractivePython';
import { PythonEditor } from '@/components/PythonEditor';
import { CodeBloomMascot, MascotSvg, type MascotOutfit } from '@/components/Mascot';
import { useAuth } from '@/context/AuthContext';

type ChallengeFormat = 'write_code' | 'output_prediction' | 'find_error' | 'mcq' | 'fill_blank';

interface ChallengeItem {
  id: string;
  order_index: number;
  slug: string;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  challenge_type: ChallengeFormat;
  topic_category: string;
  level: string;
  estimated_minutes: number;
  xp_reward: number;
  is_daily: boolean;
  starter_code: string;
  blank_template?: string;
  example_input: string;
  example_output: string;
  input_format?: string;
  output_format?: string;
  constraints?: string;
  hints?: string[];
  test_cases: Array<{ input: string; expected: string }>;
  hiddenTestCount?: number;
  locked?: boolean;
  options: string[];
  time_limit_seconds: number | null;
  solved: boolean;
  attempted?: boolean;
  markedForReview?: boolean;
  latestSubmission?: {
    submitted_code: string;
    selected_option_index: number | null;
    passed: boolean;
    score: number;
  } | null;
  attemptsCount?: number;
  explanation?: string;
  correctOptionIndex?: number;
}

const FORMAT_LABELS: Record<ChallengeFormat, string> = {
  mcq: 'MCQ',
  output_prediction: 'Predict Output',
  find_error: 'Find Error',
  fill_blank: 'Fill Missing Code',
  write_code: 'Write Python Code',
};

function renderFormattedDescription(text: string): React.ReactNode {
  const parts = text.split(/```(?:python)?\n([\s\S]*?)```/g);
  return parts.map((part, idx) =>
    idx % 2 === 1 ? (
      <pre
        key={idx}
        className="my-2.5 p-3.5 rounded-xl bg-[#19163B] text-emerald-300 font-mono text-xs overflow-x-auto"
      >
        {part.trimEnd()}
      </pre>
    ) : (
      <span key={idx} className="whitespace-pre-wrap">
        {part}
      </span>
    )
  );
}

export const ChallengesPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const [challenges, setChallenges] = useState<ChallengeItem[]>([]);
  const [selected, setSelected] = useState<ChallengeItem | null>(null);
  const [code, setCode] = useState('');
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [diffFilter, setDiffFilter] = useState('all');
  const [levelFilter, setLevelFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'order' | 'xp' | 'unsolved'>('order');
  const [showAllCards, setShowAllCards] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [hintLevel, setHintLevel] = useState(0);
  const [sampleStdin, setSampleStdin] = useState('');
  const [liveSampleInput, setLiveSampleInput] = useState('');
  const pyRunner = useInteractivePython('challenge_scratch');
  const runningSample = pyRunner.running;
  const sampleConsole =
    pyRunner.stdout || pyRunner.stderr || pyRunner.running
      ? { stdout: pyRunner.stdout, stderr: pyRunner.stderr }
      : null;
  const [submitting, setSubmitting] = useState(false);
  const [errMsg, setErrMsg] = useState('');
  const [showSummary, setShowSummary] = useState(false);

  const [result, setResult] = useState<{
    passed: boolean;
    score: number;
    testResults: Array<{ input: string; expected: string; actual: string; passed: boolean; error?: string }>;
    hiddenSummary?: { passed: number; total: number };
    stderr: string;
    explanation: string;
    correctOptionIndex?: number;
    solutionHint?: string;
    xpAwarded: number;
  } | null>(null);

  const userOutfit: MascotOutfit =
    user?.active_mascot && ['coder', 'scientist', 'explorer', 'master'].includes(user.active_mascot)
      ? (user.active_mascot as MascotOutfit)
      : 'default';

  const loadChallenges = async (preserveSelected = true) => {
    const res = await apiRequest<{ challenges: ChallengeItem[] }>('/challenges');
    setChallenges(res.challenges);
    const slugParam = searchParams.get('slug');
    const initial =
      (slugParam ? res.challenges.find((c) => c.slug === slugParam) : null) ||
      res.challenges[0];

    if ((!selected || !preserveSelected) && initial) {
      pickChallenge(initial);
    } else if (selected) {
      const updatedSel = res.challenges.find((c) => c.id === selected.id);
      if (updatedSel) setSelected(updatedSel);
    }
  };

  useEffect(() => {
    void loadChallenges(false);
  }, []);

  useEffect(() => {
    const slugParam = searchParams.get('slug');
    if (slugParam && challenges.length > 0) {
      const target = challenges.find((c) => c.slug === slugParam);
      if (target && target.id !== selected?.id) pickChallenge(target);
    }
  }, [searchParams, challenges]);

  useEffect(() => {
    if (secondsLeft === null || secondsLeft <= 0) return;
    const t = setTimeout(() => setSecondsLeft((s) => (s !== null ? s - 1 : null)), 1000);
    return () => clearTimeout(t);
  }, [secondsLeft]);

  const pickChallenge = (ch: ChallengeItem) => {
    setSelected(ch);
    if (ch.latestSubmission?.submitted_code && (ch.challenge_type === 'write_code' || ch.challenge_type === 'fill_blank')) {
      setCode(ch.latestSubmission.submitted_code);
    } else {
      setCode(ch.starter_code || '');
    }
    setSelectedOpt(
      ch.latestSubmission?.selected_option_index !== null && ch.latestSubmission?.selected_option_index !== undefined
        ? ch.latestSubmission.selected_option_index
        : null
    );
    setResult(null);
    setSampleStdin('');
    setLiveSampleInput('');
    pyRunner.reset();
    setHintLevel(0);
    setErrMsg('');
    setSecondsLeft(ch.time_limit_seconds || null);
  };

  const handleToggleReview = async (ch: ChallengeItem) => {
    const nextMarked = !ch.markedForReview;
    setChallenges((prev) =>
      prev.map((item) => (item.id === ch.id ? { ...item, markedForReview: nextMarked } : item))
    );
    if (selected?.id === ch.id) {
      setSelected((prev) => (prev ? { ...prev, markedForReview: nextMarked } : prev));
    }
    try {
      await apiRequest(`/challenges/${ch.id}/review-flag`, {
        method: 'POST',
        body: JSON.stringify({ marked: nextMarked }),
      });
    } catch {
      await loadChallenges(true);
    }
  };

  const handleRunScratch = async () => {
    if (!selected || !code.trim()) return;
    setErrMsg('');
    setLiveSampleInput('');
    let program = code;
    if (selected.challenge_type === 'fill_blank' && selected.blank_template) {
      program = selected.blank_template.replace('____', code.trim());
    }
    const usesInput = /\binput\s*\(/.test(program);
    const snippet =
      selected.example_input && !usesInput
        ? `${program}\n\nprint("Sample run output:", repr(solve(${selected.example_input})))`
        : program;
    await pyRunner.run(snippet, sampleStdin, 'challenge_scratch');
  };

  const handleSendSampleInput = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pyRunner.waitingForInput) return;
    const val = liveSampleInput;
    setLiveSampleInput('');
    await pyRunner.sendInput(val);
  };

  const handleSubmit = async () => {
    if (!selected) return;
    setSubmitting(true);
    setErrMsg('');
    try {
      const payload =
        selected.challenge_type === 'write_code' || selected.challenge_type === 'fill_blank'
          ? { code }
          : { selectedOptionIndex: selectedOpt };
      const res = await apiRequest<NonNullable<typeof result>>(`/challenges/${selected.id}/submit`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setResult(res);
      await loadChallenges(true);
    } catch (err) {
      setErrMsg(err instanceof ApiError ? err.message : 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = useMemo(() => {
    const base = challenges.filter(
      (c) =>
        (diffFilter === 'all' || c.difficulty === diffFilter) &&
        (levelFilter === 'all' || c.level === levelFilter) &&
        (typeFilter === 'all' || c.challenge_type === typeFilter)
    );
    if (sortBy === 'xp') return [...base].sort((a, b) => b.xp_reward - a.xp_reward);
    if (sortBy === 'unsolved') return [...base].sort((a, b) => Number(a.solved) - Number(b.solved));
    return base;
  }, [challenges, diffFilter, levelFilter, typeFilter, sortBy]);

  const navIndex = selected ? filtered.findIndex((c) => c.id === selected.id) : -1;
  const globalIndex = selected ? challenges.findIndex((c) => c.id === selected.id) : -1;
  const solvedCount = challenges.filter((c) => c.solved).length;
  const answeredCount = challenges.filter((c) => c.attempted).length;
  const markedCount = challenges.filter((c) => c.markedForReview).length;
  const scorePct = challenges.length > 0 ? Math.round((solvedCount / challenges.length) * 100) : 0;

  const availableHints = selected?.hints && selected.hints.length > 0 ? selected.hints : [];
  const mascotExpr = result ? (result.passed ? 'celebrating' : 'hint') : hintLevel > 0 ? 'hint' : 'thinking';
  const cardsToShow = showAllCards ? filtered : filtered.slice(0, 6);

  return (
    <div className="space-y-5 min-w-0">
      {/* Reference Panel 3 Hero Banner */}
      <div className="bloom-hero-gradient rounded-3xl border border-[#E5DBFF] shadow-card px-6 py-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 relative overflow-hidden">
        <div className="flex items-center gap-4 z-10">
          <div className="w-16 h-16 rounded-2xl bg-[#FFF6DC] border border-[#F5DDA0] flex items-center justify-center shrink-0 shadow-sm">
            <Trophy className="w-9 h-9 text-amber-500" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#171936] tracking-tight">
              Coding Challenges
            </h1>
            <p className="text-sm text-[#524E78] font-medium mt-0.5">
              Sharpen your skills with {challenges.length} mixed Python challenges!
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowSummary((s) => !s)}
                className="bloom-btn-primary px-4 py-1.5 text-xs inline-flex items-center gap-1.5"
              >
                <Award className="w-3.5 h-3.5" />
                {showSummary ? 'Back to Workspace' : `Results Summary (${solvedCount}/${challenges.length})`}
              </button>
              <span className="px-3 py-1 rounded-full bg-white/85 border border-[#DFD2FF] text-xs font-bold text-[#6540D7]">
                Score: {scorePct}%
              </span>
            </div>
          </div>
        </div>

        <div className="shrink-0 z-10">
          <MascotSvg expression="celebrating" outfit={userOutfit} className="w-28 h-32 sm:w-32 sm:h-36 mascot-float" />
        </div>
      </div>

      {/* Reference Difficulty Pills + Sort + Format Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'all', label: 'All' },
            { id: 'easy', label: 'Easy' },
            { id: 'medium', label: 'Medium' },
            { id: 'hard', label: 'Hard' },
          ].map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => setDiffFilter(pill.id)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition ${
                diffFilter === pill.id
                  ? 'bg-gradient-to-r from-[#8B65F8] to-[#6540D7] text-white shadow-sm'
                  : 'bg-white border border-[#E5DBFF] text-[#5B5E7B] hover:border-[#8B65F8] hover:text-[#171936]'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            aria-label="Filter by Curriculum Track"
            className="px-3 py-1.5 rounded-full bg-white border border-[#E5DBFF] text-xs font-bold text-[#171936]"
          >
            <option value="all">All Levels</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            aria-label="Filter by Question Format"
            className="px-3 py-1.5 rounded-full bg-white border border-[#E5DBFF] text-xs font-bold text-[#171936]"
          >
            <option value="all">All Coding Formats</option>
            <option value="write_code">Write Python Code</option>
            <option value="fill_blank">Fill Missing Code</option>
            <option value="find_error">Find the Error</option>
            <option value="output_prediction">Predict Output</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            aria-label="Sort challenges"
            className="px-3 py-1.5 rounded-full bg-white border border-[#E5DBFF] text-xs font-bold text-[#171936]"
          >
            <option value="order">Sort by: Curriculum Order</option>
            <option value="xp">Sort by: Highest XP</option>
            <option value="unsolved">Sort by: Unsolved First</option>
          </select>
        </div>
      </div>

      {/* Reference 3-Column Pastel Challenge Cards Showcase */}
      {!showSummary && filtered.length > 0 && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {cardsToShow.map((ch) => {
              const isSelected = selected?.id === ch.id;
              const diffStyle =
                ch.difficulty === 'easy'
                  ? 'bg-[#E2F6EA] text-emerald-700'
                  : ch.difficulty === 'medium'
                    ? 'bg-[#EDE5FF] text-[#6540D7]'
                    : 'bg-[#FFEAEA] text-rose-700';
              const iconBg =
                ch.difficulty === 'easy'
                  ? 'bg-[#E8F1FF] text-blue-600'
                  : ch.difficulty === 'medium'
                    ? 'bg-[#EDE5FF] text-[#6540D7]'
                    : 'bg-[#FFF3DC] text-amber-600';

              return (
                <div
                  key={ch.id}
                  className={`bloom-card p-5 flex flex-col justify-between gap-4 transition ${
                    isSelected ? 'ring-2 ring-[#7555D9]' : 'hover:shadow-card-hover'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className={`px-3 py-0.5 rounded-full text-[11px] font-bold capitalize ${diffStyle}`}>
                        {ch.difficulty}
                      </span>
                      <span className="text-[11px] font-bold text-[#6E6B8F]">
                        Q{ch.order_index || '?'} • {FORMAT_LABELS[ch.challenge_type]}
                      </span>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${iconBg}`}>
                        {ch.challenge_type === 'write_code' ? (
                          <Code2 className="w-5 h-5" />
                        ) : (
                          <Cpu className="w-5 h-5" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-extrabold text-base text-[#171936] truncate">{ch.title}</h3>
                        <p className="text-xs text-[#5B5E7B] mt-0.5 line-clamp-2">
                          {ch.description.replace(/```[\s\S]*?```/g, '').trim()}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#F2ECFF] flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#171936]">
                      <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                      <span>+{ch.xp_reward} XP</span>
                      {ch.solved && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 ml-1" />
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        pickChallenge(ch);
                        document.getElementById('challenge-workspace')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }}
                      className="bloom-btn-primary px-4 py-1.5 text-xs"
                    >
                      {isSelected ? 'Active ✓' : 'Start →'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          {filtered.length > 6 && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setShowAllCards((v) => !v)}
                className="px-4 py-1.5 rounded-full bg-white border border-[#E5DBFF] text-xs font-bold text-[#6540D7] hover:bg-[#F5F0FF] transition"
              >
                {showAllCards ? 'Show Fewer Cards' : `Show All ${filtered.length} Challenge Cards`}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Complete 30-Question Navigation & Progress Bar */}
      <div data-testid="challenge-question-navbar" className="bloom-card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2 font-bold text-[#171936]">
            <span>
              Question {globalIndex >= 0 ? globalIndex + 1 : 1} of {challenges.length}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#E2F6EA] text-emerald-700">
              Solved: {solvedCount}/{challenges.length} ({scorePct}%)
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#EDE5FF] text-[#6540D7]">
              Attempted: {answeredCount}/{challenges.length}
            </span>
            {markedCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full bg-[#FFF3DC] text-amber-700">
                Marked: {markedCount}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-[#5B5E7B]">
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-xs bg-gradient-to-r from-[#8B65F8] to-[#6540D7]" /> Current
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" /> Solved
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-xs bg-amber-400" /> Review
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-xs border border-[#DFD2FF] bg-[#FAF8FF]" /> Unanswered
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {challenges.map((ch, idx) => {
            const isCurrent = selected?.id === ch.id;
            const isSolved = ch.solved;
            const isAttemptedFail = ch.attempted && !ch.solved;
            const isMarked = Boolean(ch.markedForReview);
            return (
              <button
                key={ch.id}
                type="button"
                data-testid={`challenge-nav-q-${idx + 1}`}
                onClick={() => {
                  setShowSummary(false);
                  pickChallenge(ch);
                }}
                title={`Q${idx + 1}: ${ch.title} (${FORMAT_LABELS[ch.challenge_type]})`}
                className={`relative min-w-[34px] h-8 px-2 rounded-lg text-xs font-bold inline-flex items-center justify-center border transition ${
                  isCurrent
                    ? 'bg-gradient-to-r from-[#8B65F8] to-[#6540D7] text-white border-transparent shadow-sm'
                    : isMarked
                      ? 'bg-[#FFF3DC] text-amber-700 border-amber-300'
                      : isSolved
                        ? 'bg-[#E2F6EA] text-emerald-700 border-emerald-300'
                        : isAttemptedFail
                          ? 'bg-rose-50 text-rose-700 border-rose-300'
                          : 'bg-[#FAF8FF] text-[#5B5E7B] border-[#E5DBFF] hover:border-[#8B65F8] hover:text-[#171936]'
                }`}
              >
                {idx + 1}
                {isMarked && !isCurrent && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-amber-500" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results & Explanations Summary Mode OR Active Solver */}
      {showSummary ? (
        <div className="bloom-card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F0EAFF] pb-4">
            <div>
              <h2 className="text-lg font-extrabold text-[#171936]">
                Challenge Assessment Score &amp; Review
              </h2>
              <p className="text-xs text-[#5B5E7B]">
                Score: <strong className="text-[#6540D7]">{solvedCount} / {challenges.length} ({scorePct}%)</strong> • Saved automatically to your account.
              </p>
            </div>
            <CodeBloomMascot expression={scorePct >= 70 ? 'celebrating' : 'encouraging'} size="xs" animate={false} />
          </div>

          <div className="space-y-3">
            {challenges.map((ch, idx) => (
              <div key={ch.id} className="p-4 rounded-2xl border border-[#EDE6FF] bg-[#FAF8FF] space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-bold text-sm text-[#171936]">
                    Q{idx + 1}. {ch.title}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10.5px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#EDE5FF] text-[#6540D7]">
                      {FORMAT_LABELS[ch.challenge_type]}
                    </span>
                    {ch.solved ? (
                      <span className="text-xs font-bold text-emerald-600 inline-flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" /> Correct
                      </span>
                    ) : ch.attempted ? (
                      <span className="text-xs font-bold text-rose-600 inline-flex items-center gap-1">
                        <XCircle className="w-4 h-4" /> Needs Retry
                      </span>
                    ) : (
                      <span className="text-xs text-[#8D89A9]">Unanswered</span>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setShowSummary(false);
                        pickChallenge(ch);
                      }}
                      className="text-xs font-bold text-[#6540D7] hover:underline"
                    >
                      Open
                    </button>
                  </div>
                </div>
                {ch.explanation ? (
                  <div className="text-xs text-[#4A4969] bg-white p-3 rounded-xl border border-[#EDE6FF]">
                    <strong className="text-[#171936]">Explanation:</strong> {ch.explanation}
                    {ch.correctOptionIndex !== undefined && ch.options?.[ch.correctOptionIndex] && (
                      <div className="mt-1 text-emerald-700 font-semibold">
                        Correct Answer: {ch.options[ch.correctOptionIndex]}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-[11px] text-[#8D89A9]">Submit an answer to unlock the explanation for this question.</div>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div id="challenge-workspace" className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start scroll-mt-24">
          {/* Compact Sidebar Queue */}
          <div className="lg:col-span-4 space-y-2.5 max-h-[680px] overflow-y-auto pr-1">
            {filtered.map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => pickChallenge(ch)}
                className={`w-full text-left p-4 rounded-2xl border transition ${
                  selected?.id === ch.id
                    ? 'bg-[#F5F0FF] border-[#7555D9] shadow-card'
                    : 'bg-white border-[#EDE6FF] hover:border-[#C5B3FF]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-extrabold text-[#6540D7]">Q{ch.order_index || '?'}</span>
                    {ch.is_daily && (
                      <span className="px-2 py-0.5 rounded-full bg-[#FFF3DC] text-amber-700 text-[10px] font-bold inline-flex items-center gap-1">
                        <Sparkles className="w-3 h-3" /> Daily
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded-full bg-[#EDE5FF] text-[#6540D7] text-[10px] font-bold uppercase">
                      {ch.difficulty}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {ch.markedForReview && <Flag className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />}
                    {ch.solved ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <span className="text-xs font-bold text-[#6540D7]">+{ch.xp_reward} XP</span>
                    )}
                  </div>
                </div>
                <div className="font-extrabold text-sm text-[#171936] mt-1.5">{ch.title}</div>
                <div className="text-[11px] text-[#5B5E7B] mt-0.5 flex justify-between">
                  <span>{FORMAT_LABELS[ch.challenge_type]} • {ch.topic_category.replace(/_/g, ' ')}</span>
                  <span>{ch.attemptsCount ? `${ch.attemptsCount} tries` : ''}</span>
                </div>
              </button>
            ))}
          </div>

          {/* Active Question Workspace */}
          {selected && (
            <div className="lg:col-span-8 bloom-card p-5 sm:p-6 space-y-4 min-w-0">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-[#EDE5FF] text-[#6540D7]">
                      Q{selected.order_index || globalIndex + 1} • {FORMAT_LABELS[selected.challenge_type]}
                    </span>
                    <span className="text-[11px] font-bold uppercase text-[#5B5E7B]">
                      {selected.difficulty} • {selected.topic_category.replace(/_/g, ' ')}
                    </span>
                    {selected.attemptsCount ? (
                      <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#FAF8FF] border border-[#EDE6FF] text-[#6540D7] font-semibold">
                        Attempts: {selected.attemptsCount}
                      </span>
                    ) : null}
                  </div>
                  <h2 className="text-xl font-black text-[#171936] mt-1.5">{selected.title}</h2>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleReview(selected)}
                    data-testid="challenge-review-flag-btn"
                    className={`px-3 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1 transition ${
                      selected.markedForReview
                        ? 'bg-[#FFF3DC] border-amber-300 text-amber-700'
                        : 'bg-[#FAF8FF] border-[#EDE6FF] text-[#5B5E7B] hover:text-[#171936]'
                    }`}
                  >
                    <Flag className={`w-3.5 h-3.5 ${selected.markedForReview ? 'fill-amber-400 text-amber-500' : ''}`} />
                    {selected.markedForReview ? 'Marked' : 'Mark Review'}
                  </button>

                  {availableHints.length > 0 && (
                    <button
                      type="button"
                      disabled={hintLevel >= availableHints.length}
                      onClick={() => setHintLevel((h) => Math.min(availableHints.length, h + 1))}
                      className="px-3 py-1.5 rounded-xl bg-[#F5F0FF] border border-[#E2D6FF] text-xs font-bold text-[#6540D7] hover:bg-[#EAE0FF] inline-flex items-center gap-1 disabled:opacity-50 transition"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      {hintLevel === 0
                        ? 'Need a Hint?'
                        : hintLevel < availableHints.length
                          ? `Next Hint (${hintLevel}/${availableHints.length})`
                          : 'Hints Shown'}
                    </button>
                  )}

                  {secondsLeft !== null && (
                    <div
                      className={`px-3 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 border ${
                        secondsLeft === 0
                          ? 'bg-rose-50 border-rose-200 text-rose-700'
                          : 'bg-[#FFF3DC] border-amber-200 text-amber-700'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5" />
                      <span>
                        {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, '0')}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="text-sm text-[#383654] leading-relaxed">
                {renderFormattedDescription(selected.description)}
              </div>

              {(selected.challenge_type === 'write_code' || selected.challenge_type === 'fill_blank') && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-[#FAF8FF] border border-[#EDE6FF]">
                    <div className="text-[10px] font-extrabold uppercase text-[#6540D7]">Input Format</div>
                    <div className="mt-1 text-[#4A4969]">{selected.input_format}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#FAF8FF] border border-[#EDE6FF]">
                    <div className="text-[10px] font-extrabold uppercase text-[#6540D7]">Output Format</div>
                    <div className="mt-1 text-[#4A4969]">{selected.output_format}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#FFF9E6] border border-[#F7DF9C]">
                    <div className="text-[10px] font-extrabold uppercase text-amber-700">Constraints</div>
                    <div className="mt-1 text-[#594A2D]">{selected.constraints}</div>
                  </div>
                </div>
              )}

              {selected.hiddenTestCount ? (
                <div className="text-[11px] font-bold text-[#6540D7]">
                  Includes {selected.test_cases.length} sample test cases + {selected.hiddenTestCount} hidden grading tests evaluated on submit.
                </div>
              ) : null}

              {selected.example_input && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                  <div className="p-3 rounded-xl bg-[#19163B] text-white">
                    <div className="text-[10px] font-bold uppercase text-[#B6AFD8]">Sample Input</div>
                    <div className="mt-1">{selected.example_input}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#EEFBF3] border border-[#CBEFD8] text-emerald-900">
                    <div className="text-[10px] font-bold uppercase text-emerald-700">Expected Return Output</div>
                    <div className="mt-1">{selected.example_output}</div>
                  </div>
                </div>
              )}

              {hintLevel > 0 && availableHints.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-[#FFF9E6] border border-[#F7DF9C] flex items-start gap-3">
                  <CodeBloomMascot expression={mascotExpr} size="xs" animate={false} />
                  <div className="text-xs text-[#594A2D] space-y-1">
                    {availableHints.slice(0, hintLevel).map((h, i) => (
                      <div key={i}>
                        <strong className="text-[#171936]">Hint {i + 1}:</strong> {h}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selected.challenge_type === 'write_code' ? (
                <PythonEditor value={code} onChange={setCode} height="230px" />
              ) : selected.challenge_type === 'fill_blank' ? (
                <div className="space-y-3">
                  <pre className="p-4 rounded-xl bg-[#19163B] text-white font-mono text-xs overflow-x-auto">
                    {(selected.blank_template || '').split('____').map((segment, i, arr) => (
                      <React.Fragment key={i}>
                        {segment}
                        {i < arr.length - 1 && (
                          <span className="px-2 py-0.5 rounded bg-gradient-to-r from-[#8B65F8] to-[#6540D7] text-white font-bold">
                            {code.trim() || '____'}
                          </span>
                        )}
                      </React.Fragment>
                    ))}
                  </pre>
                  <div>
                    <label className="block text-xs font-bold text-[#171936] mb-1">
                      Enter the exact Python snippet for <code className="font-mono text-[#6540D7]">____</code>:
                    </label>
                    <input
                      type="text"
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      data-testid="challenge-fill-blank-input"
                      placeholder="Type the missing Python code or operator..."
                      className="w-full px-4 py-2.5 rounded-xl font-mono text-sm"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  {selected.options.map((opt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedOpt(idx)}
                      className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition ${
                        selectedOpt === idx
                          ? 'bg-[#EDE5FF] border-[#7555D9] text-[#171936] font-bold shadow-sm'
                          : 'bg-[#FAF8FF] border-[#EDE6FF] text-[#4A4969] hover:border-[#C5B3FF] hover:text-[#171936]'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  {(selected.challenge_type === 'write_code' || selected.challenge_type === 'fill_blank') && (
                    <button
                      type="button"
                      onClick={handleRunScratch}
                      disabled={runningSample}
                      className="px-4 py-2.5 rounded-xl bg-[#FAF8FF] border border-[#E2D6FF] text-[#6540D7] hover:bg-[#F3EDFF] text-sm font-bold inline-flex items-center gap-2 disabled:opacity-50 transition"
                    >
                      <Terminal className="w-4 h-4" />
                      <span>{runningSample ? 'Running...' : 'Run Sample Test'}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={submitting || secondsLeft === 0}
                    data-testid="challenge-submit-btn"
                    className="bloom-btn-primary px-5 py-2.5 text-sm inline-flex items-center gap-2 disabled:opacity-50"
                  >
                    <Play className="w-4 h-4 fill-white" />
                    <span>{submitting ? 'Evaluating...' : 'Submit Answer'}</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={navIndex <= 0}
                    onClick={() => navIndex > 0 && pickChallenge(filtered[navIndex - 1])}
                    className="px-3 py-2 rounded-xl bg-white border border-[#E5DBFF] text-xs font-bold text-[#171936] hover:bg-[#F5F0FF] inline-flex items-center gap-1 disabled:opacity-40 transition"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" /> Prev
                  </button>
                  <button
                    type="button"
                    disabled={navIndex < 0 || navIndex >= filtered.length - 1}
                    onClick={() => navIndex >= 0 && navIndex < filtered.length - 1 && pickChallenge(filtered[navIndex + 1])}
                    className="px-3 py-2 rounded-xl bg-white border border-[#E5DBFF] text-xs font-bold text-[#171936] hover:bg-[#F5F0FF] inline-flex items-center gap-1 disabled:opacity-40 transition"
                  >
                    Next <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {sampleConsole && (
                <div className="rounded-xl bg-[#19163B] text-white p-3.5 font-mono text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="text-[10px] uppercase text-[#B6AFD8] font-bold">Sample Execution Output</div>
                    {pyRunner.waitingForInput && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-sans font-bold animate-pulse">
                        Waiting for input()
                      </span>
                    )}
                  </div>
                  {sampleConsole.stdout && <pre className="text-emerald-300 whitespace-pre-wrap">{sampleConsole.stdout}</pre>}
                  {sampleConsole.stderr && <pre className="text-rose-300 whitespace-pre-wrap">{sampleConsole.stderr}</pre>}
                  {pyRunner.waitingForInput && (
                    <form onSubmit={handleSendSampleInput} className="flex gap-2 pt-1">
                      <input
                        type="text"
                        autoFocus
                        value={liveSampleInput}
                        onChange={(e) => setLiveSampleInput(e.target.value)}
                        placeholder="Enter input value & press Enter..."
                        className="flex-1 px-3 py-1.5 rounded-lg bg-white text-[#171936] text-xs font-mono"
                      />
                      <button type="submit" className="bloom-btn-primary px-3 py-1.5 text-xs">
                        Send
                      </button>
                    </form>
                  )}
                </div>
              )}

              {errMsg && (
                <div className="p-3.5 rounded-xl bg-[#FFF8EC] border border-[#F6DFB8] text-amber-800 text-xs flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <span>{errMsg}</span>
                </div>
              )}

              {result && (
                <div className="space-y-3 pt-2">
                  <div
                    className={`p-4 rounded-xl border text-sm font-bold flex items-center justify-between gap-3 ${
                      result.passed
                        ? 'bg-[#EEFBF3] border-[#CBEFD8] text-emerald-800'
                        : 'bg-rose-50 border-rose-200 text-rose-800'
                    }`}
                  >
                    <span>
                      {result.passed
                        ? `Correct! Score: 100% ${result.xpAwarded > 0 ? `(+${result.xpAwarded} XP)` : ''}`
                        : 'Not quite right. Review the test results and explanation below.'}
                    </span>
                    <CodeBloomMascot expression={result.passed ? 'celebrating' : 'confused'} size="xs" animate={false} />
                  </div>

                  {result.hiddenSummary && (
                    <div
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold flex justify-between border ${
                        result.hiddenSummary.passed === result.hiddenSummary.total
                          ? 'bg-[#EEFBF3] border-[#CBEFD8] text-emerald-800'
                          : 'bg-[#FFF8EC] border-[#F6DFB8] text-amber-800'
                      }`}
                    >
                      <span>Hidden Evaluation Suite</span>
                      <span>
                        {result.hiddenSummary.passed} / {result.hiddenSummary.total} hidden tests passed
                      </span>
                    </div>
                  )}

                  {result.testResults.map((tr, idx) => (
                    <div
                      key={idx}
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

                  {result.explanation && (
                    <div className="p-3.5 rounded-xl bg-[#FAF8FF] border border-[#EDE6FF] text-xs text-[#4A4969] space-y-1">
                      <div>
                        <strong className="text-[#171936]">Explanation:</strong> {result.explanation}
                      </div>
                      {result.correctOptionIndex !== undefined && selected.options[result.correctOptionIndex] && (
                        <div className="font-semibold text-emerald-700">
                          Correct Answer: {selected.options[result.correctOptionIndex]}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
