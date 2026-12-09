import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Code2,
  Dna,
  Flame,
  Gauge,
  Play,
  Sparkles,
  Target,
  TrendingUp,
  X,
} from 'lucide-react';
import { apiRequest, ApiError } from '@/lib/api';
import { CodeBloomMascot } from '@/components/Mascot';

interface TopicDetail {
  topic_category: string;
  mastery_score: number;
  quiz_accuracy: number;
  quizzes_attempted: number;
  challenges_solved: number;
  bugs_fixed: number;
  lessons_completed: number;
  total_lessons: number;
  completion_pct: number;
  recommendedLessons: Array<{ slug: string; title: string; completed: boolean }>;
  recommendedChallenges: Array<{ slug: string; title: string; difficulty: string; challenge_type: string }>;
}

interface RecommendationAction {
  id: string;
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'growth';
  topicCategory: string;
  primaryAction: { label: string; kind: 'practice' | 'lesson' | 'challenge' | 'bugs'; target?: string };
  secondaryAction?: { label: string; kind: 'lesson' | 'challenge' | 'bugs'; target?: string };
}

interface DnaResponse {
  topics: Array<{
    topic_category: string;
    lessons_completed: number;
    quizzes_attempted: number;
    quiz_accuracy: number;
    challenges_solved: number;
    bugs_fixed: number;
    mastery_score: number;
  }>;
  topicDetails?: TopicDetail[];
  weeklyTrend?: Array<{
    day: string;
    label: string;
    minutes: number;
    lessonsCompleted: number;
  }>;
  summary: {
    quizAttempts: number;
    quizAccuracy: number;
    accuracyDelta?: number;
    challengeSubmissions: number;
    challengesPassed: number;
    bugsFixed?: number;
    projectsCompleted?: number;
    totalStudySeconds?: number;
    completedLessons: number;
    totalLessons: number;
    activeDays?: number;
    lessonsPerActiveDay?: number;
    currentStreak: number;
    longestStreak: number;
  };
  strongTopics: string[];
  weakTopics: string[];
  recommendation: string;
  recommendations?: RecommendationAction[];
}

interface PracticeSession {
  sessionTitle: string;
  topicCategory: string;
  priorMastery: number;
  questions: Array<{
    id: string;
    source: 'quiz_question' | 'challenge';
    prompt: string;
    codeSnippet: string;
    options: string[];
    topicCategory: string;
  }>;
}

interface PracticeResult {
  score: number;
  totalQuestions: number;
  percentage: number;
  priorMastery: number;
  updatedMastery: number;
  masteryDelta: number;
  xpAwarded: number;
  breakdown: Array<{
    id: string;
    prompt: string;
    isCorrect: boolean;
    correctOptionIndex: number;
    explanation: string;
  }>;
}

export const LearningDNAPage: React.FC = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<DnaResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);

  // Interactive Practice Session state
  const [practiceSession, setPracticeSession] = useState<PracticeSession | null>(null);
  const [practiceAnswers, setPracticeAnswers] = useState<Record<string, number>>({});
  const [practiceStartedAt, setPracticeStartedAt] = useState<number>(0);
  const [practiceSubmitting, setPracticeSubmitting] = useState(false);
  const [practiceLoading, setPracticeLoading] = useState(false);
  const [practiceResult, setPracticeResult] = useState<PracticeResult | null>(null);
  const [practiceErr, setPracticeErr] = useState('');

  const loadDna = useCallback(async () => {
    try {
      const res = await apiRequest<DnaResponse>('/analytics/dna');
      setData(res);
      setSelectedTopic((prev) => {
        if (prev) return prev;
        return res.weakTopics[0] || res.topicDetails?.[0]?.topic_category || null;
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDna();
  }, [loadDna]);

  const startPracticeSession = async (topicCategory: string) => {
    setPracticeLoading(true);
    setPracticeErr('');
    setPracticeResult(null);
    setPracticeAnswers({});
    try {
      const session = await apiRequest<PracticeSession>('/analytics/dna/practice/start', {
        method: 'POST',
        body: JSON.stringify({ topicCategory }),
      });
      setPracticeSession(session);
      setPracticeStartedAt(Date.now());
      setSelectedTopic(topicCategory);
    } catch (err) {
      setPracticeErr(err instanceof ApiError ? err.message : 'Unable to start practice session.');
    } finally {
      setPracticeLoading(false);
    }
  };

  const submitPracticeSession = async () => {
    if (!practiceSession) return;
    setPracticeSubmitting(true);
    setPracticeErr('');
    try {
      const answers = practiceSession.questions.map((q) => ({
        id: q.id,
        source: q.source,
        selectedOptionIndex: practiceAnswers[q.id] ?? -1,
      }));
      const elapsedSec = Math.max(10, Math.round((Date.now() - practiceStartedAt) / 1000));
      const res = await apiRequest<PracticeResult>('/analytics/dna/practice/submit', {
        method: 'POST',
        body: JSON.stringify({
          topicCategory: practiceSession.topicCategory,
          answers,
          timeTakenSeconds: elapsedSec,
        }),
      });
      setPracticeResult(res);
      await loadDna();
    } catch (err) {
      setPracticeErr(err instanceof ApiError ? err.message : 'Failed to submit practice answers.');
    } finally {
      setPracticeSubmitting(false);
    }
  };

  const handleAction = (action: { kind: 'practice' | 'lesson' | 'challenge' | 'bugs'; target?: string }) => {
    if (action.kind === 'practice') {
      void startPracticeSession(action.target || 'basics');
    } else if (action.kind === 'lesson' && action.target) {
      navigate(`/lessons/${action.target}`);
    } else if (action.kind === 'bugs') {
      navigate('/bug-detective');
    } else {
      navigate(action.target ? `/challenges?slug=${action.target}` : '/challenges');
    }
  };

  if (loading) return <div className="bloom-card p-8 text-center text-slate-500">Analyzing your Learning DNA...</div>;
  if (!data) return null;

  const {
    topics,
    topicDetails = [],
    weeklyTrend = [],
    summary,
    strongTopics,
    weakTopics,
    recommendation,
    recommendations = [],
  } = data;

  const studyHours = ((summary.totalStudySeconds || 0) / 3600).toFixed(1);
  const radarTopics =
    topics.length > 0
      ? topics.slice(0, 7).map((t) => ({
          subject: t.topic_category.replace(/_/g, ' '),
          mastery: Math.round(t.mastery_score),
        }))
      : [
          { subject: 'Basics', mastery: Math.min(100, summary.completedLessons * 15) },
          { subject: 'Quizzes', mastery: Math.round(summary.quizAccuracy) },
          { subject: 'Challenges', mastery: Math.min(100, summary.challengesPassed * 20) },
          { subject: 'Debugging', mastery: Math.min(100, (summary.bugsFixed || 0) * 20) },
          { subject: 'Projects', mastery: Math.min(100, (summary.projectsCompleted || 0) * 20) },
        ];

  const activeTopicDetail = topicDetails.find((d) => d.topic_category === selectedTopic) || topicDetails[0] || null;
  const defaultPracticeTopic = weakTopics[0] || topicDetails[0]?.topic_category || 'basics';

  return (
    <div className="space-y-6 min-w-0">
      {/* Hero Banner */}
      <div className="bloom-hero-gradient rounded-3xl p-6 sm:p-7 border border-[#E5DBFF] shadow-card relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div className="space-y-3 flex-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 border border-[#DFD2FF] text-[#6540D7] text-xs font-extrabold uppercase tracking-wider">
              <Dna className="w-3.5 h-3.5" /> Interactive Learning DNA System
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#171936] tracking-tight">
              Personalized Python Mastery &amp; Improvement Hub
            </h1>
            <div className="p-4 rounded-2xl bg-white/90 border border-[#E5DBFF] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
              <div className="flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-[#6540D7] shrink-0 mt-0.5" />
                <p className="text-sm text-[#383654] leading-relaxed font-medium">{recommendation}</p>
              </div>
              <button
                type="button"
                onClick={() => void startPracticeSession(defaultPracticeTopic)}
                disabled={practiceLoading}
                data-testid="dna-hero-practice-btn"
                className="bloom-btn-primary px-4 py-2 text-xs inline-flex items-center gap-1.5 shrink-0"
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                {practiceLoading ? 'Building Session...' : 'Start Recommended Practice'}
              </button>
            </div>
          </div>
          <CodeBloomMascot expression="encouraging" size="md" message="Practice weak areas & watch your DNA grow!" />
        </div>
      </div>

      {practiceErr && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
          {practiceErr}
        </div>
      )}

      {/* Targeted Practice Session Interactive Workspace */}
      {practiceSession && (
        <section
          data-testid="dna-practice-panel"
          className="bloom-card p-6 border-2 border-[#C5B3FF] space-y-5 shadow-card-hover"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0EAFF] pb-3">
            <div>
              <span className="px-2.5 py-0.5 rounded-full bg-[#EDE5FF] text-[#6540D7] text-[10.5px] font-bold uppercase">
                Targeted Practice Session • Baseline Mastery: {practiceSession.priorMastery}%
              </span>
              <h2 className="text-lg font-extrabold text-[#171936] mt-1 capitalize">
                {practiceSession.sessionTitle}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setPracticeSession(null);
                setPracticeResult(null);
              }}
              className="p-1.5 rounded-lg bg-[#FAF8FF] border border-[#EDE6FF] text-[#5B5E7B] hover:text-[#171936]"
              aria-label="Close practice session"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-4">
            {practiceSession.questions.map((q, qIdx) => {
              const fb = practiceResult?.breakdown.find((b) => b.id === q.id);
              return (
                <div key={q.id} className="p-4 rounded-2xl bg-[#FAF8FF] border border-[#EDE6FF] space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-bold text-sm text-[#171936]">
                      {qIdx + 1}. {q.prompt}
                    </div>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#EDE5FF] text-[#6540D7] shrink-0">
                      {q.topicCategory.replace(/_/g, ' ')}
                    </span>
                  </div>
                  {q.codeSnippet && (
                    <pre className="p-3 rounded-xl bg-[#19163B] text-emerald-300 font-mono text-xs overflow-x-auto">
                      {q.codeSnippet}
                    </pre>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, oIdx) => {
                      const chosen = practiceAnswers[q.id] === oIdx;
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          disabled={Boolean(practiceResult)}
                          onClick={() => setPracticeAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                          className={`text-left px-3.5 py-2.5 rounded-xl border text-xs font-medium transition ${
                            chosen
                              ? 'bg-[#EDE5FF] border-[#7555D9] text-[#171936] font-bold shadow-sm'
                              : 'bg-white border-[#EDE6FF] text-[#4A4969] hover:border-[#C5B3FF] hover:text-[#171936]'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {fb && (
                    <div
                      className={`p-3 rounded-xl text-xs border ${
                        fb.isCorrect
                          ? 'bg-[#EEFBF3] border-[#CBEFD8] text-emerald-800'
                          : 'bg-rose-50 border-rose-200 text-rose-700'
                      }`}
                    >
                      <strong>{fb.isCorrect ? 'Correct! ' : 'Needs review: '}</strong>
                      {fb.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {practiceResult ? (
            <div
              data-testid="dna-practice-result"
              className="p-4 rounded-2xl bg-[#EEFBF3] border border-[#CBEFD8] text-emerald-900 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="space-y-0.5">
                <div className="text-sm font-extrabold flex items-center gap-2 text-emerald-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Practice Complete: {practiceResult.score}/{practiceResult.totalQuestions} ({practiceResult.percentage}%)
                  {practiceResult.xpAwarded > 0 && ` • +${practiceResult.xpAwarded} XP`}
                </div>
                <div className="text-xs font-semibold">
                  Topic Mastery updated: {practiceResult.priorMastery}% → {practiceResult.updatedMastery}% (
                  {practiceResult.masteryDelta >= 0 ? `+${practiceResult.masteryDelta}%` : `${practiceResult.masteryDelta}%`})
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPracticeSession(null)}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold transition"
              >
                Done
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-[#5B5E7B] font-medium">
                Answered {Object.keys(practiceAnswers).length} of {practiceSession.questions.length}
              </span>
              <button
                type="button"
                disabled={practiceSubmitting || Object.keys(practiceAnswers).length < practiceSession.questions.length}
                onClick={() => void submitPracticeSession()}
                data-testid="dna-practice-submit-btn"
                className="bloom-btn-primary px-5 py-2.5 text-xs disabled:opacity-50"
              >
                {practiceSubmitting ? 'Updating Learning DNA...' : 'Submit & Update Learning DNA'}
              </button>
            </div>
          )}
        </section>
      )}

      {/* KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bloom-card p-5">
          <div className="text-xs font-bold text-[#5B5E7B]">Lessons Completed</div>
          <div className="text-2xl font-black text-[#171936] mt-1">
            {summary.completedLessons} / {summary.totalLessons}
          </div>
        </div>
        <div className="bloom-card p-5">
          <div className="text-xs font-bold text-[#5B5E7B]">Quiz Accuracy</div>
          <div className="text-2xl font-black text-[#6540D7] mt-1">{summary.quizAccuracy}%</div>
          <div className="text-[11px] text-[#5B5E7B] mt-0.5">
            {summary.quizAttempts} attempt(s)
            {summary.accuracyDelta ? ` (${summary.accuracyDelta > 0 ? '+' : ''}${summary.accuracyDelta}% trend)` : ''}
          </div>
        </div>
        <div className="bloom-card p-5">
          <div className="text-xs font-bold text-[#5B5E7B] flex items-center gap-1">
            <Code2 className="w-3.5 h-3.5 text-emerald-600" /> Coding &amp; Projects
          </div>
          <div className="text-2xl font-black text-emerald-600 mt-1">
            {summary.challengesPassed} + {summary.projectsCompleted || 0}
          </div>
          <div className="text-[11px] text-[#5B5E7B] mt-0.5">
            Challenges + projects ({summary.bugsFixed || 0} bugs fixed)
          </div>
        </div>
        <div className="bloom-card p-5">
          <div className="text-xs font-bold text-[#5B5E7B] flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-blue-600" /> Learning Time
          </div>
          <div className="text-2xl font-black text-blue-600 mt-1">{studyHours} hrs</div>
          <div className="text-[11px] text-[#5B5E7B] mt-0.5">Tracked active study time</div>
        </div>
        <div className="bloom-card p-5">
          <div className="text-xs font-bold text-[#5B5E7B] flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-amber-500" /> Consistency Streak
          </div>
          <div className="text-2xl font-black text-amber-600 mt-1">{summary.currentStreak} days</div>
          <div className="text-[11px] text-[#5B5E7B] mt-0.5">Best streak: {summary.longestStreak} days</div>
        </div>
      </div>

      {/* Personalized Action Plan Cards */}
      {recommendations.length > 0 && (
        <section className="bloom-card p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-extrabold text-[#171936] text-base flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#6540D7]" /> Personalized Action Plan
            </h2>
            <span className="text-xs text-[#5B5E7B]">Driven by your real completion, quiz accuracy, and debugging results</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {recommendations.map((rec) => (
              <div
                key={rec.id}
                className="p-4 rounded-2xl border border-[#EDE6FF] bg-[#FAF8FF] flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      rec.priority === 'high'
                        ? 'bg-[#FFF3DC] text-amber-700'
                        : rec.priority === 'medium'
                          ? 'bg-[#EDE5FF] text-[#6540D7]'
                          : 'bg-[#E2F6EA] text-emerald-700'
                    }`}
                  >
                    {rec.priority === 'high' ? 'Needs Practice' : rec.priority === 'medium' ? 'Skill Boost' : 'Strength Growth'}
                  </span>
                  <h3 className="font-extrabold text-sm text-[#171936] capitalize">{rec.title}</h3>
                  <p className="text-xs text-[#4A4969] leading-relaxed">{rec.description}</p>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleAction(rec.primaryAction)}
                    className="bloom-btn-primary px-3.5 py-1.5 text-xs inline-flex items-center gap-1"
                  >
                    {rec.primaryAction.label} <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  {rec.secondaryAction && (
                    <button
                      type="button"
                      onClick={() => handleAction(rec.secondaryAction!)}
                      className="px-3 py-1.5 rounded-full bg-white border border-[#E5DBFF] text-[#6540D7] text-xs font-bold hover:bg-[#F5F0FF] transition"
                    >
                      {rec.secondaryAction.label}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Charts + Interactive Topic Explorer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 bloom-card p-6">
          <h2 className="font-extrabold text-[#171936] text-base mb-4 flex items-center gap-2">
            <Target className="w-4 h-4 text-[#6540D7]" /> Skill Radar Profile
          </h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarTopics}>
                <PolarGrid stroke="#E6DEFF" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: '#5B5E7B' }} />
                <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#8D89A9' }} />
                <Radar name="Mastery %" dataKey="mastery" stroke="#6540D7" fill="#8B65F8" fillOpacity={0.32} />
                <Tooltip contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E5DBFF', borderRadius: '12px', color: '#171936' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-6 bloom-card p-6">
          <h2 className="font-extrabold text-[#171936] text-base mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#6540D7]" /> Weekly Progress Trend (7 Days)
          </h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFE8FF" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#5B5E7B' }} stroke="#E5DBFF" />
                <YAxis tick={{ fontSize: 11, fill: '#5B5E7B' }} stroke="#E5DBFF" />
                <Tooltip contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E5DBFF', borderRadius: '12px', color: '#171936' }} />
                <Area type="monotone" dataKey="minutes" name="Study Minutes" stroke="#7555D9" fill="#8B65F8" fillOpacity={0.22} strokeWidth={2.5} />
                <Area type="monotone" dataKey="lessonsCompleted" name="Lessons Done" stroke="#10B981" fill="#34D399" fillOpacity={0.2} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-8 bloom-card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-extrabold text-[#171936] text-base flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#6540D7]" /> Topic-Wise Mastery &amp; Accuracy Breakdown
            </h2>
            <span className="text-[11px] text-[#5B5E7B]">Click any topic below to open lessons &amp; practice</span>
          </div>

          {topics.length === 0 ? (
            <div className="h-52 flex items-center justify-center text-sm text-[#5B5E7B] text-center">
              Complete lessons, quizzes, or start a recommended practice session above to populate your skill chart.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topics}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EFE8FF" />
                  <XAxis dataKey="topic_category" tick={{ fontSize: 11, fill: '#5B5E7B' }} stroke="#E5DBFF" />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#5B5E7B' }} stroke="#E5DBFF" />
                  <Tooltip contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E5DBFF', borderRadius: '12px', color: '#171936' }} />
                  <Bar dataKey="mastery_score" name="Mastery %" fill="#7555D9" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Selected Topic Drilldown */}
          {activeTopicDetail && (
            <div
              data-testid="dna-topic-drilldown"
              className="p-4 rounded-2xl bg-[#FAF8FF] border border-[#EDE6FF] space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-extrabold text-sm text-[#171936] capitalize">
                    {activeTopicDetail.topic_category.replace(/_/g, ' ')} Drilldown
                  </h3>
                  <div className="text-xs text-[#5B5E7B] mt-0.5">
                    Mastery: <strong className="text-[#6540D7]">{activeTopicDetail.mastery_score}%</strong> • Completion:{' '}
                    <strong className="text-[#171936]">
                      {activeTopicDetail.lessons_completed}/{activeTopicDetail.total_lessons || activeTopicDetail.lessons_completed}
                    </strong>{' '}
                    ({activeTopicDetail.completion_pct}%) • Quiz Accuracy: <strong className="text-emerald-600">{activeTopicDetail.quiz_accuracy}%</strong>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void startPracticeSession(activeTopicDetail.topic_category)}
                  className="bloom-btn-primary px-4 py-1.5 text-xs inline-flex items-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5 fill-white" /> Practice This Topic
                </button>
              </div>

              {activeTopicDetail.recommendedLessons.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {activeTopicDetail.recommendedLessons.map((l) => (
                    <button
                      key={l.slug}
                      type="button"
                      onClick={() => navigate(`/lessons/${l.slug}`)}
                      className="px-3 py-1.5 rounded-xl bg-white border border-[#E5DBFF] hover:border-[#8B65F8] text-xs font-bold text-[#171936] inline-flex items-center gap-1.5 transition"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-[#6540D7]" />
                      {l.title}
                      {l.completed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                    </button>
                  ))}
                </div>
              )}

              {activeTopicDetail.recommendedChallenges.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {activeTopicDetail.recommendedChallenges.map((c) => (
                    <button
                      key={c.slug}
                      type="button"
                      onClick={() => navigate(`/challenges?slug=${c.slug}`)}
                      className="px-3 py-1.5 rounded-xl bg-[#F5F0FF] border border-[#E2D6FF] hover:border-[#8B65F8] text-xs font-bold text-[#5B3CC4] inline-flex items-center gap-1.5 transition"
                    >
                      <Code2 className="w-3.5 h-3.5 text-[#6540D7]" /> Challenge: {c.title}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="lg:col-span-4 space-y-4">
          <div className="bloom-card p-5">
            <h3 className="font-extrabold text-sm text-[#6540D7] flex items-center gap-1.5">
              <Gauge className="w-4 h-4" /> Learning Speed &amp; Pace
            </h3>
            <div className="mt-2.5 grid grid-cols-2 gap-2.5 text-center">
              <div className="p-3 rounded-xl bg-[#FAF8FF] border border-[#EDE6FF]">
                <div className="text-lg font-black text-[#6540D7]">{summary.lessonsPerActiveDay || 0}</div>
                <div className="text-[10px] font-semibold text-[#5B5E7B]">Lessons / Active Day</div>
              </div>
              <div className="p-3 rounded-xl bg-[#EEFBF3] border border-[#CBEFD8]">
                <div className="text-lg font-black text-emerald-600">{summary.activeDays || 0}</div>
                <div className="text-[10px] font-semibold text-emerald-700">Active Study Days</div>
              </div>
            </div>
          </div>

          <div className="bloom-card p-5">
            <h3 className="font-extrabold text-sm text-emerald-700 flex items-center gap-1.5">
              <Target className="w-4 h-4" /> Strongest Topics (Click to Drill Down)
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {strongTopics.length === 0 ? (
                <span className="text-xs text-[#5B5E7B]">Keep learning to unlock strengths!</span>
              ) : (
                strongTopics.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setSelectedTopic(t)}
                    className={`px-3 py-1 rounded-full text-xs font-bold capitalize border transition ${
                      selectedTopic === t
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-[#E2F6EA] border-[#BCE8CC] text-emerald-800 hover:bg-[#D2F2DF]'
                    }`}
                  >
                    {t.replace(/_/g, ' ')}
                  </button>
                ))
              )}
            </div>
          </div>

          <div className="bloom-card p-5 space-y-2">
            <h3 className="font-extrabold text-sm text-amber-700">
              Weakest / Needs Practice (Click to Practice)
            </h3>
            <div className="flex flex-wrap gap-2">
              {weakTopics.length === 0 ? (
                <span className="text-xs text-[#5B5E7B]">No weak topics flagged right now — explore a topic below!</span>
              ) : (
                weakTopics.map((t) => (
                  <button
                    key={t}
                    type="button"
                    data-testid={`dna-weak-topic-${t}`}
                    onClick={() => void startPracticeSession(t)}
                    className="px-3 py-1.5 rounded-full bg-[#FFF3DC] border border-amber-200 hover:bg-[#FFE9BE] text-amber-800 text-xs font-bold capitalize inline-flex items-center gap-1 transition"
                  >
                    {t.replace(/_/g, ' ')} <Play className="w-3 h-3" />
                  </button>
                ))
              )}
            </div>
            {topicDetails.length > 0 && (
              <div className="pt-2 border-t border-[#F0EAFF] flex flex-wrap gap-1.5">
                {topicDetails.map((d) => (
                  <button
                    key={d.topic_category}
                    type="button"
                    onClick={() => setSelectedTopic(d.topic_category)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold capitalize border transition ${
                      selectedTopic === d.topic_category
                        ? 'bg-[#EDE5FF] border-[#7555D9] text-[#5B3CC4]'
                        : 'bg-[#FAF8FF] border-[#EDE6FF] text-[#5B5E7B] hover:text-[#171936]'
                    }`}
                  >
                    {d.topic_category.replace(/_/g, ' ')} ({d.mastery_score}%)
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
