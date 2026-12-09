import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Briefcase,
  Bug,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  Copy,
  Eye,
  Lightbulb,
  Lock,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { apiRequest, ApiError } from '@/lib/api';
import { useInteractivePython } from '@/lib/useInteractivePython';
import { PythonEditor } from '@/components/PythonEditor';
import { CodeBloomMascot, MascotSvg, type MascotOutfit } from '@/components/Mascot';
import { PythonBadgeIcon } from '@/components/Illustrations';
import { useAuth } from '@/context/AuthContext';
import type { RichLessonContent } from '../../server/data/lessonTypes';

const InlineText: React.FC<{ text: string }> = ({ text }) => {
  const parts = text.split(/(`[^`]+`)/g);
  return (
    <>
      {parts.map((part, idx) =>
        part.startsWith('`') && part.endsWith('`') && part.length >= 2 ? (
          <code
            key={idx}
            className="px-1.5 py-0.5 rounded bg-[#F3EDFF] border border-[#DFD2FF] text-[#5B3CC4] font-mono text-[0.88em]"
          >
            {part.slice(1, -1)}
          </code>
        ) : (
          <React.Fragment key={idx}>{part}</React.Fragment>
        )
      )}
    </>
  );
};

interface LessonResponse {
  lesson: {
    id: string;
    slug: string;
    title: string;
    topic_category: string;
    duration_minutes: number;
    xp_reward: number;
    explanation: string;
    real_life_example: string;
    code_example: string;
    expected_output: string;
    step_by_step: string[];
    practice_prompt: string;
    practice_starter_code: string;
    practice_solution: string;
    rich_content?: RichLessonContent;
  };
  course: { id: string; slug: string; title: string; level: string };
  progress: { status: string; practice_code: string };
  bookmarked?: boolean;
  quiz: {
    id: string;
    title: string;
    pass_percentage: number;
    xp_reward: number;
    questions: Array<{
      id: string;
      prompt: string;
      code_snippet: string;
      options: string[];
    }>;
  } | null;
  prevLesson: { slug: string; title: string } | null;
  nextLesson: { slug: string; title: string } | null;
}

export const LessonDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [data, setData] = useState<LessonResponse | null>(null);
  const [lockMessage, setLockMessage] = useState('');
  const [activeTab, setActiveTab] = useState<'lesson' | 'try' | 'practice' | 'quiz'>('lesson');
  const [activeOutline, setActiveOutline] = useState(0);
  const [practiceCode, setPracticeCode] = useState('');
  const [showSolution, setShowSolution] = useState(false);
  const [revealedExercises, setRevealedExercises] = useState<Record<number, boolean>>({});
  const [revealedHints, setRevealedHints] = useState<Record<number, boolean>>({});
  const [exerciseMcqAnswers, setExerciseMcqAnswers] = useState<Record<number, number>>({});
  const [exerciseFillAnswers, setExerciseFillAnswers] = useState<Record<number, string>>({});
  const [practiceStdin, setPracticeStdin] = useState('');
  const [liveStdinLine, setLiveStdinLine] = useState('');
  const [hasExecutedOnce, setHasExecutedOnce] = useState(false);
  const pyRunner = useInteractivePython('lesson_practice');
  const running = pyRunner.running;
  const execError = pyRunner.errorMsg;
  const execOutput =
    hasExecutedOnce || pyRunner.stdout || pyRunner.stderr || pyRunner.running
      ? { stdout: pyRunner.stdout, stderr: pyRunner.stderr }
      : null;

  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [quizResult, setQuizResult] = useState<{
    score: number;
    totalQuestions: number;
    percentage: number;
    passed: boolean;
    xpAwarded: number;
    breakdown: Array<{ isCorrect: boolean; explanation: string; correctIndex: number }>;
  } | null>(null);
  const [quizError, setQuizError] = useState('');

  const [completing, setCompleting] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [completeBanner, setCompleteBanner] = useState('');
  const [celebrateModal, setCelebrateModal] = useState<{ open: boolean; summary: string }>({
    open: false,
    summary: '',
  });
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const userOutfit: MascotOutfit =
    user?.active_mascot && ['coder', 'scientist', 'explorer', 'master'].includes(user.active_mascot)
      ? (user.active_mascot as MascotOutfit)
      : 'default';

  const handleCopyCode = (key: string, text: string) => {
    void navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setData(null);
    setLockMessage('');
    setActiveTab('lesson');
    setActiveOutline(0);
    setPracticeStdin('');
    setLiveStdinLine('');
    setHasExecutedOnce(false);
    pyRunner.reset();
    setQuizResult(null);
    setAnswers({});
    setShowSolution(false);
    setRevealedExercises({});
    setRevealedHints({});
    setExerciseMcqAnswers({});
    setExerciseFillAnswers({});
    setCompleteBanner('');

    apiRequest<LessonResponse>(`/lessons/${slug}`)
      .then((res) => {
        setData(res);
        setBookmarked(Boolean(res.bookmarked));
        setPracticeCode(res.progress?.practice_code || res.lesson.practice_starter_code || res.lesson.code_example);
      })
      .catch((err) => {
        if (err instanceof ApiError && err.status === 403) {
          setLockMessage(err.message);
        }
      })
      .finally(() => setLoading(false));
  }, [slug]);

  const handleRunCode = async (codeToRun: string) => {
    setHasExecutedOnce(true);
    setLiveStdinLine('');
    await pyRunner.run(codeToRun, practiceStdin, 'lesson_practice');
  };

  const handleSendInteractiveStdin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pyRunner.waitingForInput) return;
    const val = liveStdinLine;
    setLiveStdinLine('');
    await pyRunner.sendInput(val);
  };

  const handleSubmitQuiz = async () => {
    if (!data?.quiz) return;
    setQuizError('');
    const ordered = data.quiz.questions.map((_, i) => answers[i]);
    if (ordered.some((a) => a === undefined)) {
      setQuizError('Please select an answer for every question.');
      return;
    }
    try {
      const res = await apiRequest<NonNullable<typeof quizResult>>(`/quizzes/${data.quiz.id}/submit`, {
        method: 'POST',
        body: JSON.stringify({ answers: ordered }),
      });
      setQuizResult(res);
    } catch (err) {
      setQuizError(err instanceof ApiError ? err.message : 'Quiz submission failed.');
    }
  };

  const handleMarkComplete = async () => {
    if (!data) return;
    setCompleting(true);
    try {
      const res = await apiRequest<{
        xpAwarded: number;
        newlyUnlockedAchievements: Array<{ title: string }>;
        certificateIssued: { issued: boolean; certificateCode?: string };
      }>(`/lessons/${data.lesson.id}/complete`, {
        method: 'POST',
        body: JSON.stringify({ practiceCode }),
      });
      setData((prev) => (prev ? { ...prev, progress: { ...prev.progress, status: 'completed' } } : prev));
      const extras = [
        res.xpAwarded > 0 ? `+${res.xpAwarded} XP earned!` : 'Lesson progress saved.',
        res.newlyUnlockedAchievements.length
          ? `Badge unlocked: ${res.newlyUnlockedAchievements.map((a) => a.title).join(', ')}!`
          : '',
        res.certificateIssued.issued ? `Certificate issued: ${res.certificateIssued.certificateCode}!` : '',
      ]
        .filter(Boolean)
        .join(' ');
      setCompleteBanner(extras);
      setCelebrateModal({ open: true, summary: extras });
    } finally {
      setCompleting(false);
    }
  };

  if (loading) {
    return <div className="bloom-card p-10 text-center text-[#5B5E7B]">Loading Python lesson...</div>;
  }

  if (lockMessage) {
    return (
      <div className="max-w-2xl mx-auto bloom-card p-8 text-center space-y-4">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-[#FFF3DC] border border-amber-200 text-amber-600 flex items-center justify-center">
          <Lock className="w-7 h-7" />
        </div>
        <h1 className="text-xl font-extrabold text-[#171936]">Lesson Level Locked</h1>
        <p className="text-sm text-[#5B5E7B] leading-relaxed">{lockMessage}</p>
        <Link to="/courses" className="bloom-btn-primary inline-block px-5 py-2.5 text-sm">
          Go to Learning Path
        </Link>
      </div>
    );
  }

  if (!data) return <div className="bloom-card p-10 text-center text-rose-600">Lesson not found.</div>;

  const { lesson, course, progress, quiz, prevLesson, nextLesson } = data;
  const isCompleted = progress.status === 'completed';
  const rich = lesson.rich_content;
  const hasRich = Boolean(rich && Array.isArray(rich.detailedOverview) && rich.detailedOverview.length > 0);
  const wordCount = [
    lesson.explanation,
    ...(rich?.detailedOverview || []),
    ...(rich?.bestPractices || []),
  ]
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length;
  const readingMinutes = Math.max(4, Math.ceil(wordCount / 145) + (rich?.examples.length || 1) * 2);

  const outlineItems = [
    { id: 'overview', label: 'Introduction', show: true },
    { id: 'concept-qa', label: 'Concept Q&A', show: Boolean(hasRich && rich?.conceptQA && rich.conceptQA.length > 0) },
    { id: 'syntax', label: 'Syntax & Rules', show: Boolean(hasRich && rich?.syntaxGuide) },
    { id: 'subtopics', label: 'Types & Subtopics', show: Boolean(hasRich && ((rich?.subtopics && rich.subtopics.length > 0) || rich?.comparisonTable)) },
    { id: 'examples', label: 'Examples', show: true },
    { id: 'revision', label: 'Summary', show: true },
  ].filter((item) => item.show);

  const jumpToSection = (id: string, index?: number) => {
    if (typeof index === 'number') setActiveOutline(index);
    setActiveTab('lesson');
    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 40);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      {/* Top Breadcrumb Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/courses"
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#E5DBFF] text-xs font-bold text-[#171936] hover:bg-[#F5F0FF] shadow-sm transition"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#6540D7]" /> Back to Curriculum
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white border border-[#EDE6FF] text-xs text-[#5B5E7B] font-semibold">
            <Clock className="w-3.5 h-3.5 text-[#7555D9]" /> {readingMinutes} min read • +{lesson.xp_reward} XP
          </span>
          {isCompleted && (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#E2F6EA] border border-[#BCE8CC] text-emerald-700 text-xs font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" /> Completed
            </span>
          )}
          <button
            onClick={async () => {
              const res = await apiRequest<{ bookmarked: boolean }>(`/lessons/${lesson.id}/bookmark`, { method: 'POST' });
              setBookmarked(res.bookmarked);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border transition ${
              bookmarked
                ? 'bg-[#EDE5FF] border-[#7555D9] text-[#5B3CC4]'
                : 'bg-white border-[#EDE6FF] text-[#5B5E7B] hover:border-[#CBB8FF] hover:text-[#171936]'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${bookmarked ? 'fill-[#7555D9] text-[#7555D9]' : ''}`} />
            {bookmarked ? 'Bookmarked' : 'Bookmark'}
          </button>
        </div>
      </div>

      {/* Reference Panel 2 Hero Banner */}
      <div className="bloom-hero-gradient rounded-3xl border border-[#E5DBFF] shadow-card px-6 py-5 sm:px-8 sm:py-6 flex flex-col sm:flex-row items-center justify-between gap-4 relative overflow-hidden">
        <div className="relative z-10 space-y-2 text-center sm:text-left max-w-2xl">
          <span className="inline-block px-3.5 py-1 rounded-full bg-gradient-to-r from-[#8B65F8] to-[#6540D7] text-white text-[11px] font-bold capitalize shadow-sm">
            {course.level} • {course.title}
          </span>
          <h1 className="text-2xl sm:text-4xl font-black text-[#171936] tracking-tight leading-tight">
            {lesson.title}
          </h1>
          <p className="text-sm text-[#524E78] font-medium">
            {lesson.explanation.length > 125 ? `${lesson.explanation.slice(0, 125).trim()}...` : lesson.explanation}
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-2 shrink-0">
          <div className="drop-shadow">
            <PythonBadgeIcon size={44} />
          </div>
          <MascotSvg expression="hero_thumbsup" outfit={userOutfit} className="w-28 h-32 sm:w-32 sm:h-36 mascot-float" />
        </div>
      </div>

      {/* Reference 4-Tab Bar */}
      <div className="bloom-card p-1.5 flex items-center gap-1.5 overflow-x-auto">
        {[
          { id: 'lesson', label: 'Lesson' },
          { id: 'try', label: 'Try It Yourself' },
          { id: 'practice', label: 'Practice' },
          { id: 'quiz', label: quiz ? 'Quiz' : 'Summary' },
        ].map((tabItem) => {
          const active = activeTab === tabItem.id;
          return (
            <button
              key={tabItem.id}
              type="button"
              onClick={() => {
                setActiveTab(tabItem.id as typeof activeTab);
                const anchor =
                  tabItem.id === 'try'
                    ? 'practice'
                    : tabItem.id === 'practice'
                      ? hasRich && rich?.exercises?.length
                        ? 'exercises'
                        : 'practice'
                      : tabItem.id === 'quiz'
                        ? quiz
                          ? 'quiz'
                          : 'revision'
                        : 'overview';
                setTimeout(() => {
                  document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 40);
              }}
              className={`flex-1 min-w-[115px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${
                active
                  ? 'bg-[#F5F0FF] text-[#6540D7] border border-[#DCD0FF] shadow-sm'
                  : 'text-[#5B5E7B] hover:text-[#171936] hover:bg-[#FAF8FF]'
              }`}
            >
              {tabItem.label}
            </button>
          );
        })}
      </div>

      {/* Reference Panel 2: 3-Column Lesson Workbench */}
      <div id="overview" className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start scroll-mt-24">
        {/* Column 1: Numbered Left Outline */}
        <div className="lg:col-span-3 bloom-card p-3.5 space-y-1.5 lg:sticky lg:top-20">
          {outlineItems.map((item, idx) => {
            const active = activeOutline === idx;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => jumpToSection(item.id, idx)}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-xs font-bold transition ${
                  active
                    ? 'bg-gradient-to-r from-[#8B65F8] to-[#6540D7] text-white shadow-sm'
                    : 'text-[#3F3D5E] hover:bg-[#F5F0FF]'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-extrabold shrink-0 ${
                    active ? 'bg-white/25 text-white' : 'bg-[#EDE5FF] text-[#6540D7]'
                  }`}
                >
                  {idx + 1}
                </span>
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
          {hasRich && rich?.exercises && rich.exercises.length > 0 && (
            <button
              type="button"
              onClick={() => jumpToSection('exercises', outlineItems.length)}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs font-bold text-[#3F3D5E] hover:bg-[#F5F0FF] transition"
            >
              <span className="w-6 h-6 rounded-full bg-[#EDE5FF] text-[#6540D7] flex items-center justify-center text-[11px] font-extrabold shrink-0">
                {outlineItems.length + 1}
              </span>
              <span className="truncate">Guided Exercises</span>
            </button>
          )}
          {quiz && (
            <button
              type="button"
              onClick={() => jumpToSection('quiz', outlineItems.length + 1)}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs font-bold text-[#3F3D5E] hover:bg-[#F5F0FF] transition"
            >
              <span className="w-6 h-6 rounded-full bg-[#FFF3DC] text-amber-600 flex items-center justify-center text-[11px] font-extrabold shrink-0">
                Q
              </span>
              <span className="truncate">Topic Quiz</span>
            </button>
          )}
        </div>

        {/* Column 2: Main Explanation Card */}
        <div className="lg:col-span-5 bloom-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-full bg-gradient-to-br from-[#8B65F8] to-[#6540D7] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
              1
            </span>
            <h2 className="text-xl font-extrabold text-[#171936]">Introduction</h2>
          </div>

          {hasRich ? (
            <div className="space-y-3 text-sm text-[#383654] leading-relaxed">
              {rich!.detailedOverview.map((para, i) => (
                <p key={i}><InlineText text={para} /></p>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#383654] leading-relaxed">
              <InlineText text={lesson.explanation} />
            </p>
          )}

          {/* Yellow Pastel Box: Why are they important? */}
          <div className="p-4 rounded-2xl bg-[#FFF9E6] border border-[#F7DF9C] space-y-1.5">
            <div className="text-xs font-extrabold text-[#171936] flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4 text-amber-500 fill-amber-400" />
              Why is this important?
            </div>
            <p className="text-xs text-[#4E4630] leading-relaxed">
              <InlineText text={rich?.whyImportant || lesson.explanation} />
            </p>
          </div>

          {/* Warm Peach Box: Real-Life Example */}
          <div className="p-4 rounded-2xl bg-[#FFF1EA] border border-[#FAD6C6] space-y-1.5">
            <div className="text-xs font-extrabold text-[#171936] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-orange-500" />
              Real-Life Example
            </div>
            <p className="text-xs text-[#543E34] leading-relaxed">
              <InlineText text={lesson.real_life_example} />
            </p>
          </div>

          {/* Learning Objectives Checklist */}
          {hasRich && rich?.learningObjectives && rich.learningObjectives.length > 0 && (
            <div className="p-4 rounded-2xl bg-[#F8F5FF] border border-[#E5DBFF] space-y-2">
              <div className="text-xs font-extrabold uppercase tracking-wide text-[#6540D7]">
                Learning Objectives
              </div>
              <ul className="space-y-1.5 text-xs text-[#383654]">
                {rich.learningObjectives.map((obj, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#7555D9] shrink-0 mt-0.5" />
                    <span><InlineText text={obj} /></span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Column 3: Sticky "Try it Yourself" + Pro Tip + Prev/Next */}
        <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-20">
          <div className="bloom-card p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-[#171936]">Try it Yourself</h3>
              <button
                onClick={() => handleRunCode(practiceCode)}
                disabled={running}
                className="bloom-btn-primary px-4 py-1.5 text-xs inline-flex items-center gap-1.5 shadow-sm transition"
              >
                <Play className="w-3.5 h-3.5 fill-white" /> {running ? 'Running...' : 'Run'}
              </button>
            </div>

            <PythonEditor value={practiceCode} onChange={setPracticeCode} height="165px" />

            {/\binput\s*\(/.test(practiceCode) && (
              <div className="p-2.5 rounded-xl bg-[#FAF8FF] border border-[#E2D6FF] space-y-1">
                <label className="block text-[10.5px] font-bold text-[#5E3AC4]">
                  Optional Upfront Input (one line per input(), or leave blank for live prompt):
                </label>
                <textarea
                  value={practiceStdin}
                  onChange={(e) => setPracticeStdin(e.target.value)}
                  rows={2}
                  placeholder={'Vedanti\n21'}
                  className="w-full rounded-lg border border-[#DFD2FF] bg-white px-2.5 py-1.5 font-mono text-xs text-[#171936]"
                />
              </div>
            )}

            <div className="rounded-xl bg-[#19163B] text-white p-3.5 font-mono text-xs min-h-[74px] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] uppercase tracking-wider text-[#B6AFD8] font-sans font-bold">
                  Output:
                </span>
                {pyRunner.waitingForInput && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-sans font-bold animate-pulse">
                    Waiting for input()
                  </span>
                )}
              </div>
              {execError ? (
                <pre className="text-amber-300 whitespace-pre-wrap">{execError}</pre>
              ) : execOutput ? (
                <>
                  {execOutput.stdout && <pre className="text-emerald-300 whitespace-pre-wrap">{execOutput.stdout}</pre>}
                  {execOutput.stderr && <pre className="text-rose-300 whitespace-pre-wrap">{execOutput.stderr}</pre>}
                  {!execOutput.stdout && !execOutput.stderr && !pyRunner.running && (
                    <div className="text-[#B6AFD8]">(Program produced no output)</div>
                  )}
                </>
              ) : (
                <pre className="text-[#E6E2FF] whitespace-pre-wrap">{lesson.expected_output}</pre>
              )}
              {pyRunner.waitingForInput && (
                <form onSubmit={handleSendInteractiveStdin} className="flex gap-2 pt-1">
                  <input
                    type="text"
                    autoFocus
                    value={liveStdinLine}
                    onChange={(e) => setLiveStdinLine(e.target.value)}
                    placeholder="Enter input value & press Enter..."
                    className="flex-1 px-2.5 py-1.5 rounded-lg bg-white text-[#171936] text-xs font-mono"
                  />
                  <button type="submit" className="bloom-btn-primary px-3 py-1.5 text-xs">
                    Send
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Pro Tip Pastel Yellow Card */}
          <div className="rounded-2xl bg-[#FFFBE6] border border-[#F6E19C] p-4 shadow-card space-y-1.5">
            <div className="text-xs font-extrabold text-[#171936] flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4 text-amber-500 fill-amber-400" />
              Pro Tip
            </div>
            <p className="text-xs text-[#4E4630] leading-relaxed">
              <InlineText
                text={
                  rich?.tipsAndTricks?.[0] ||
                  rich?.bestPractices?.[0] ||
                  'Use meaningful variable names and test small snippets often using Run above!'
                }
              />
            </p>
          </div>

          {/* Compact Previous / Next Topic Controls */}
          <div className="flex items-center justify-between gap-2">
            {prevLesson ? (
              <button
                onClick={() => navigate(`/lessons/${prevLesson.slug}`)}
                className="flex-1 px-3.5 py-2.5 rounded-full bg-white border border-[#E5DBFF] hover:bg-[#F5F0FF] text-xs font-bold text-[#171936] inline-flex items-center justify-center gap-1 shadow-sm transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Previous
              </button>
            ) : (
              <div className="flex-1" />
            )}
            {nextLesson ? (
              <button
                onClick={() => navigate(`/lessons/${nextLesson.slug}`)}
                className="flex-1 bloom-btn-primary px-3.5 py-2.5 text-xs inline-flex items-center justify-center gap-1"
              >
                Next Topic <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                onClick={handleMarkComplete}
                disabled={completing}
                className="flex-1 bloom-btn-primary px-3.5 py-2.5 text-xs inline-flex items-center justify-center gap-1"
              >
                {isCompleted ? 'Saved' : 'Complete'} <CheckCircle2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* B. Concept-wise Questions & Answers */}
      {hasRich && rich!.conceptQA && rich!.conceptQA.length > 0 && (
        <div id="concept-qa" className="bloom-card p-6 space-y-4 scroll-mt-24">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-full bg-gradient-to-br from-[#8B65F8] to-[#6540D7] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
              Q
            </span>
            <div>
              <h2 className="text-lg font-extrabold text-[#171936]">Concept-wise Questions &amp; Answers</h2>
              <p className="text-xs text-[#5B5E7B]">Step-by-step concept breakdowns so each idea is clear on its own.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {rich!.conceptQA.map((qa, idx) => (
              <div key={idx} className="p-4 rounded-2xl border border-[#EDE6FF] bg-[#FAF8FF] space-y-2">
                <div className="text-xs font-extrabold text-[#5E3AC4] uppercase tracking-wide">
                  Question {idx + 1}
                </div>
                <h3 className="text-sm font-extrabold text-[#171936] leading-snug">{qa.question}</h3>
                <p className="text-xs sm:text-sm text-[#383654] leading-relaxed">
                  <strong className="text-[#171936]">Answer: </strong>
                  <InlineText text={qa.answer} />
                </p>
                {qa.details && qa.details.length > 0 && (
                  <ul className="space-y-1 pt-1 border-t border-[#E8E0FF] text-xs text-[#4A4969] list-disc pl-4">
                    {qa.details.map((d, dIdx) => (
                      <li key={dIdx}><InlineText text={d} /></li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. Syntax Guide */}
      {hasRich && rich!.syntaxGuide && (
        <div id="syntax" className="bloom-card p-6 space-y-4 scroll-mt-24">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Code2 className="w-5 h-5 text-[#6540D7]" />
              <h2 className="text-lg font-extrabold text-[#171936]">Syntax &amp; Structure Guide</h2>
            </div>
            <button
              onClick={() => handleCopyCode('syntax', rich!.syntaxGuide!.syntax)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F5F0FF] border border-[#E2D6FF] text-xs font-bold text-[#5B3CC4] hover:bg-[#EAE0FF] transition"
            >
              {copiedKey === 'syntax' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedKey === 'syntax' ? 'Copied' : 'Copy Syntax'}
            </button>
          </div>

          <pre className="p-4 rounded-2xl bg-[#19163B] text-emerald-300 font-mono text-xs sm:text-sm overflow-x-auto">
            {rich!.syntaxGuide.syntax}
          </pre>

          <p className="text-sm text-[#4A4969] leading-relaxed">
            <InlineText text={rich!.syntaxGuide.structureNotes} />
          </p>

          {rich!.syntaxGuide.breakdown.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {rich!.syntaxGuide.breakdown.map((item, i) => (
                <div key={i} className="p-3.5 rounded-2xl bg-[#FAF8FF] border border-[#EDE6FF] text-xs">
                  <code className="font-mono font-bold text-[#5B3CC4] bg-[#EDE5FF] px-2 py-0.5 rounded">
                    {item.token}
                  </code>
                  <p className="text-[#4A4969] mt-1.5 leading-relaxed"><InlineText text={item.meaning} /></p>
                </div>
              ))}
            </div>
          )}

          {rich!.syntaxGuide.variations.length > 0 && (
            <div className="p-4 rounded-2xl bg-[#F0F5FF] border border-[#D5E2FF] text-xs text-[#3F4865]">
              <div className="font-bold text-blue-700 mb-1">Important Variations</div>
              <ul className="list-disc pl-4 space-y-1">
                {rich!.syntaxGuide.variations.map((v, i) => (
                  <li key={i}><InlineText text={v} /></li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* 2B. Types, Categories & Subtopics */}
      {hasRich && ((rich!.subtopics && rich!.subtopics.length > 0) || rich!.comparisonTable) && (
        <div id="subtopics" className="bloom-card p-6 space-y-5 scroll-mt-24">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#6540D7]" />
            <h2 className="text-lg font-extrabold text-[#171936]">Types, Categories &amp; Subtopics</h2>
          </div>

          {rich!.comparisonTable && (
            <div className="space-y-2">
              <div className="text-xs font-extrabold uppercase tracking-wide text-[#6540D7]">
                {rich!.comparisonTable.title}
              </div>
              <div className="overflow-x-auto rounded-2xl border border-[#EDE6FF]">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#F5F0FF] text-[#171936]">
                    <tr>
                      {rich!.comparisonTable.headers.map((h, i) => (
                        <th key={i} className="px-3.5 py-2.5 font-extrabold">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0EAFF] bg-white">
                    {rich!.comparisonTable.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-[#FAF8FF] transition">
                        {row.map((cell, cIdx) => (
                          <td key={cIdx} className="px-3.5 py-2.5 text-[#4A4969]">
                            <InlineText text={cell} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {rich!.subtopics && rich!.subtopics.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {rich!.subtopics.map((sub, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl border border-[#EDE6FF] bg-[#FAF8FF] space-y-2.5 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-extrabold text-sm text-[#171936]">{sub.title}</h3>
                      <button
                        type="button"
                        onClick={() => {
                          setPracticeCode(sub.code);
                          document.getElementById('practice')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="px-2.5 py-1 rounded-lg bg-[#EDE5FF] text-[#5B3CC4] hover:bg-[#DFD2FF] text-[11px] font-bold transition shrink-0"
                      >
                        Try in Compiler
                      </button>
                    </div>
                    <p className="text-xs text-[#4A4969] leading-relaxed">
                      <InlineText text={sub.explanation} />
                    </p>
                    {sub.syntax && (
                      <div className="text-[11px] font-mono px-2.5 py-1.5 rounded-lg bg-white border border-[#E5DBFF] text-[#5B3CC4]">
                        Syntax: {sub.syntax}
                      </div>
                    )}
                    <pre className="p-3 rounded-xl bg-[#19163B] text-white font-mono text-xs overflow-x-auto">
                      {sub.code}
                    </pre>
                    <div className="p-2.5 rounded-lg bg-[#EEFBF3] border border-[#CBEFD8] text-emerald-800 font-mono text-[11px] whitespace-pre-wrap">
                      Output: {sub.expectedOutput}
                    </div>
                  </div>
                  <div className="pt-2 border-t border-[#EDE6FF] text-[11px] text-[#4A4969] space-y-1">
                    <div>
                      <strong className="text-[#5B3CC4]">When to use:</strong> <InlineText text={sub.whenToUse} />
                    </div>
                    {sub.differencesNote && (
                      <div>
                        <strong className="text-blue-700">Key difference:</strong> <InlineText text={sub.differencesNote} />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. Step-by-Step Practical Examples */}
      {hasRich && rich!.examples.length > 0 ? (
        <div id="examples" className="space-y-4 scroll-mt-24">
          <div className="flex items-center gap-2 px-1">
            <BookOpen className="w-5 h-5 text-[#6540D7]" />
            <h2 className="text-lg font-extrabold text-[#171936]">Step-by-Step Practical Examples</h2>
          </div>

          {rich!.examples.map((ex, idx) => (
            <div key={idx} className="bloom-card p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-bold uppercase bg-[#EDE5FF] text-[#5B3CC4]">
                    {ex.levelLabel}
                  </span>
                  <h3 className="text-base font-extrabold text-[#171936] mt-1">{ex.title}</h3>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => handleCopyCode(`ex-${idx}`, ex.code)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FAF8FF] border border-[#EDE6FF] text-xs font-semibold text-[#5B5E7B] hover:text-[#171936] transition"
                  >
                    {copiedKey === `ex-${idx}` ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedKey === `ex-${idx}` ? 'Copied' : 'Copy'}
                  </button>
                  <button
                    onClick={() => setPracticeCode(ex.code)}
                    className="px-3 py-1.5 rounded-lg bg-[#F5F0FF] border border-[#E2D6FF] text-xs font-bold text-[#5B3CC4] hover:bg-[#EAE0FF] transition"
                  >
                    Load in Editor
                  </button>
                  <button
                    onClick={() => handleRunCode(ex.code)}
                    disabled={running}
                    className="bloom-btn-primary inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs"
                  >
                    <Play className="w-3.5 h-3.5 fill-white" /> Run Example
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-7 space-y-3">
                  <PythonEditor value={ex.code} readOnly height="190px" />
                  <div className="rounded-xl bg-[#19163B] text-emerald-300 p-3.5 font-mono text-xs whitespace-pre-wrap">
                    <div className="text-[10px] uppercase tracking-wider text-[#B6AFD8] mb-1">Expected Output</div>
                    {ex.expectedOutput}
                  </div>
                </div>

                <div className="lg:col-span-5 bg-[#FAF8FF] rounded-2xl p-4 border border-[#EDE6FF]">
                  <div className="text-xs font-extrabold uppercase tracking-wide text-[#6540D7] mb-2.5">
                    Line-by-Line Explanation
                  </div>
                  <ol className="space-y-2.5">
                    {ex.lineByLine.map((line, lIdx) => (
                      <li key={lIdx} className="flex gap-2.5 text-xs text-[#4A4969]">
                        <span className="w-5 h-5 rounded-full bg-[#EDE5FF] text-[#5B3CC4] font-bold text-[11px] flex items-center justify-center shrink-0">
                          {lIdx + 1}
                        </span>
                        <span className="leading-relaxed"><InlineText text={line} /></span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 bloom-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-[#171936] text-sm">Python Code Example</h2>
              <button
                onClick={() => handleRunCode(lesson.code_example)}
                disabled={running}
                className="bloom-btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs"
              >
                <Play className="w-3.5 h-3.5 fill-white" /> Run Example
              </button>
            </div>
            <PythonEditor value={lesson.code_example} readOnly height="200px" />
            <div className="rounded-xl bg-[#19163B] text-emerald-300 p-3.5 font-mono text-xs whitespace-pre-wrap">
              <div className="text-[10px] uppercase tracking-wider text-[#B6AFD8] mb-1">Expected Output</div>
              {lesson.expected_output}
            </div>
          </div>

          <div className="lg:col-span-5 bloom-card p-5">
            <h2 className="font-bold text-[#171936] text-sm mb-3">Step-by-Step Explanation</h2>
            <ol className="space-y-3">
              {lesson.step_by_step.map((step, i) => (
                <li key={i} className="flex gap-3 text-sm text-[#4A4969]">
                  <span className="w-6 h-6 rounded-full bg-[#EDE5FF] text-[#5B3CC4] font-bold text-xs flex items-center justify-center shrink-0">
                    {i + 1}
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}

      {/* 4. Real-World Applications & Best Practices */}
      {hasRich && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {rich!.realWorldApplications.length > 0 && (
            <div className="bloom-card p-6 space-y-3">
              <h2 className="text-base font-extrabold text-[#171936] flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-[#6540D7]" /> Real-World Applications
              </h2>
              <div className="space-y-2.5">
                {rich!.realWorldApplications.map((app, i) => (
                  <div key={i} className="p-3 rounded-2xl bg-[#FAF8FF] border border-[#EDE6FF]">
                    <div className="text-xs font-extrabold text-[#171936]">{app.title}</div>
                    <p className="text-xs text-[#4A4969] mt-1 leading-relaxed"><InlineText text={app.description} /></p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {rich!.bestPractices.length > 0 && (
            <div className="bloom-card p-6 space-y-3">
              <h2 className="text-base font-extrabold text-[#171936] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" /> Important Notes &amp; Best Practices
              </h2>
              <ul className="space-y-2">
                {rich!.bestPractices.map((bp, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-[#4A4969] leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><InlineText text={bp} /></span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* 5. Common Mistakes & Debugging */}
      {hasRich && rich!.commonMistakes.length > 0 && (
        <div id="mistakes" className="bloom-card p-6 space-y-4 scroll-mt-24">
          <h2 className="text-lg font-extrabold text-[#171936] flex items-center gap-2">
            <Bug className="w-5 h-5 text-rose-500" /> Common Mistakes &amp; Debugging
          </h2>
          <div className="space-y-4">
            {rich!.commonMistakes.map((m, i) => (
              <div key={i} className="p-4 rounded-2xl border border-[#EDE6FF] bg-[#FAF8FF] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-bold text-sm text-[#171936]">{m.title}</div>
                  <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[11px] font-bold">
                    {m.errorType}
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <div className="text-[11px] font-bold text-rose-600 mb-1">Incorrect Code</div>
                    <pre className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 font-mono text-xs overflow-x-auto">
                      {m.incorrectCode}
                    </pre>
                    <p className="text-xs text-rose-700 mt-1.5"><InlineText text={m.whyIncorrect} /></p>
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-emerald-700 mb-1">Corrected Code</div>
                    <pre className="p-3 rounded-xl bg-[#EEFBF3] border border-[#CBEFD8] text-emerald-900 font-mono text-xs overflow-x-auto">
                      {m.correctedCode}
                    </pre>
                    {m.expectedOutput && (
                      <div className="mt-1.5 px-2.5 py-1.5 rounded-lg bg-[#19163B] text-emerald-300 font-mono text-[11px] whitespace-pre-wrap">
                        Expected Output: {m.expectedOutput}
                      </div>
                    )}
                    <p className="text-xs text-[#4A4969] mt-1.5"><InlineText text={m.explanation} /></p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Extra Info */}
      {hasRich &&
        ((rich!.tipsAndTricks && rich!.tipsAndTricks.length > 0) ||
          (rich!.warningsAndLimitations && rich!.warningsAndLimitations.length > 0) ||
          (rich!.performanceNotes && rich!.performanceNotes.length > 0)) && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {rich!.tipsAndTricks && rich!.tipsAndTricks.length > 0 && (
              <div className="rounded-2xl p-5 space-y-2 bg-[#F5F0FF] border border-[#E2D6FF] shadow-card">
                <div className="text-xs font-extrabold uppercase text-[#6540D7]">Tips &amp; Tricks</div>
                <ul className="list-disc pl-4 space-y-1 text-xs text-[#4A4969]">
                  {rich!.tipsAndTricks.map((t, i) => (
                    <li key={i}><InlineText text={t} /></li>
                  ))}
                </ul>
              </div>
            )}
            {rich!.warningsAndLimitations && rich!.warningsAndLimitations.length > 0 && (
              <div className="rounded-2xl p-5 space-y-2 bg-[#FFF8EC] border border-[#F6DFB8] shadow-card">
                <div className="text-xs font-extrabold uppercase text-amber-700">Warnings &amp; Edge Cases</div>
                <ul className="list-disc pl-4 space-y-1 text-xs text-[#594A2D]">
                  {rich!.warningsAndLimitations.map((w, i) => (
                    <li key={i}><InlineText text={w} /></li>
                  ))}
                </ul>
              </div>
            )}
            {rich!.performanceNotes && rich!.performanceNotes.length > 0 && (
              <div className="rounded-2xl p-5 space-y-2 bg-[#EEFBF3] border border-[#CBEFD8] shadow-card">
                <div className="text-xs font-extrabold uppercase text-emerald-700">Performance &amp; Efficiency</div>
                <ul className="list-disc pl-4 space-y-1 text-xs text-emerald-900">
                  {rich!.performanceNotes.map((p, i) => (
                    <li key={i}><InlineText text={p} /></li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

      {/* 6. Guided Practice Exercises */}
      {hasRich && rich!.exercises.length > 0 && (
        <div id="exercises" className="bloom-card p-6 space-y-4 scroll-mt-24">
          <div>
            <h2 className="text-lg font-extrabold text-[#171936]">Guided Practice Exercises</h2>
            <p className="text-xs text-[#5B5E7B] mt-0.5">
              Attempt each exercise first. Check a Hint if stuck before revealing the solution.
            </p>
          </div>
          <div className="space-y-3">
            {rich!.exercises.map((ex, i) => {
              const revealed = Boolean(revealedExercises[i]);
              const hintVisible = Boolean(revealedHints[i]);
              const selectedMcq = exerciseMcqAnswers[i];
              const fillValue = exerciseFillAnswers[i] || '';
              return (
                <div key={i} className="p-4 rounded-2xl border border-[#EDE6FF] bg-[#FAF8FF] space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-[#EDE5FF] text-[#5B3CC4]">
                        Exercise {i + 1} • {ex.type}
                      </span>
                      {ex.difficulty && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-white border border-[#EDE6FF] text-[#5B5E7B]">
                          {ex.difficulty}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      {ex.hint && (
                        <button
                          type="button"
                          onClick={() => setRevealedHints((p) => ({ ...p, [i]: !p[i] }))}
                          className="text-xs font-bold text-amber-600 hover:underline"
                        >
                          {hintVisible ? 'Hide Hint' : 'Show Hint'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setRevealedExercises((p) => ({ ...p, [i]: !p[i] }))}
                        className="text-xs font-bold text-[#6540D7] hover:underline inline-flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" /> {revealed ? 'Hide Answer' : 'Reveal Answer'}
                      </button>
                    </div>
                  </div>
                  <p className="text-sm font-bold text-[#171936]"><InlineText text={ex.question} /></p>
                  {ex.codeSnippet && (
                    <pre className="p-3 rounded-xl bg-[#19163B] text-white font-mono text-xs overflow-x-auto">
                      {ex.codeSnippet}
                    </pre>
                  )}

                  {ex.options && ex.options.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {ex.options.map((opt, oIdx) => {
                        const chosen = selectedMcq === oIdx;
                        const checked = selectedMcq !== undefined && ex.correctOptionIndex !== undefined;
                        const isRight = ex.correctOptionIndex === oIdx;
                        return (
                          <button
                            key={oIdx}
                            type="button"
                            onClick={() => setExerciseMcqAnswers((p) => ({ ...p, [i]: oIdx }))}
                            className={`text-left px-3 py-2 rounded-xl border text-xs font-medium transition ${
                              chosen
                                ? checked
                                  ? isRight
                                    ? 'bg-[#EEFBF3] border-emerald-400 text-emerald-800 font-bold'
                                    : 'bg-rose-50 border-rose-400 text-rose-700 font-bold'
                                  : 'bg-[#EDE5FF] border-[#7555D9] text-[#171936]'
                                : 'bg-white border-[#EDE6FF] text-[#4A4969] hover:border-[#C5B3FF] hover:text-[#171936]'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {ex.type === 'Fill in the Blank' && (
                    <div className="space-y-2">
                      {ex.codeTemplate && (
                        <pre className="p-3 rounded-xl bg-[#19163B] text-emerald-300 font-mono text-xs overflow-x-auto">
                          {ex.codeTemplate.replace('____', fillValue || '____')}
                        </pre>
                      )}
                      <input
                        type="text"
                        value={fillValue}
                        onChange={(e) => setExerciseFillAnswers((p) => ({ ...p, [i]: e.target.value }))}
                        placeholder="Type the missing Python code for ____..."
                        className="w-full px-3.5 py-2 rounded-xl font-mono text-xs"
                      />
                    </div>
                  )}

                  {ex.type === 'Write Code' && (
                    <button
                      type="button"
                      onClick={() => {
                        setPracticeCode(ex.codeSnippet || `# ${ex.question}\n`);
                        document.getElementById('practice')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="text-xs font-bold text-[#6540D7] hover:underline"
                    >
                      Open in Interactive Compiler ↓
                    </button>
                  )}

                  {hintVisible && ex.hint && (
                    <div className="p-3 rounded-xl bg-[#FFF9E6] border border-[#F7DF9C] text-xs text-[#594A2D]">
                      <strong>Hint:</strong> <InlineText text={ex.hint} />
                    </div>
                  )}

                  {revealed && (
                    <div className="p-3.5 rounded-xl bg-[#EEFBF3] border border-[#CBEFD8] text-xs space-y-1.5">
                      <div className="font-bold text-emerald-800">Answer / Solution:</div>
                      <pre className="font-mono text-emerald-900 whitespace-pre-wrap">{ex.solution}</pre>
                      <div className="text-emerald-800 pt-1">
                        <strong>Explanation:</strong> <InlineText text={ex.explanation} />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 7. Full Interactive Compiler Practice */}
      <div id="practice" className="bloom-card p-6 space-y-4 scroll-mt-24">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-extrabold text-[#171936] text-base flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#7555D9]" /> Interactive Python Practice Compiler
            </h2>
            <p className="text-sm text-[#5B5E7B] mt-1"><InlineText text={lesson.practice_prompt} /></p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setPracticeCode(lesson.practice_starter_code)}
              className="px-3 py-1.5 rounded-xl bg-[#FAF8FF] border border-[#EDE6FF] text-xs font-semibold text-[#5B5E7B] hover:text-[#171936] inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
            <button
              onClick={() => setShowSolution((s) => !s)}
              className="px-3 py-1.5 rounded-xl bg-[#F5F0FF] border border-[#E2D6FF] text-xs font-bold text-[#5B3CC4] hover:bg-[#EAE0FF] inline-flex items-center gap-1"
            >
              <Eye className="w-3.5 h-3.5" /> {showSolution ? 'Hide' : 'Solution'}
            </button>
            <button
              onClick={() => handleRunCode(practiceCode)}
              disabled={running}
              className="bloom-btn-primary px-4 py-1.5 text-xs inline-flex items-center gap-1.5"
            >
              <Play className="w-3.5 h-3.5 fill-white" /> {running ? 'Running...' : 'Run Python'}
            </button>
          </div>
        </div>

        <PythonEditor value={practiceCode} onChange={setPracticeCode} height="210px" />

        {/\binput\s*\(/.test(practiceCode) && (
          <div className="p-3 rounded-xl bg-[#FAF8FF] border border-[#E2D6FF] space-y-1">
            <label className="block text-[11px] font-bold text-[#5E3AC4]">
              Program Input (optional upfront stdin — one line per input(), or leave blank for interactive prompt):
            </label>
            <textarea
              value={practiceStdin}
              onChange={(e) => setPracticeStdin(e.target.value)}
              rows={2}
              placeholder={'Vedanti\n21'}
              className="w-full rounded-lg border border-[#DFD2FF] bg-white px-3 py-1.5 font-mono text-xs text-[#171936]"
            />
          </div>
        )}

        {showSolution && (
          <div className="p-3.5 rounded-xl bg-[#F5F0FF] border border-[#E2D6FF] text-xs">
            <div className="font-bold text-[#5B3CC4] mb-1.5">Reference Solution:</div>
            <pre className="font-mono text-[#171936] whitespace-pre-wrap">{lesson.practice_solution}</pre>
          </div>
        )}

        {execError && (
          <div className="p-3.5 rounded-xl bg-[#FFF8EC] border border-[#F6DFB8] text-amber-800 text-xs flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <span>{execError}</span>
          </div>
        )}

        {execOutput && (
          <div className="rounded-xl bg-[#19163B] text-white p-4 font-mono text-xs space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="text-[#B6AFD8] text-[10px] uppercase font-bold">Actual Sandbox Output</div>
              {pyRunner.waitingForInput && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-sans font-bold animate-pulse">
                  Waiting for input()
                </span>
              )}
            </div>
            {execOutput.stdout && <pre className="text-emerald-300 whitespace-pre-wrap">{execOutput.stdout}</pre>}
            {execOutput.stderr && <pre className="text-rose-300 whitespace-pre-wrap">{execOutput.stderr}</pre>}
            {!execOutput.stdout && !execOutput.stderr && !pyRunner.running && (
              <div className="text-[#B6AFD8]">(Program produced no output)</div>
            )}
            {pyRunner.waitingForInput && (
              <form onSubmit={handleSendInteractiveStdin} className="flex gap-2 pt-1">
                <input
                  type="text"
                  autoFocus
                  value={liveStdinLine}
                  onChange={(e) => setLiveStdinLine(e.target.value)}
                  placeholder="Enter input value & press Enter..."
                  className="flex-1 px-3 py-1.5 rounded-lg bg-white text-[#171936] text-xs font-mono"
                />
                <button type="submit" className="bloom-btn-primary px-4 py-1.5 text-xs">
                  Send
                </button>
              </form>
            )}
          </div>
        )}
      </div>

      {/* 8. Short Quiz */}
      {quiz && (
        <div id="quiz" className="bloom-card p-6 space-y-4 scroll-mt-24">
          <div>
            <h2 className="font-extrabold text-[#171936] text-base">{quiz.title}</h2>
            <p className="text-xs text-[#5B5E7B]">Pass with {quiz.pass_percentage}%+ to earn +{quiz.xp_reward} XP</p>
          </div>

          <div className="space-y-4">
            {quiz.questions.map((q, qIdx) => (
              <div key={q.id} className="p-4 rounded-2xl bg-[#FAF8FF] border border-[#EDE6FF] space-y-2.5">
                <div className="font-bold text-sm text-[#171936]">
                  {qIdx + 1}. {q.prompt}
                </div>
                {q.code_snippet && (
                  <pre className="p-3 rounded-xl bg-[#19163B] text-white font-mono text-xs overflow-x-auto">
                    {q.code_snippet}
                  </pre>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, oIdx) => {
                    const selected = answers[qIdx] === oIdx;
                    return (
                      <button
                        key={oIdx}
                        type="button"
                        onClick={() => setAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                        className={`text-left px-3.5 py-2.5 rounded-xl border text-xs font-medium transition ${
                          selected
                            ? 'bg-[#EDE5FF] border-[#7555D9] text-[#171936] font-bold shadow-sm'
                            : 'bg-white border-[#EDE6FF] text-[#4A4969] hover:border-[#C5B3FF] hover:text-[#171936]'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {quizResult?.breakdown[qIdx] && (
                  <div
                    className={`text-xs p-2.5 rounded-lg border ${
                      quizResult.breakdown[qIdx].isCorrect
                        ? 'bg-[#EEFBF3] border-[#CBEFD8] text-emerald-800'
                        : 'bg-rose-50 border-rose-200 text-rose-700'
                    }`}
                  >
                    {quizResult.breakdown[qIdx].isCorrect ? 'Correct! ' : 'Incorrect. '}
                    {quizResult.breakdown[qIdx].explanation}
                  </div>
                )}
              </div>
            ))}
          </div>

          {quizError && <div className="text-xs text-rose-600 font-semibold">{quizError}</div>}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button onClick={handleSubmitQuiz} className="bloom-btn-primary px-5 py-2.5 text-sm">
              Submit Quiz
            </button>
            {quizResult && (
              <div className="text-sm font-bold text-[#171936]">
                Score: {quizResult.score}/{quizResult.totalQuestions} ({quizResult.percentage}%) —{' '}
                <span className={quizResult.passed ? 'text-emerald-600' : 'text-rose-600'}>
                  {quizResult.passed ? `Passed! (+${quizResult.xpAwarded} XP)` : 'Try again'}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 9. Key Points Quick Revision Summary */}
      <div id="revision" className="bloom-hero-gradient rounded-2xl border border-[#E5DBFF] p-6 scroll-mt-24 space-y-4 shadow-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2 flex-1">
            <h2 className="text-base font-extrabold text-[#171936] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#7555D9]" /> Topic Summary &amp; Quick Revision
            </h2>
            <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-[#4A4969]">
              {hasRich && rich!.summary?.revisionNotes && rich!.summary.revisionNotes.length > 0
                ? rich!.summary.revisionNotes.map((rn, i) => <li key={i}><InlineText text={rn} /></li>)
                : hasRich && rich!.bestPractices.length > 0
                  ? rich!.bestPractices.slice(0, 4).map((bp, i) => <li key={i}><InlineText text={bp} /></li>)
                  : lesson.step_by_step.slice(0, 4).map((s, i) => <li key={i}>{s}</li>)}
            </ul>
          </div>
          <CodeBloomMascot
            expression={isCompleted ? 'celebrating' : 'encouraging'}
            size="sm"
            message={isCompleted ? 'Great job! Ready for the next topic?' : 'Try editing and running the code above!'}
          />
        </div>

        {hasRich && rich!.summary && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#DFD2FF]">
            {rich!.summary.keyDefinitions && rich!.summary.keyDefinitions.length > 0 && (
              <div className="p-3.5 rounded-xl bg-white/85 border border-[#E5DBFF] text-xs text-[#4A4969] space-y-1.5">
                <div className="font-bold text-[#6540D7]">Key Definitions</div>
                {rich!.summary.keyDefinitions.map((kd, i) => (
                  <div key={i}>
                    <strong className="text-[#171936]">{kd.term}:</strong> <InlineText text={kd.definition} />
                  </div>
                ))}
              </div>
            )}
            {rich!.summary.keySyntax && rich!.summary.keySyntax.length > 0 && (
              <div className="p-3.5 rounded-xl bg-[#19163B] text-emerald-300 font-mono text-xs space-y-1">
                <div className="font-sans font-bold text-[#B6AFD8] text-[11px] uppercase">Key Syntax Cheat Sheet</div>
                {rich!.summary.keySyntax.map((ks, i) => (
                  <div key={i}>{ks}</div>
                ))}
              </div>
            )}
          </div>
        )}
        {hasRich && rich!.summary?.mainConcepts && rich!.summary.mainConcepts.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-[11px] font-bold text-[#5E3AC4]">Main Concepts Covered:</span>
            {rich!.summary.mainConcepts.map((mc, i) => (
              <span key={i} className="px-2.5 py-1 rounded-full bg-white border border-[#E2D6FF] text-[11px] font-semibold text-[#171936]">
                {mc}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Completion & Prev/Next Bar */}
      {completeBanner && (
        <div className="p-4 rounded-2xl bg-[#EEFBF3] border border-[#CBEFD8] text-emerald-800 font-semibold text-sm">
          {completeBanner}
        </div>
      )}

      {celebrateModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#171936]/55 backdrop-blur-sm p-4">
          <div className="bloom-card max-w-md w-full p-6 text-center space-y-4 relative">
            <button
              onClick={() => setCelebrateModal({ open: false, summary: '' })}
              className="absolute right-4 top-4 text-[#5B5E7B] hover:text-[#171936]"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex justify-center">
              <CodeBloomMascot expression="celebrating" size="lg" />
            </div>
            <h3 className="text-xl font-extrabold text-[#171936]">Topic Completed!</h3>
            <p className="text-sm text-[#5B5E7B]">{celebrateModal.summary}</p>
            <div className="flex justify-center gap-3 pt-2">
              <button
                onClick={() => setCelebrateModal({ open: false, summary: '' })}
                className="px-4 py-2 rounded-full bg-[#F5F0FF] border border-[#E2D6FF] text-xs font-bold text-[#5B3CC4]"
              >
                Keep Reviewing
              </button>
              {nextLesson && (
                <button
                  onClick={() => {
                    setCelebrateModal({ open: false, summary: '' });
                    navigate(`/lessons/${nextLesson.slug}`);
                  }}
                  className="bloom-btn-primary px-5 py-2 text-xs inline-flex items-center gap-1"
                >
                  Next Topic <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="bloom-card p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          {prevLesson && (
            <button
              onClick={() => navigate(`/lessons/${prevLesson.slug}`)}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#5B5E7B] hover:text-[#6540D7] transition"
            >
              <ArrowLeft className="w-4 h-4" /> {prevLesson.title}
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleMarkComplete}
            disabled={completing}
            className={`px-5 py-2.5 rounded-full text-sm font-bold inline-flex items-center gap-2 transition ${
              isCompleted
                ? 'bg-[#EEFBF3] border border-[#CBEFD8] text-emerald-700 hover:bg-[#E2F6EA]'
                : 'bg-gradient-to-r from-emerald-500 to-green-600 hover:opacity-95 text-white shadow-sm'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{isCompleted ? 'Completed (Save Practice)' : completing ? 'Saving...' : `Complete Lesson (+${lesson.xp_reward} XP)`}</span>
          </button>

          {nextLesson && (
            <button
              onClick={() => navigate(`/lessons/${nextLesson.slug}`)}
              className="bloom-btn-primary px-4 py-2.5 text-sm inline-flex items-center gap-1.5"
            >
              <span>Next Lesson</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
