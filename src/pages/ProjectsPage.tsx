import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Award,
  BarChart3,
  Bot,
  Calculator,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FolderOpen,
  Gamepad2,
  HelpCircle,
  Play,
  Rocket,
  Send,
  ShieldCheck,
  Sparkles,
  Trophy,
  X,
  XCircle,
} from 'lucide-react';
import { apiRequest, ApiError } from '@/lib/api';
import { useInteractivePython } from '@/lib/useInteractivePython';
import { PythonEditor } from '@/components/PythonEditor';
import { CodeBloomMascot, MascotSvg, type MascotOutfit } from '@/components/Mascot';
import { useAuth } from '@/context/AuthContext';

interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  level: 'beginner' | 'intermediate' | 'advanced' | 'libraries';
  overview: string;
  requirements: string[];
  learning_objectives: string[];
  instructions: string[];
  hints?: string[];
  evaluation_criteria?: string[];
  example_input?: string;
  example_output?: string;
  test_case_labels?: string[];
  real_world_purpose?: string;
  problem_statement?: string;
  milestones?: Array<{ title: string; detail: string }>;
  starter_code: string;
  xp_reward: number;
  estimated_minutes: number;
  submission: {
    submitted_code: string;
    notes: string;
    status: string;
    verified?: boolean;
    test_results?: Array<{ label: string; passed: boolean; error?: string }>;
    attempts_count?: number;
    ai_feedback: string;
    score: number;
  } | null;
}

type LevelProgressMap = Record<string, { verified: number; total: number; required: number }>;

export const ProjectsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [levelProgress, setLevelProgress] = useState<LevelProgressMap>({});
  const [selected, setSelected] = useState<ProjectItem | null>(null);
  const [levelFilter, setLevelFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'completed' | 'in_progress'>('all');
  const [showAllCards, setShowAllCards] = useState(false);
  const [code, setCode] = useState('');
  const [stdinText, setStdinText] = useState('');
  const [liveStdin, setLiveStdin] = useState('');
  const [checkedMilestones, setCheckedMilestones] = useState<Record<string, boolean>>({});
  const [notes, setNotes] = useState('');
  const [requestAi, setRequestAi] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitOutput, setSubmitOutput] = useState<{ stdout: string; stderr: string } | null>(null);
  const [testResults, setTestResults] = useState<Array<{ label: string; passed: boolean; error?: string }>>([]);
  const [hintLevel, setHintLevel] = useState(0);
  const pyRunner = useInteractivePython('project_test');
  const running = pyRunner.running;
  const runOutput =
    pyRunner.stdout || pyRunner.stderr || pyRunner.running
      ? { stdout: pyRunner.stdout, stderr: pyRunner.stderr }
      : submitOutput;
  const [celebrationModal, setCelebrationModal] = useState<{
    title: string;
    xpAwarded: number;
    certificateCode?: string;
  } | null>(null);
  const [statusMsg, setStatusMsg] = useState('');
  const [errMsg, setErrMsg] = useState('');

  const userOutfit: MascotOutfit =
    user?.active_mascot && ['coder', 'scientist', 'explorer', 'master'].includes(user.active_mascot)
      ? (user.active_mascot as MascotOutfit)
      : 'default';

  const loadProjects = async () => {
    const res = await apiRequest<{ projects: ProjectItem[]; levelProgress: LevelProgressMap }>('/projects');
    setProjects(res.projects);
    setLevelProgress(res.levelProgress || {});
    const slugParam = searchParams.get('slug');
    const target = (slugParam ? res.projects.find((p) => p.slug === slugParam) : null) || res.projects[0];
    if (!selected && target) pickProject(target);
  };

  useEffect(() => {
    void loadProjects();
  }, []);

  useEffect(() => {
    const slugParam = searchParams.get('slug');
    if (slugParam && projects.length > 0) {
      const target = projects.find((p) => p.slug === slugParam);
      if (target && target.id !== selected?.id) {
        pickProject(target);
      }
    }
  }, [searchParams, projects]);

  const pickProject = (p: ProjectItem) => {
    setSelected(p);
    setCode(p.submission?.submitted_code || p.starter_code);
    setStdinText('');
    setLiveStdin('');
    setNotes(p.submission?.notes || '');
    setSubmitOutput(null);
    pyRunner.reset();
    setTestResults(p.submission?.test_results || []);
    setHintLevel(0);
    setStatusMsg('');
    setErrMsg('');
  };

  const handleRun = async () => {
    setErrMsg('');
    setSubmitOutput(null);
    setLiveStdin('');
    await pyRunner.run(code, stdinText, 'project_test');
  };

  const handleSendLiveInput = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pyRunner.waitingForInput) return;
    const val = liveStdin;
    setLiveStdin('');
    await pyRunner.sendInput(val);
  };

  const handleSubmit = async () => {
    if (!selected) return;
    setSubmitting(true);
    setStatusMsg('');
    setErrMsg('');
    pyRunner.reset();
    try {
      const res = await apiRequest<{
        verified: boolean;
        stdout: string;
        stderr: string;
        testResults?: Array<{ label: string; passed: boolean; error?: string }>;
        xpAwarded: number;
        aiStatusNote?: string;
        certificateIssued?: { issued: boolean; certificateCode?: string };
        submission: ProjectItem['submission'];
      }>(`/projects/${selected.id}/submit`, {
        method: 'POST',
        body: JSON.stringify({ code, notes, requestAiFeedback: requestAi }),
      });
      setSubmitOutput({ stdout: res.stdout, stderr: res.stderr });
      setTestResults(res.testResults || []);
      if (res.verified) {
        setStatusMsg(
          `Project verified & completed! ${res.xpAwarded > 0 ? `+${res.xpAwarded} XP awarded.` : 'Submission updated.'}${
            res.certificateIssued?.issued ? ` Certificate unlocked: ${res.certificateIssued.certificateCode}!` : ''
          }${res.aiStatusNote ? ` (AI note: ${res.aiStatusNote})` : ''}`
        );
        setCelebrationModal({
          title: selected.title,
          xpAwarded: res.xpAwarded,
          certificateCode: res.certificateIssued?.issued ? res.certificateIssued.certificateCode : undefined,
        });
      } else {
        setErrMsg(
          res.stderr ||
            'One or more automated project tests failed. Review the test results below and update your Python code before re-submitting.'
        );
      }
      await loadProjects();
      setSelected((prev) => (prev ? { ...prev, submission: res.submission } : prev));
    } catch (e) {
      setErrMsg(e instanceof ApiError ? e.message : 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const levelFiltered = levelFilter === 'all' ? projects : projects.filter((p) => p.level === levelFilter);
  const visible = levelFiltered.filter((p) => {
    if (statusFilter === 'completed') return Boolean(p.submission?.verified);
    if (statusFilter === 'in_progress') return !p.submission?.verified;
    return true;
  });

  const selectedIdx = selected ? visible.findIndex((p) => p.id === selected.id) : -1;
  const totalVerified = projects.filter((p) => p.submission?.verified).length;
  const totalInProgress = projects.length - totalVerified;
  const cardsToShow = showAllCards ? visible : visible.slice(0, 6);

  useEffect(() => {
    if (visible.length > 0 && (!selected || !visible.some((p) => p.id === selected.id))) {
      pickProject(visible[0]);
    }
  }, [levelFilter, statusFilter]);

  return (
    <div className="space-y-5 min-w-0">
      {/* Reference Panel 4 Hero Banner */}
      <div className="bloom-hero-gradient rounded-3xl border border-[#E5DBFF] shadow-card px-6 py-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 relative overflow-hidden">
        <div className="flex items-center gap-4 z-10">
          <div className="w-16 h-16 rounded-2xl bg-[#FFF6DC] border border-[#F5DDA0] flex items-center justify-center shrink-0 shadow-sm">
            <FolderOpen className="w-9 h-9 text-amber-500" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#171936] tracking-tight">
              My Projects
            </h1>
            <p className="text-sm text-[#524E78] font-medium mt-0.5">
              Build, save and showcase your Python projects! Verify 5/10 per level to earn Certificates.
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => document.getElementById('project-workbench')?.scrollIntoView({ behavior: 'smooth' })}
                className="bloom-btn-primary px-4 py-1.5 text-xs inline-flex items-center gap-1.5"
              >
                + New Project
              </button>
              <span className="px-3 py-1 rounded-full bg-white/85 border border-[#DFD2FF] text-xs font-bold text-[#6540D7]">
                {totalVerified} / {projects.length} Verified
              </span>
            </div>
          </div>
        </div>

        <div className="shrink-0 z-10">
          <MascotSvg expression="visualizer" outfit={userOutfit} className="w-28 h-32 sm:w-32 sm:h-36 mascot-float" />
        </div>
      </div>

      {/* Filter Tabs Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: `All Projects (${projects.length})` },
            { id: 'completed', label: `Completed (${totalVerified})` },
            { id: 'in_progress', label: `In Progress (${totalInProgress})` },
          ].map((tabItem) => (
            <button
              key={tabItem.id}
              type="button"
              onClick={() => setStatusFilter(tabItem.id as typeof statusFilter)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition ${
                statusFilter === tabItem.id
                  ? 'bg-gradient-to-r from-[#8B65F8] to-[#6540D7] text-white shadow-sm'
                  : 'bg-white border border-[#E5DBFF] text-[#5B5E7B] hover:border-[#8B65F8] hover:text-[#171936]'
              }`}
            >
              {tabItem.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: 'All Levels' },
            { id: 'beginner', label: 'Beginner' },
            { id: 'intermediate', label: 'Intermediate' },
            { id: 'advanced', label: 'Advanced' },
            { id: 'libraries', label: 'Libraries' },
          ].map((lvl) => (
            <button
              key={lvl.id}
              type="button"
              onClick={() => setLevelFilter(lvl.id)}
              className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${
                levelFilter === lvl.id
                  ? 'bg-[#EDE5FF] text-[#5B3CC4] border border-[#C9B7FF]'
                  : 'bg-white border border-[#EDE6FF] text-[#6E6B8F] hover:text-[#171936]'
              }`}
            >
              {lvl.label}
            </button>
          ))}
        </div>
      </div>

      {/* Reference Panel 4: Split Showcase (Cards Left + Your Stats & Keep Going Right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-8 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {cardsToShow.map((p, idx) => {
              const isSelected = selected?.id === p.id;
              const isDone = Boolean(p.submission?.verified);
              const iconTone =
                idx % 3 === 0
                  ? 'bg-[#E8F1FF] text-blue-600'
                  : idx % 3 === 1
                    ? 'bg-[#EDE5FF] text-[#6540D7]'
                    : 'bg-[#FFF3DC] text-amber-600';
              const IconComp = idx % 3 === 0 ? Calculator : idx % 3 === 1 ? Gamepad2 : BarChart3;

              return (
                <div
                  key={p.id}
                  className={`bloom-card p-4 flex flex-col justify-between gap-3 transition ${
                    isSelected ? 'ring-2 ring-[#7555D9]' : 'hover:shadow-card-hover'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${iconTone}`}>
                        <IconComp className="w-5 h-5" />
                      </div>
                      {isDone ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-[#F5F0FF] text-[#6540D7] text-[10px] font-bold capitalize">
                          {p.level}
                        </span>
                      )}
                    </div>

                    <h3 className="font-extrabold text-sm text-[#171936] truncate">{p.title}</h3>
                    <p className="text-[11.5px] text-[#5B5E7B] mt-1 line-clamp-2">{p.overview}</p>

                    <div className="mt-2.5 flex items-center gap-1.5 text-[11px] font-bold">
                      {isDone ? (
                        <span className="text-emerald-600 inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Completed
                        </span>
                      ) : p.submission ? (
                        <span className="text-blue-600 inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> In Progress
                        </span>
                      ) : (
                        <span className="text-amber-600">+{p.xp_reward} XP Reward</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-[#F2ECFF]">
                    <button
                      type="button"
                      onClick={() => {
                        pickProject(p);
                        document.getElementById('project-workbench')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="flex-1 px-2.5 py-1.5 rounded-xl bg-[#F5F0FF] hover:bg-[#EAE0FF] text-[#5B3CC4] text-[11px] font-bold transition"
                    >
                      View Code
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        pickProject(p);
                        document.getElementById('project-workbench')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="flex-1 bloom-btn-primary px-2.5 py-1.5 text-[11px]"
                    >
                      {isDone ? 'Open' : 'Continue'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {visible.length > 6 && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setShowAllCards((v) => !v)}
                className="px-4 py-1.5 rounded-full bg-white border border-[#E5DBFF] text-xs font-bold text-[#6540D7] hover:bg-[#F5F0FF] transition"
              >
                {showAllCards ? 'Show Fewer Projects' : `Show All ${visible.length} Projects`}
              </button>
            </div>
          )}
        </div>

        {/* Right Summary Column matching Panel 4 */}
        <div className="xl:col-span-4 space-y-4">
          <div className="bloom-card p-5 space-y-4">
            <h2 className="text-sm font-extrabold text-[#171936] flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#7555D9]" /> Your Stats
            </h2>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2.5 rounded-2xl bg-[#FAF8FF] border border-[#EDE6FF]">
                <div className="text-xl font-black text-[#171936]">{projects.length}</div>
                <div className="text-[10.5px] font-semibold text-[#5B5E7B]">Total</div>
              </div>
              <div className="p-2.5 rounded-2xl bg-[#EEFBF3] border border-[#CBEFD8]">
                <div className="text-xl font-black text-emerald-700">{totalVerified}</div>
                <div className="text-[10.5px] font-semibold text-emerald-700">Completed</div>
              </div>
              <div className="p-2.5 rounded-2xl bg-[#F0F5FF] border border-[#D5E2FF]">
                <div className="text-xl font-black text-blue-700">{totalInProgress}</div>
                <div className="text-[10.5px] font-semibold text-blue-700">Remaining</div>
              </div>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-[#F2ECFF]">
              {(['beginner', 'intermediate', 'advanced', 'libraries'] as const).map((lvl) => {
                const stat = levelProgress[lvl] || { verified: 0, total: 10, required: 5 };
                const pct = Math.min(100, Math.round((stat.verified / stat.required) * 100));
                const met = stat.verified >= stat.required;
                return (
                  <div key={lvl} className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span className="capitalize text-[#171936]">
                        {lvl === 'libraries' ? 'Python Libraries' : lvl} Certificate
                      </span>
                      <span className={met ? 'text-emerald-600 inline-flex items-center gap-1' : 'text-[#6540D7]'}>
                        {met && <ShieldCheck className="w-3.5 h-3.5" />}
                        {stat.verified}/{stat.total} (min {stat.required})
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#EDE5FF] overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          met ? 'bg-gradient-to-r from-emerald-400 to-emerald-600' : 'bg-gradient-to-r from-[#8B65F8] to-[#6540D7]'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bloom-hero-gradient rounded-2xl border border-[#E5DBFF] p-5 flex items-center justify-between gap-3 shadow-card">
            <div className="w-11 h-11 rounded-2xl bg-[#FFF6DC] border border-[#F5DDA0] flex items-center justify-center shrink-0">
              <Trophy className="w-6 h-6 text-amber-500" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-extrabold text-sm text-[#171936]">Keep Going!</div>
              <p className="text-[11px] text-[#524E78] leading-snug mt-0.5">
                You&apos;re a great developer! Verify 5/10 projects per level to unlock certificates.
              </p>
            </div>
            <Rocket className="w-6 h-6 text-[#6540D7] shrink-0" />
          </div>
        </div>
      </div>

      {/* Complete Visible Project Progress & Quick Switcher Navigation Bar */}
      {visible.length > 0 && (
        <div data-testid="projects-progress-nav" className="bloom-card p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#171936]">
              <span className="px-3 py-1 rounded-full bg-[#EDE5FF] text-[#6540D7]">
                {selectedIdx >= 0 ? `Project ${selectedIdx + 1} of ${visible.length}` : `${visible.length} Projects`}
              </span>
              <span className="text-[#5B5E7B]">
                • Overall Verified: {totalVerified}/{projects.length}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={selectedIdx <= 0}
                onClick={() => selectedIdx > 0 && pickProject(visible[selectedIdx - 1])}
                className="px-3 py-1.5 rounded-xl bg-white border border-[#E5DBFF] text-xs font-bold text-[#171936] hover:bg-[#F5F0FF] inline-flex items-center gap-1 disabled:opacity-40 transition"
              >
                <ChevronLeft className="w-3.5 h-3.5" /> Prev
              </button>
              <button
                type="button"
                disabled={selectedIdx < 0 || selectedIdx >= visible.length - 1}
                onClick={() => selectedIdx >= 0 && selectedIdx < visible.length - 1 && pickProject(visible[selectedIdx + 1])}
                className="px-3 py-1.5 rounded-xl bg-white border border-[#E5DBFF] text-xs font-bold text-[#171936] hover:bg-[#F5F0FF] inline-flex items-center gap-1 disabled:opacity-40 transition"
              >
                Next <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {visible.map((p, idx) => {
              const isCurrent = selected?.id === p.id;
              const isVerified = Boolean(p.submission?.verified);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => pickProject(p)}
                  title={p.title}
                  className={`min-w-[32px] h-8 px-2 rounded-lg text-xs font-bold inline-flex items-center justify-center border transition ${
                    isCurrent
                      ? 'bg-gradient-to-r from-[#8B65F8] to-[#6540D7] text-white border-transparent shadow-sm'
                      : isVerified
                        ? 'bg-[#E2F6EA] text-emerald-700 border-emerald-300'
                        : 'bg-[#FAF8FF] text-[#5B5E7B] border-[#E5DBFF] hover:border-[#8B65F8] hover:text-[#171936]'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Interactive Project IDE & Verification Workbench */}
      <div id="project-workbench" className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start min-w-0 scroll-mt-24">
        <div className="lg:col-span-4 min-w-0 space-y-2.5 max-h-[680px] overflow-y-auto pr-1">
          {visible.map((p) => (
            <button
              key={p.id}
              onClick={() => pickProject(p)}
              className={`w-full text-left p-4 rounded-2xl border transition ${
                selected?.id === p.id
                  ? 'bg-[#F5F0FF] border-[#7555D9] shadow-card'
                  : 'bg-white border-[#EDE6FF] hover:border-[#C5B3FF]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-bold uppercase bg-[#EDE5FF] text-[#6540D7]">
                  {p.level}
                </span>
                {p.submission?.verified ? (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
                    <CheckCircle2 className="w-4 h-4" /> Verified
                  </span>
                ) : (
                  <span className="text-xs font-bold text-[#6540D7]">+{p.xp_reward} XP</span>
                )}
              </div>
              <div className="font-extrabold text-sm text-[#171936] mt-2">{p.title}</div>
              <div className="text-xs text-[#5B5E7B] mt-0.5 line-clamp-2">{p.overview}</div>
            </button>
          ))}
        </div>

        {selected && (
          <div className="lg:col-span-8 lg:sticky lg:top-20 min-w-0 bloom-card p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-xl font-black text-[#171936]">{selected.title}</h2>
                <p className="text-sm text-[#5B5E7B] mt-1">{selected.overview}</p>
                {selected.learning_objectives.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 mt-2">
                    <span className="text-[11px] font-bold text-[#5E3AC4] mr-1">Concepts Used:</span>
                    {selected.learning_objectives.map((concept, cIdx) => (
                      <span
                        key={cIdx}
                        className="px-2.5 py-0.5 rounded-full bg-[#EDE5FF] text-[#5E3AC4] text-[11px] font-bold"
                      >
                        {concept}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <span className="text-xs text-[#5B5E7B] flex items-center gap-1 font-semibold">
                <Clock className="w-3.5 h-3.5 text-[#7555D9]" /> ~{selected.estimated_minutes} mins
              </span>
            </div>

            {(selected.real_world_purpose || selected.problem_statement) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {selected.real_world_purpose && (
                  <div className="p-3.5 rounded-2xl bg-[#EEFBF3] border border-[#CBEFD8] text-[#171936]">
                    <div className="font-extrabold text-emerald-800 mb-1">Real-World Purpose</div>
                    <p className="text-emerald-950/90 leading-relaxed">{selected.real_world_purpose}</p>
                  </div>
                )}
                {selected.problem_statement && (
                  <div className="p-3.5 rounded-2xl bg-[#F5F0FF] border border-[#E2D6FF] text-[#171936]">
                    <div className="font-extrabold text-[#5E3AC4] mb-1">Problem Statement</div>
                    <p className="text-[#383654] leading-relaxed">{selected.problem_statement}</p>
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-[#FAF8FF] border border-[#EDE6FF]">
                <div className="font-extrabold text-[#6540D7] mb-1.5">Requirements</div>
                <ul className="list-disc pl-4 space-y-1 text-[#4A4969]">
                  {selected.requirements.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#FAF8FF] border border-[#EDE6FF]">
                <div className="font-extrabold text-[#6540D7] mb-1.5">Step-by-Step Instructions</div>
                <ol className="list-decimal pl-4 space-y-1 text-[#4A4969]">
                  {selected.instructions.map((ins, i) => (
                    <li key={i}>{ins}</li>
                  ))}
                </ol>
              </div>
            </div>

            {selected.milestones && selected.milestones.length > 0 && (
              <div className="p-4 rounded-2xl bg-[#FAF8FF] border border-[#EDE6FF] space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-extrabold text-[#171936]">Development Milestones &amp; Completion Checklist</span>
                  <span className="text-[11px] font-bold text-[#6540D7]">
                    {selected.milestones.filter((_, mIdx) => checkedMilestones[`${selected.id}-${mIdx}`] || Boolean(selected.submission?.verified)).length}/{selected.milestones.length} Checked
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {selected.milestones.map((ms, mIdx) => {
                    const key = `${selected.id}-${mIdx}`;
                    const done = Boolean(checkedMilestones[key] || selected.submission?.verified);
                    return (
                      <label
                        key={key}
                        className={`flex items-start gap-2.5 p-2.5 rounded-xl border cursor-pointer transition ${
                          done
                            ? 'bg-[#EEFBF3] border-[#CBEFD8] text-emerald-900'
                            : 'bg-white border-[#EDE6FF] text-[#383654] hover:border-[#8B65F8]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={done}
                          onChange={() =>
                            setCheckedMilestones((prev) => ({ ...prev, [key]: !prev[key] }))
                          }
                          className="mt-0.5 rounded text-[#6540D7]"
                        />
                        <div className="min-w-0">
                          <div className="font-bold text-[#171936]">{ms.title}</div>
                          <div className="text-[11px] opacity-85 mt-0.5">{ms.detail}</div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {selected.example_input && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                <div className="p-3 rounded-xl bg-[#19163B] text-white">
                  <div className="text-[10px] font-bold uppercase text-[#B6AFD8]">Sample Input / Call</div>
                  <div className="mt-1">{selected.example_input}</div>
                </div>
                <div className="p-3 rounded-xl bg-[#EEFBF3] border border-[#CBEFD8] text-emerald-900">
                  <div className="text-[10px] font-bold uppercase text-emerald-700">Expected Output</div>
                  <div className="mt-1">{selected.example_output}</div>
                </div>
              </div>
            )}

            {selected.hints && selected.hints.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setHintLevel((h) => Math.min(selected.hints!.length, h + 1))}
                    disabled={hintLevel >= selected.hints.length}
                    className="px-3 py-1.5 rounded-xl bg-[#F5F0FF] border border-[#E2D6FF] text-xs font-bold text-[#6540D7] hover:bg-[#EAE0FF] inline-flex items-center gap-1.5 disabled:opacity-50 transition"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    {hintLevel === 0
                      ? 'Reveal Hint 1'
                      : hintLevel < selected.hints.length
                        ? `Reveal Next Hint (${hintLevel}/${selected.hints.length})`
                        : 'All Hints Revealed'}
                  </button>
                  {selected.test_case_labels && selected.test_case_labels.length > 0 && (
                    <span className="text-[11px] font-bold text-[#6540D7]">
                      {selected.test_case_labels.length} Automated Tests on Submit
                    </span>
                  )}
                </div>
                {hintLevel > 0 && (
                  <div className="p-3.5 rounded-2xl bg-[#FFF9E6] border border-[#F7DF9C] space-y-1.5 text-xs text-[#594A2D]">
                    {selected.hints.slice(0, hintLevel).map((hint, idx) => (
                      <div key={idx}>
                        <strong className="text-[#171936]">Hint {idx + 1}:</strong> {hint}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <PythonEditor value={code} onChange={setCode} height="250px" />

            {/\binput\s*\(/.test(code) && (
              <div className="p-3 rounded-xl bg-[#FAF8FF] border border-[#E2D6FF] space-y-1">
                <label className="block text-[11px] font-bold text-[#5E3AC4]">
                  Optional Upfront Program Input (one value per line, or leave blank for interactive input()):
                </label>
                <textarea
                  value={stdinText}
                  onChange={(e) => setStdinText(e.target.value)}
                  rows={2}
                  placeholder={'Enter values for input() calls...'}
                  className="w-full rounded-lg border border-[#DFD2FF] bg-white px-3 py-1.5 font-mono text-xs text-[#171936]"
                />
              </div>
            )}

            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional implementation notes..."
              className="w-full px-3.5 py-2 rounded-xl text-xs"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#171936] cursor-pointer">
                <input
                  type="checkbox"
                  checked={requestAi}
                  onChange={(e) => setRequestAi(e.target.checked)}
                  className="rounded text-[#7555D9]"
                />
                <Bot className="w-4 h-4 text-[#6540D7]" /> Request AI Tutor Code Review
              </label>

              <div className="flex gap-2">
                <button
                  onClick={handleRun}
                  disabled={running}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 hover:opacity-95 text-white text-xs font-bold inline-flex items-center gap-1.5 transition"
                >
                  <Play className="w-3.5 h-3.5 fill-white" /> {running ? 'Running...' : 'Test Run'}
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="bloom-btn-primary px-5 py-2 text-xs inline-flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" /> {submitting ? 'Verifying & Submitting...' : 'Verify & Submit Project'}
                </button>
              </div>
            </div>

            {errMsg && (
              <div className="p-3 rounded-xl bg-[#FFF8EC] border border-[#F6DFB8] text-amber-800 text-xs flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span>{errMsg}</span>
              </div>
            )}
            {statusMsg && (
              <div className="p-3 rounded-xl bg-[#EEFBF3] border border-[#CBEFD8] text-emerald-800 text-xs font-semibold flex items-center justify-between gap-3">
                <span>{statusMsg}</span>
                <CodeBloomMascot expression="celebrating" size="xs" animate={false} />
              </div>
            )}

            {runOutput && (
              <div className="p-3.5 rounded-xl bg-[#19163B] text-white font-mono text-xs space-y-2 whitespace-pre-wrap">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-sans font-bold uppercase text-[#B6AFD8]">Program Console</span>
                  {pyRunner.waitingForInput && (
                    <span className="text-[10px] font-sans font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 animate-pulse">
                      Waiting for input()
                    </span>
                  )}
                </div>
                {runOutput.stdout}
                {runOutput.stderr && <span className="text-rose-300 block">{runOutput.stderr}</span>}
                {pyRunner.waitingForInput && (
                  <form onSubmit={handleSendLiveInput} className="flex gap-2 pt-1">
                    <input
                      type="text"
                      autoFocus
                      value={liveStdin}
                      onChange={(e) => setLiveStdin(e.target.value)}
                      placeholder="Type input value & press Enter..."
                      className="flex-1 px-3 py-1.5 rounded-lg bg-white text-[#171936] text-xs font-mono"
                    />
                    <button type="submit" className="bloom-btn-primary px-4 py-1.5 text-xs">
                      Send
                    </button>
                  </form>
                )}
              </div>
            )}

            {testResults.length > 0 && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-extrabold text-[#171936]">Automated Verification Tests &amp; Final Evaluation</div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      testResults.every((t) => t.passed)
                        ? 'bg-[#EEFBF3] text-emerald-700 border border-[#CBEFD8]'
                        : 'bg-amber-50 text-amber-800 border border-amber-200'
                    }`}
                  >
                    {testResults.filter((t) => t.passed).length}/{testResults.length} Passed
                  </span>
                </div>
                {testResults.map((tr, i) => (
                  <div
                    key={i}
                    className={`px-3.5 py-2 rounded-xl text-xs flex flex-wrap items-center justify-between gap-2 border ${
                      tr.passed
                        ? 'bg-[#EEFBF3] border-[#CBEFD8] text-emerald-800'
                        : 'bg-rose-50 border-rose-200 text-rose-700'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 font-semibold">
                      {tr.passed ? <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> : <XCircle className="w-4 h-4 text-rose-500 shrink-0" />}
                      {tr.label}
                    </span>
                    {tr.error && <span className="font-mono text-[11px] break-all">{tr.error}</span>}
                  </div>
                ))}

                {selected.evaluation_criteria && selected.evaluation_criteria.length > 0 && (
                  <div className="p-3.5 rounded-2xl bg-[#FAF8FF] border border-[#EDE6FF] text-xs space-y-1.5">
                    <div className="font-extrabold text-[#171936] flex items-center justify-between">
                      <span>Final Evaluation Criteria</span>
                      {typeof selected.submission?.score === 'number' && (
                        <span className="text-[#6540D7] font-black">Score: {selected.submission.score}%</span>
                      )}
                    </div>
                    <ul className="list-disc pl-4 space-y-1 text-[#4A4969]">
                      {selected.evaluation_criteria.map((ec, eIdx) => (
                        <li key={eIdx}>{ec}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {selected.submission?.ai_feedback && (
              <div className="p-4 rounded-2xl bg-[#F5F0FF] border border-[#E2D6FF] text-xs text-[#171936] whitespace-pre-wrap">
                <div className="font-bold text-[#6540D7] mb-1">AI Mentor Feedback</div>
                {selected.submission.ai_feedback}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Celebration Modal */}
      {celebrationModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#171936]/55 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-md rounded-3xl bg-white border-2 border-[#E2D6FF] shadow-2xl overflow-hidden p-7 text-center">
            <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
              {[
                { left: '8%', color: '#8B65F8', delay: '0s' },
                { left: '18%', color: '#F59E0B', delay: '0.4s' },
                { left: '30%', color: '#10B981', delay: '0.9s' },
                { left: '44%', color: '#6540D7', delay: '0.2s' },
                { left: '58%', color: '#EC4899', delay: '0.7s' },
                { left: '70%', color: '#8B65F8', delay: '1.1s' },
                { left: '82%', color: '#F59E0B', delay: '0.5s' },
                { left: '91%', color: '#10B981', delay: '0.8s' },
              ].map((c, idx) => (
                <span
                  key={idx}
                  className="confetti-piece absolute -top-4 w-2.5 h-5 rounded-xs"
                  style={{ left: c.left, backgroundColor: c.color, animationDelay: c.delay }}
                />
              ))}
            </div>

            <button
              onClick={() => setCelebrationModal(null)}
              className="absolute top-4 right-4 z-10 p-1.5 rounded-full hover:bg-[#FAF8FF] text-[#5B5E7B] hover:text-[#171936]"
              aria-label="Close celebration"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="relative z-10 space-y-4">
              <div className="inline-flex items-center gap-2 px-5 py-1.5 rounded-full bg-gradient-to-r from-[#8B65F8] to-[#6540D7] text-white text-xs font-extrabold uppercase tracking-wider shadow-sm">
                <Award className="w-4 h-4 text-amber-300" /> Project Verified &amp; Completed
              </div>

              <div className="flex justify-center">
                <CodeBloomMascot expression="celebrating" size="md" />
              </div>

              <div className="space-y-1">
                <h3 className="text-xl font-extrabold text-[#171936]">{celebrationModal.title}</h3>
                <p className="text-xs text-[#5B5E7B]">
                  Every automated test passed cleanly! Your verified progress counts toward your Certificate goal.
                </p>
              </div>

              <div className="flex flex-wrap justify-center gap-2">
                {celebrationModal.xpAwarded > 0 && (
                  <span className="px-4 py-1.5 rounded-full bg-[#EDE5FF] text-[#6540D7] text-xs font-extrabold inline-flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-[#7555D9]" /> +{celebrationModal.xpAwarded} XP Earned
                  </span>
                )}
                {celebrationModal.certificateCode && (
                  <span className="px-4 py-1.5 rounded-full bg-[#EEFBF3] border border-[#CBEFD8] text-emerald-700 text-xs font-extrabold">
                    Certificate Issued: {celebrationModal.certificateCode}
                  </span>
                )}
              </div>

              <button onClick={() => setCelebrationModal(null)} className="bloom-btn-primary w-full py-2.5 text-sm">
                Continue Building Python
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
