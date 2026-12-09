import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, Award, CheckCircle2, Clock, Flag, Lock, RotateCcw, ShieldAlert, Sparkles } from 'lucide-react';
import { apiRequest, ApiError } from '@/lib/api';

interface AssessmentData {
  course: { id: string; slug: string; title: string; level: string };
  assessment: {
    id: string;
    title: string;
    description: string;
    pass_percentage: number;
    xp_reward: number;
    time_limit_seconds: number | null;
    questions: Array<{
      id: string;
      question_type: string;
      prompt: string;
      code_snippet: string;
      options: string[];
    }>;
  };
  passed: boolean;
}

export const FinalAssessmentPage: React.FC = () => {
  const { courseSlug } = useParams<{ courseSlug: string }>();
  const [data, setData] = useState<AssessmentData | null>(null);
  const [lockError, setLockError] = useState('');
  const [loading, setLoading] = useState(true);
  const [answersById, setAnswersById] = useState<Record<string, number>>({});
  const [markedById, setMarkedById] = useState<Record<string, boolean>>({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [tabWarnings, setTabWarnings] = useState(0);
  const [tabNotice, setTabNotice] = useState('');
  const [submitErr, setSubmitErr] = useState('');
  const [result, setResult] = useState<{
    score: number;
    totalQuestions: number;
    percentage: number;
    passed: boolean;
    xpAwarded: number;
    unlockedNextLevel: string | null;
    certificateIssued: { issued: boolean; certificateCode?: string };
    breakdown: Array<{ isCorrect: boolean; explanation: string }>;
  } | null>(null);

  const loadAssessment = useCallback(
    async (isRetake = false) => {
      if (!courseSlug) return;
      setLoading(true);
      setLockError('');
      setSubmitErr('');
      if (isRetake) {
        setResult(null);
        setAnswersById({});
        setTabNotice('');
        setTabWarnings(0);
      }
      try {
        const suffix = isRetake ? `?retake=${Date.now()}` : '';
        const res = await apiRequest<AssessmentData>(`/courses/${courseSlug}/assessment${suffix}`);
        setData(res);
        setSecondsLeft(res.assessment.time_limit_seconds);
        if (isRetake) window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch (err) {
        setLockError(err instanceof ApiError ? err.message : 'Assessment locked.');
      } finally {
        setLoading(false);
      }
    },
    [courseSlug]
  );

  useEffect(() => {
    void loadAssessment(false);
  }, [loadAssessment]);

  useEffect(() => {
    if (secondsLeft === null || secondsLeft <= 0 || result) return;
    const t = setTimeout(() => setSecondsLeft((s) => (s !== null ? s - 1 : null)), 1000);
    return () => clearTimeout(t);
  }, [secondsLeft, result]);

  // Ethical non-forced tab-switch awareness & audit log
  useEffect(() => {
    if (!data || result) return;
    const quizId = data.assessment.id;
    let lastLogged = 0;

    const recordSwitch = (eventType: 'visibility_hidden' | 'window_blur') => {
      const now = Date.now();
      if (now - lastLogged < 1500) return;
      lastLogged = now;
      setTabNotice('Focus notice: Leaving the assessment tab was detected and recorded. Stay on this page until finished.');
      apiRequest<{ count: number }>(`/assessments/${quizId}/tab-event`, {
        method: 'POST',
        body: JSON.stringify({ eventType }),
      })
        .then((res) => setTabWarnings(res.count))
        .catch(() => {});
    };

    const onVisibility = () => {
      if (document.visibilityState === 'hidden') recordSwitch('visibility_hidden');
    };
    const onBlur = () => recordSwitch('window_blur');

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', onBlur);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', onBlur);
    };
  }, [data, result]);

  const handleOpenConfirm = () => {
    if (!data) return;
    setSubmitErr('');
    const missing = data.assessment.questions.filter((q) => answersById[q.id] === undefined).length;
    if (missing > 0) {
      setSubmitErr(`Please answer all remaining questions (${missing} unanswered) before submitting.`);
      return;
    }
    setConfirmOpen(true);
  };

  const handleConfirmSubmit = async () => {
    if (!data) return;
    setConfirmOpen(false);
    setSubmitErr('');
    setSubmitting(true);
    try {
      const elapsed =
        data.assessment.time_limit_seconds && secondsLeft !== null
          ? data.assessment.time_limit_seconds - secondsLeft
          : 0;
      const questionOrder = data.assessment.questions.map((q) => q.id);
      const res = await apiRequest<NonNullable<typeof result>>(`/quizzes/${data.assessment.id}/submit`, {
        method: 'POST',
        body: JSON.stringify({
          answersByQuestionId: answersById,
          questionOrder,
          timeTakenSeconds: elapsed,
        }),
      });
      setResult(res);
      window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
    } catch (err) {
      setSubmitErr(err instanceof ApiError ? err.message : 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="bloom-card p-10 text-center text-[#5B5E7B]">Loading Final Assessment...</div>;

  if (lockError || !data) {
    return (
      <div className="max-w-2xl mx-auto bloom-card p-8 text-center space-y-4">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-[#FFF3DC] border border-amber-200 text-amber-600 flex items-center justify-center">
          <Lock className="w-7 h-7" />
        </div>
        <h1 className="text-xl font-extrabold text-[#171936]">Final Assessment Locked</h1>
        <p className="text-sm text-[#5B5E7B]">{lockError}</p>
        <Link to="/courses" className="bloom-btn-primary inline-block px-5 py-2.5 text-sm">
          Back to Courses
        </Link>
      </div>
    );
  }

  const { course, assessment } = data;
  const totalQ = assessment.questions.length;
  const answeredCount = assessment.questions.filter((q) => answersById[q.id] !== undefined).length;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="bloom-hero-gradient rounded-3xl border border-[#E5DBFF] shadow-card p-6 sm:px-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link to="/courses" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6540D7] hover:underline transition">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to {course.title}
          </Link>
          <h1 className="text-2xl font-black text-[#171936] mt-2">{assessment.title}</h1>
          <p className="text-sm text-[#524E78] mt-1">{assessment.description}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="px-3.5 py-1.5 rounded-full bg-white/90 border border-[#DFD2FF] text-[#6540D7] text-xs font-bold">
            Answered: {answeredCount}/{totalQ}
          </span>
          {secondsLeft !== null && (
            <div className="px-3.5 py-1.5 rounded-full bg-[#FFF3DC] border border-amber-200 text-amber-700 text-xs font-bold inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              <span>
                {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, '0')}
              </span>
            </div>
          )}
          <span className="px-3.5 py-1.5 rounded-full bg-[#E8F1FF] border border-blue-200 text-blue-700 text-xs font-bold">
            Pass: {assessment.pass_percentage}% • +{assessment.xp_reward} XP
          </span>
        </div>
      </div>

      {tabNotice && (
        <div className="p-3.5 rounded-2xl bg-[#FFF8EC] border border-[#F6DFB8] text-amber-800 text-xs font-semibold flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
            {tabNotice} {tabWarnings > 0 ? `(Switches recorded: ${tabWarnings})` : ''}
          </span>
          <button onClick={() => setTabNotice('')} className="underline text-[11px] text-amber-700 font-bold">
            Dismiss
          </button>
        </div>
      )}

      {/* Question Navigator Grid */}
      <div className="bloom-card p-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#5B5E7B]">
          <span>Question Navigator ({totalQ} Questions — Shuffled for this attempt)</span>
          <span>
            {totalQ - answeredCount} remaining • {Object.values(markedById).filter(Boolean).length} marked
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {assessment.questions.map((q, idx) => {
            const isAnswered = answersById[q.id] !== undefined;
            const isMarked = Boolean(markedById[q.id]);
            const isCurrent = currentIdx === idx;
            return (
              <a
                key={q.id}
                href={`#q-${q.id}`}
                onClick={() => setCurrentIdx(idx)}
                className={`relative w-8 h-8 rounded-lg text-xs font-bold inline-flex items-center justify-center border transition ${
                  isCurrent
                    ? 'bg-gradient-to-r from-[#8B65F8] to-[#6540D7] text-white border-transparent shadow-sm'
                    : isMarked
                      ? 'bg-[#FFF3DC] text-amber-700 border-amber-300'
                      : isAnswered
                        ? 'bg-[#E2F6EA] text-emerald-700 border-emerald-300'
                        : 'bg-[#FAF8FF] text-[#5B5E7B] border-[#E5DBFF] hover:border-[#8B65F8] hover:text-[#171936]'
                }`}
              >
                {idx + 1}
              </a>
            );
          })}
        </div>
      </div>

      <div className="space-y-4">
        {assessment.questions.map((q, qIdx) => (
          <div id={`q-${q.id}`} key={q.id} className="bloom-card p-5 space-y-3 scroll-mt-24">
            <div className="flex items-center justify-between gap-2">
              <div className="font-bold text-sm text-[#171936]">
                {qIdx + 1}. {q.prompt}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setMarkedById((m) => ({ ...m, [q.id]: !m[q.id] }))}
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold inline-flex items-center gap-1 border transition ${
                    markedById[q.id]
                      ? 'bg-[#FFF3DC] border-amber-300 text-amber-700'
                      : 'bg-[#FAF8FF] border-[#EDE6FF] text-[#5B5E7B] hover:text-[#171936]'
                  }`}
                >
                  <Flag className="w-3 h-3" /> {markedById[q.id] ? 'Marked' : 'Review'}
                </button>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#EDE5FF] text-[#6540D7]">
                  {q.question_type.replace('_', ' ')}
                </span>
              </div>
            </div>
            {q.code_snippet && (
              <pre className="p-3.5 rounded-xl bg-[#19163B] text-white font-mono text-xs overflow-x-auto">
                {q.code_snippet}
              </pre>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {q.options.map((opt, oIdx) => (
                <button
                  key={oIdx}
                  type="button"
                  disabled={Boolean(result)}
                  onClick={() => setAnswersById((p) => ({ ...p, [q.id]: oIdx }))}
                  className={`text-left px-4 py-2.5 rounded-xl border text-xs font-medium transition ${
                    answersById[q.id] === oIdx
                      ? 'bg-[#EDE5FF] border-[#7555D9] text-[#171936] font-bold shadow-sm'
                      : 'bg-[#FAF8FF] border-[#EDE6FF] text-[#4A4969] hover:border-[#C5B3FF] hover:text-[#171936]'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
            {result?.breakdown[qIdx] && (
              <div
                className={`p-3 rounded-xl text-xs border ${
                  result.breakdown[qIdx].isCorrect
                    ? 'bg-[#EEFBF3] border-[#CBEFD8] text-emerald-800'
                    : 'bg-rose-50 border-rose-200 text-rose-700'
                }`}
              >
                {result.breakdown[qIdx].isCorrect ? 'Correct! ' : 'Incorrect. '}
                {result.breakdown[qIdx].explanation}
              </div>
            )}
          </div>
        ))}
      </div>

      {submitErr && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500" /> {submitErr}
        </div>
      )}

      <div className="bloom-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-3">
          {!result && (
            <button
              onClick={handleOpenConfirm}
              disabled={submitting || secondsLeft === 0}
              className="bloom-btn-primary px-6 py-2.5 text-sm disabled:opacity-50"
            >
              {submitting ? 'Grading...' : 'Submit Final Assessment'}
            </button>
          )}
          {result && !result.passed && (
            <button
              onClick={() => loadAssessment(true)}
              className="bloom-btn-primary px-6 py-2.5 text-sm inline-flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" /> Retake Assessment (Fresh Question Order)
            </button>
          )}
        </div>

        {result && (
          <div className="text-sm font-bold">
            <span className={result.passed ? 'text-emerald-600' : 'text-rose-600'}>
              Score: {result.score}/{result.totalQuestions} ({result.percentage}%) —{' '}
              {result.passed ? `Passed! (+${result.xpAwarded} XP)` : `Need ${assessment.pass_percentage}% to pass`}
            </span>
          </div>
        )}
      </div>

      {result?.passed && (
        <div className="p-5 rounded-2xl bg-[#EEFBF3] border border-[#CBEFD8] space-y-2 shadow-card">
          <div className="flex items-center gap-2 font-extrabold text-emerald-800">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>Congratulations! You passed {assessment.title}!</span>
          </div>
          {result.unlockedNextLevel && (
            <div className="text-sm font-semibold text-emerald-700 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#7555D9]" />
              <span>{result.unlockedNextLevel} is now unlocked!</span>
            </div>
          )}
          {result.certificateIssued?.issued && (
            <div className="text-sm font-semibold text-emerald-700 flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-500" />
              <span>Certificate issued: {result.certificateIssued.certificateCode}</span>
            </div>
          )}
          <div className="pt-2 flex flex-wrap gap-2">
            <Link to="/courses" className="inline-block px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold transition">
              Continue to Courses →
            </Link>
            <Link to="/certificates" className="bloom-btn-primary inline-block px-4 py-2 text-xs">
              View Certificates
            </Link>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#171936]/55 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#E5DBFF] p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-extrabold text-[#171936]">Submit Final Assessment?</h3>
            <p className="text-xs text-[#5B5E7B] leading-relaxed">
              You have answered <strong className="text-[#171936]">{answeredCount}</strong> of{' '}
              <strong className="text-[#171936]">{totalQ}</strong> questions. You need{' '}
              <strong className="text-[#6540D7]">{assessment.pass_percentage}%</strong> to pass. Once submitted, your score will be graded immediately.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#FAF8FF] border border-[#EDE6FF] text-xs font-bold text-[#5B5E7B] hover:text-[#171936]"
              >
                Review Answers
              </button>
              <button
                type="button"
                onClick={handleConfirmSubmit}
                className="bloom-btn-primary px-5 py-2 text-xs"
              >
                Confirm &amp; Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
