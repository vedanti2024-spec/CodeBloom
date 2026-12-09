import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, Briefcase, Eye, Info, Lock, Package, Play, Terminal } from 'lucide-react';
import { apiRequest, ApiError } from '@/lib/api';
import { PythonEditor } from '@/components/PythonEditor';
import type { RichLibraryContent } from '../../server/data/lessonTypes';

interface LibraryDetailResponse {
  library: {
    id: string;
    slug: string;
    name: string;
    category: string;
    difficulty: string;
    prerequisites: string[];
    introduction: string;
    purpose_and_use_cases: string;
    install_command: string;
    runtime_note: string;
    important_functions: Array<{ name: string; signature: string; summary: string }>;
    rich_content?: RichLibraryContent;
    mini_project_title: string;
    mini_project_brief: string;
  };
  lessons: Array<{
    id: string;
    title: string;
    explanation: string;
    code_example: string;
    expected_output: string;
    is_executable_in_sandbox: boolean;
  }>;
  quiz: {
    id: string;
    title: string;
    xp_reward: number;
    questions: Array<{ id: string; prompt: string; options: string[] }>;
  } | null;
}

export const LibraryDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [data, setData] = useState<LibraryDetailResponse | null>(null);
  const [lockInfo, setLockInfo] = useState<{
    message: string;
    missingLevel?: string | null;
    missingLessons?: Array<{ slug: string; title: string }>;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [runResult, setRunResult] = useState<Record<string, { stdout?: string; stderr?: string; err?: string }>>({});
  const [revealedEx, setRevealedEx] = useState<Record<number, boolean>>({});
  const [revealedHints, setRevealedHints] = useState<Record<number, boolean>>({});
  const [sandboxCode, setSandboxCode] = useState('');
  const [sandboxOut, setSandboxOut] = useState<{ stdout?: string; stderr?: string; err?: string } | null>(null);
  const [sandboxRunning, setSandboxRunning] = useState(false);
  const [showPracticeSolution, setShowPracticeSolution] = useState(false);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [quizResult, setQuizResult] = useState<{ score: number; totalQuestions: number; passed: boolean; xpAwarded: number } | null>(
    null
  );

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setLockInfo(null);
    setQuizResult(null);
    setAnswers({});
    setSandboxOut(null);
    setShowPracticeSolution(false);
    apiRequest<LibraryDetailResponse>(`/libraries/${slug}`)
      .then((res) => {
        setData(res);
        const initialCode =
          res.library.rich_content?.editablePractice?.starterCode ||
          res.library.rich_content?.practicalExamples.find((ex) => ex.isExecutableInSandbox)?.code ||
          res.lessons[0]?.code_example ||
          '';
        setSandboxCode(initialCode);
      })
      .catch((err) => {
        if (err instanceof ApiError && err.status === 403) {
          setLockInfo({
            message: err.message,
            missingLevel: err.data.missingLevel as string | null,
            missingLessons: err.data.missingLessons as Array<{ slug: string; title: string }>,
          });
        }
      })
      .finally(() => setLoading(false));
  }, [slug]);

  const handleRunLesson = async (key: string, code: string) => {
    try {
      const res = await apiRequest<{ stdout: string; stderr: string }>('/playground/run', {
        method: 'POST',
        body: JSON.stringify({ code, source: `library_${slug}` }),
      });
      setRunResult((prev) => ({ ...prev, [key]: { stdout: res.stdout, stderr: res.stderr } }));
    } catch (e) {
      setRunResult((prev) => ({ ...prev, [key]: { err: e instanceof ApiError ? e.message : 'Execution failed' } }));
    }
  };

  const handleSubmitQuiz = async () => {
    if (!data?.quiz) return;
    const ordered = data.quiz.questions.map((_, i) => answers[i] ?? 0);
    const res = await apiRequest<NonNullable<typeof quizResult>>(`/quizzes/${data.quiz.id}/submit`, {
      method: 'POST',
      body: JSON.stringify({ answers: ordered }),
    });
    setQuizResult(res);
  };

  if (loading) return <div className="bloom-card p-8 text-center text-[#5B5E7B]">Loading library guide...</div>;

  if (lockInfo) {
    return (
      <div className="max-w-2xl mx-auto bloom-card p-8 text-center space-y-4">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-[#FFF3DC] border border-amber-200 text-amber-600 flex items-center justify-center">
          <Lock className="w-7 h-7" />
        </div>
        <h1 className="text-xl font-extrabold text-[#171936]">Library Prerequisites Required</h1>
        <p className="text-sm text-[#5B5E7B]">{lockInfo.message}</p>
        <div className="text-left p-4 rounded-xl bg-[#FAF8FF] border border-[#EDE6FF] text-xs text-[#171936] space-y-1.5">
          {lockInfo.missingLevel && <div className="font-semibold capitalize">• Unlock {lockInfo.missingLevel} Python level</div>}
          {lockInfo.missingLessons?.map((ml) => (
            <div key={ml.slug}>• Complete lesson: {ml.title}</div>
          ))}
        </div>
        <Link to="/courses" className="bloom-btn-primary inline-block px-5 py-2.5 text-sm">
          Back to Courses
        </Link>
      </div>
    );
  }

  if (!data) return <div className="bloom-card p-8 text-center text-rose-600">Library not found.</div>;

  const { library, lessons, quiz } = data;
  const rich = library.rich_content;
  const hasRich = Boolean(rich && rich.whyUseful);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="bloom-hero-gradient rounded-3xl border border-[#E5DBFF] shadow-card p-6 sm:p-8">
        <Link
          to="/courses?tab=libraries"
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/90 border border-[#DFD2FF] text-xs font-bold text-[#171936] hover:bg-white transition"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#6540D7]" /> Back to Python Libraries
        </Link>

        <div className="flex flex-wrap items-center gap-2 mt-4">
          <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-gradient-to-r from-[#8B65F8] to-[#6540D7] text-white">
            {library.category}
          </span>
          <span className="px-3 py-0.5 rounded-full text-xs font-bold capitalize bg-white/85 border border-[#DFD2FF] text-[#5B5E7B]">
            {library.difficulty}
          </span>
        </div>

        <h1 className="text-3xl font-black text-[#171936] mt-2 tracking-tight">{library.name}</h1>
        <p className="text-[#383654] mt-2 text-[15px] leading-relaxed">{library.introduction}</p>
        {hasRich && <p className="text-[#524E78] mt-2 text-sm leading-relaxed">{rich!.whyUseful}</p>}

        {hasRich && rich!.learningObjectives && rich!.learningObjectives.length > 0 && (
          <div className="mt-4 p-4 rounded-2xl bg-white/85 border border-[#E5DBFF] text-xs space-y-1.5">
            <div className="font-extrabold uppercase text-[#6540D7]">What You Will Learn</div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[#383654] list-disc pl-4">
              {rich!.learningObjectives.map((obj, idx) => (
                <li key={idx}>{obj}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-white/85 border border-[#E5DBFF]">
            <div className="text-xs font-extrabold uppercase text-[#6540D7]">Purpose &amp; Use Cases</div>
            <p className="text-sm text-[#383654] mt-1">{library.purpose_and_use_cases}</p>
          </div>
          <div className="p-4 rounded-2xl bg-[#19163B] text-white">
            <div className="text-xs font-bold uppercase text-emerald-300 flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5" /> Installation &amp; Imports
            </div>
            <code className="block mt-2 font-mono text-sm text-white">{library.install_command}</code>
            {hasRich && rich!.importStatements.length > 0 && (
              <pre className="mt-2 font-mono text-xs text-violet-200">{rich!.importStatements.join('\n')}</pre>
            )}
            <div className="mt-2 text-[11px] text-[#B6AFD8]">Prerequisites: {library.prerequisites.join(', ')}</div>
          </div>
        </div>

        <div className="mt-4 p-3.5 rounded-2xl bg-[#FFF9E6] border border-[#F7DF9C] text-xs text-[#594A2D] flex items-start gap-2.5">
          <Info className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <strong>Runtime Dependency Notice:</strong> {library.runtime_note}
          </div>
        </div>
      </div>

      {/* Essential Functions */}
      <div className="bloom-card p-6">
        <h2 className="text-base font-extrabold text-[#171936] mb-3 flex items-center gap-2">
          <Package className="w-4 h-4 text-[#6540D7]" /> Essential Functions, Parameters &amp; Return Values
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {(
            (hasRich ? rich!.importantFunctionsDetailed : library.important_functions) as Array<{
              name: string;
              signature: string;
              summary: string;
              parameters?: string;
              returns?: string;
            }>
          ).map((fn) => (
            <div key={fn.name} className="p-4 rounded-2xl border border-[#EDE6FF] bg-[#FAF8FF] space-y-1">
              <div className="font-extrabold text-sm text-[#171936]">{fn.name}</div>
              <code className="text-[11px] font-mono text-[#6540D7] block">{fn.signature}</code>
              <p className="text-xs text-[#4A4969]">{fn.summary}</p>
              {fn.parameters && (
                <>
                  <div className="text-[11px] text-[#383654] pt-1">
                    <strong className="text-[#5B3CC4]">Parameters:</strong> {fn.parameters}
                  </div>
                  <div className="text-[11px] text-emerald-700 font-semibold">
                    <strong>Returns:</strong> {fn.returns}
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Practical Examples */}
      {(hasRich ? rich!.practicalExamples : lessons).map((item, idx) => {
        const key = 'id' in item ? item.id : `ex-${idx}`;
        const code = 'code' in item ? item.code : item.code_example;
        const out = 'expectedOutput' in item ? item.expectedOutput : item.expected_output;
        const exec = 'isExecutableInSandbox' in item ? item.isExecutableInSandbox : item.is_executable_in_sandbox;
        return (
          <div key={key} className="bloom-card p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-extrabold text-[#171936]">{item.title}</h3>
              {exec ? (
                <button
                  onClick={() => handleRunLesson(key, code)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 hover:opacity-95 text-white text-xs font-bold shadow-sm transition"
                >
                  <Play className="w-3.5 h-3.5 fill-white" /> Run in Sandbox
                </button>
              ) : (
                <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#FAF8FF] border border-[#EDE6FF] text-[#5B5E7B]">
                  Requires local `{library.slug}` package
                </span>
              )}
            </div>
            {'explanation' in item && <p className="text-sm text-[#4A4969]">{item.explanation}</p>}
            <PythonEditor value={code} readOnly height="190px" />
            <div className="p-3 rounded-xl bg-[#19163B] text-emerald-300 font-mono text-xs whitespace-pre-wrap">
              <div className="text-[10px] uppercase text-[#B6AFD8] mb-1">Expected Output</div>
              {out}
            </div>
            {'lineByLine' in item && item.lineByLine.length > 0 && (
              <ul className="list-disc pl-5 text-xs text-[#4A4969] space-y-1">
                {item.lineByLine.map((ln, lIdx) => (
                  <li key={lIdx}>{ln}</li>
                ))}
              </ul>
            )}
            {runResult[key]?.err && (
              <div className="p-3 rounded-xl bg-[#FFF8EC] border border-[#F6DFB8] text-amber-800 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" /> {runResult[key].err}
              </div>
            )}
            {(runResult[key]?.stdout || runResult[key]?.stderr) && (
              <div className="p-3 rounded-xl bg-[#19163B] text-white font-mono text-xs whitespace-pre-wrap">
                <div className="text-[10px] uppercase text-[#B6AFD8] mb-1">Sandbox Output</div>
                {runResult[key].stdout}
                {runResult[key].stderr && <span className="text-rose-300">{runResult[key].stderr}</span>}
              </div>
            )}
          </div>
        );
      })}

      {/* Real-World Applications & Mini Exercises */}
      {hasRich && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bloom-card p-6 space-y-2.5">
            <h3 className="text-base font-extrabold text-[#171936] flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-[#6540D7]" /> Real-World Applications &amp; Best Practices
            </h3>
            <ul className="list-disc pl-5 text-xs text-[#4A4969] space-y-1.5">
              {rich!.realWorldApplications.map((app, i) => (
                <li key={i}>{app}</li>
              ))}
            </ul>
            {rich!.bestPractices && rich!.bestPractices.length > 0 && (
              <div className="pt-2 border-t border-[#F0EAFF] space-y-1">
                <div className="text-xs font-bold text-emerald-700">Best Practices</div>
                <ul className="list-disc pl-5 text-xs text-[#4A4969] space-y-1">
                  {rich!.bestPractices.map((bp, i) => (
                    <li key={i}>{bp}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="bloom-card p-6 space-y-3">
            <h3 className="text-base font-extrabold text-[#171936]">Mini Exercises</h3>
            {(rich!.miniExercises as Array<{ question: string; hint?: string; solution: string; explanation: string }>).map((ex, i) => (
              <div key={i} className="p-3.5 rounded-2xl bg-[#FAF8FF] border border-[#EDE6FF] text-xs space-y-1.5">
                <div className="font-bold text-[#171936]">{ex.question}</div>
                <div className="flex items-center gap-3">
                  {ex.hint && (
                    <button
                      type="button"
                      onClick={() => setRevealedHints((p) => ({ ...p, [i]: !p[i] }))}
                      className="text-amber-600 hover:underline font-bold"
                    >
                      {revealedHints[i] ? 'Hide Hint' : 'Show Hint'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setRevealedEx((p) => ({ ...p, [i]: !p[i] }))}
                    className="text-[#6540D7] hover:underline font-bold inline-flex items-center gap-1"
                  >
                    <Eye className="w-3 h-3" /> {revealedEx[i] ? 'Hide Solution' : 'Reveal Solution'}
                  </button>
                </div>
                {revealedHints[i] && ex.hint && (
                  <div className="p-2 rounded-lg bg-[#FFF9E6] border border-[#F7DF9C] text-[#594A2D]">
                    <strong>Hint:</strong> {ex.hint}
                  </div>
                )}
                {revealedEx[i] && (
                  <div className="p-2.5 rounded-lg bg-[#EEFBF3] border border-[#CBEFD8] text-emerald-900">
                    <pre className="font-mono whitespace-pre-wrap">{ex.solution}</pre>
                    <div className="mt-1 text-emerald-800">{ex.explanation}</div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Try It Yourself Interactive Sandbox */}
      <div className="bloom-card p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold text-[#171936]">Try It Yourself — Library Sandbox</h3>
            <p className="text-xs text-[#5B5E7B]">
              {rich?.editablePractice?.prompt || `Experiment with ${library.name} patterns and run real Python output.`}
            </p>
          </div>
          {rich?.editablePractice?.solution && (
            <button
              type="button"
              onClick={() => setShowPracticeSolution((v) => !v)}
              className="text-xs font-bold text-[#6540D7] hover:underline"
            >
              {showPracticeSolution ? 'Hide Solution' : 'Reveal Solution'}
            </button>
          )}
        </div>
        <PythonEditor value={sandboxCode} onChange={setSandboxCode} height="200px" />
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={sandboxRunning}
            onClick={async () => {
              setSandboxRunning(true);
              try {
                const res = await apiRequest<{ stdout: string; stderr: string }>('/playground/run', {
                  method: 'POST',
                  body: JSON.stringify({ code: sandboxCode, source: `library_practice_${slug}` }),
                });
                setSandboxOut(res);
              } catch (e) {
                setSandboxOut({ err: e instanceof ApiError ? e.message : 'Execution failed.' });
              } finally {
                setSandboxRunning(false);
              }
            }}
            className="bloom-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs"
          >
            <Play className="w-3.5 h-3.5 fill-white" /> {sandboxRunning ? 'Running...' : 'Run Python Code'}
          </button>
        </div>
        {sandboxOut && (
          <div className="p-3 rounded-xl bg-[#19163B] text-white font-mono text-xs whitespace-pre-wrap">
            {sandboxOut.stdout}
            {sandboxOut.stderr && <span className="text-rose-300">{sandboxOut.stderr}</span>}
            {sandboxOut.err && <span className="text-amber-300">{sandboxOut.err}</span>}
          </div>
        )}
        {showPracticeSolution && rich?.editablePractice?.solution && (
          <pre className="p-3 rounded-xl bg-[#EEFBF3] border border-[#CBEFD8] text-emerald-900 font-mono text-xs overflow-x-auto">
            {rich.editablePractice.solution}
          </pre>
        )}
      </div>

      {/* Topic Summary */}
      {hasRich && rich!.summary && (
        <div className="bloom-hero-gradient rounded-2xl border border-[#E5DBFF] p-6 space-y-3 shadow-card">
          <h3 className="text-base font-extrabold text-[#171936]">Library Quick Summary</h3>
          <ul className="list-disc pl-5 text-xs text-[#4A4969] space-y-1">
            {rich!.summary.revisionNotes.map((n, i) => (
              <li key={i}>{n}</li>
            ))}
          </ul>
          {rich!.summary.keySyntax.length > 0 && (
            <pre className="p-3 rounded-xl bg-[#19163B] text-emerald-300 font-mono text-xs overflow-x-auto">
              {rich!.summary.keySyntax.join('\n')}
            </pre>
          )}
        </div>
      )}

      {/* Mini Project & Quiz */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bloom-card p-6 bg-[#FAF8FF]">
          <div className="text-xs font-extrabold uppercase text-[#6540D7]">Mini Project Idea</div>
          <h3 className="text-lg font-extrabold text-[#171936] mt-1">{library.mini_project_title}</h3>
          <p className="text-sm text-[#4A4969] mt-2 leading-relaxed">{library.mini_project_brief}</p>
        </div>

        {quiz && (
          <div className="bloom-card p-6 space-y-3">
            <h3 className="text-base font-extrabold text-[#171936]">{quiz.title}</h3>
            {quiz.questions.map((q, idx) => (
              <div key={q.id} className="space-y-2">
                <div className="text-sm font-bold text-[#171936]">{q.prompt}</div>
                <div className="space-y-1.5">
                  {q.options.map((opt, oIdx) => (
                    <button
                      key={oIdx}
                      onClick={() => setAnswers((p) => ({ ...p, [idx]: oIdx }))}
                      className={`w-full text-left px-3 py-2 rounded-xl border text-xs transition ${
                        answers[idx] === oIdx
                          ? 'bg-[#EDE5FF] border-[#7555D9] text-[#171936] font-bold'
                          : 'bg-[#FAF8FF] border-[#EDE6FF] text-[#4A4969] hover:border-[#C5B3FF]'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <button onClick={handleSubmitQuiz} className="bloom-btn-primary px-4 py-2 text-xs">
              Check Answer
            </button>
            {quizResult && (
              <div className={`text-xs font-bold ${quizResult.passed ? 'text-emerald-600' : 'text-rose-600'}`}>
                {quizResult.passed ? `Passed! +${quizResult.xpAwarded} XP` : 'Not quite — try again!'}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
