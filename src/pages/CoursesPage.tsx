import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Code2,
  Database,
  Globe,
  Layers,
  Lock,
  Map,
  Package,
  Sparkles,
  Unlock,
} from 'lucide-react';
import { apiRequest } from '@/lib/api';
import { CodeBloomMascot } from '@/components/Mascot';

interface LessonItem {
  id: string;
  slug: string;
  title: string;
  topic_category: string;
  duration_minutes: number;
  xp_reward: number;
  completed: boolean;
  locked?: boolean;
}

interface CourseItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  estimated_hours: number;
  totalLessons: number;
  completedLessons: number;
  progressPct: number;
  isUnlocked: boolean;
  lockReason: string | null;
  finalAssessment: {
    id: string;
    title: string;
    passPercentage: number;
    xpReward: number;
    questionCount: number;
    isReady: boolean;
    passed: boolean;
  } | null;
  modules: Array<{
    id: string;
    slug: string;
    title: string;
    lessons: LessonItem[];
  }>;
}

interface LibraryItem {
  id: string;
  slug: string;
  name: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  prerequisites: string[];
  introduction: string;
  install_command: string;
  lessonsCount: number;
  isUnlocked: boolean;
  missingLevel: string | null;
  missingLessons: Array<{ slug: string; title: string }>;
}

export const CoursesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'libraries' ? 'libraries' : 'curriculum';
  const [tab, setTab] = useState<'curriculum' | 'libraries'>(initialTab);
  const [viewMode, setViewMode] = useState<'roadmap' | 'modules'>('modules');
  const [levelFilter, setLevelFilter] = useState<string>(searchParams.get('level') || 'all');
  const [libCategoryFilter, setLibCategoryFilter] = useState<string>('all');
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [libraries, setLibraries] = useState<LibraryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest<{ courses: CourseItem[] }>('/courses'),
      apiRequest<{ libraries: LibraryItem[] }>('/libraries'),
    ])
      .then(([cRes, lRes]) => {
        if (!active) return;
        setCourses(cRes.courses);
        setLibraries(lRes.libraries);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredCourses = levelFilter === 'all' ? courses : courses.filter((c) => c.level === levelFilter);
  const categories = Array.from(new Set(libraries.map((l) => l.category)));
  const visibleLibCategories =
    libCategoryFilter === 'all' ? categories : categories.filter((c) => c === libCategoryFilter);

  const categoryIcons: Record<string, React.ReactNode> = {
    'Data Analysis': <Database className="w-4 h-4 text-[#6540D7]" />,
    'Data Visualization': <Sparkles className="w-4 h-4 text-emerald-600" />,
    'Web & APIs': <Globe className="w-4 h-4 text-blue-600" />,
    'Web & Internet': <Globe className="w-4 h-4 text-blue-600" />,
    'Web Development': <Layers className="w-4 h-4 text-indigo-600" />,
    Automation: <Code2 className="w-4 h-4 text-amber-600" />,
    'Other Libraries': <Package className="w-4 h-4 text-teal-600" />,
    'Machine Learning Introduction': <Code2 className="w-4 h-4 text-amber-600" />,
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bloom-hero-gradient rounded-3xl border border-[#E5DBFF] shadow-card p-6 sm:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex flex-col sm:flex-row items-center gap-5">
          <div className="shrink-0">
            <CodeBloomMascot
              expression="teaching"
              size="lg"
              message="Let's learn Python together — step by step!"
              bubblePosition="bottom"
            />
          </div>
          <div className="text-center sm:text-left">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/85 border border-[#DFD2FF] text-[#6540D7] text-xs font-bold">
              <BookOpen className="w-3.5 h-3.5 text-[#7555D9]" /> Python-Only Structured Curriculum
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-[#171936] mt-2 tracking-tight">
              Learn Python &amp; Essential Libraries
            </h1>
            <p className="text-sm text-[#524E78] mt-1 font-medium">
              Structured progression: Beginner → Intermediate → Advanced → Python Libraries
            </p>
          </div>
        </div>

        <div className="flex bg-white/90 border border-[#DFD2FF] p-1 rounded-2xl self-center lg:self-start shadow-sm">
          <button
            onClick={() => {
              setTab('curriculum');
              setSearchParams({});
            }}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition ${
              tab === 'curriculum'
                ? 'bg-gradient-to-r from-[#8B65F8] to-[#6540D7] text-white shadow-sm'
                : 'text-[#5B5E7B] hover:text-[#171936]'
            }`}
          >
            Core Python ({courses.reduce((a, c) => a + c.totalLessons, 0)} Topics)
          </button>
          <button
            onClick={() => {
              setTab('libraries');
              setSearchParams({ tab: 'libraries' });
            }}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition ${
              tab === 'libraries'
                ? 'bg-gradient-to-r from-[#8B65F8] to-[#6540D7] text-white shadow-sm'
                : 'text-[#5B5E7B] hover:text-[#171936]'
            }`}
          >
            Python Libraries ({libraries.length})
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-44 rounded-2xl bg-white border border-[#EDE6FF]" />
          ))}
        </div>
      ) : tab === 'curriculum' ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {['all', 'beginner', 'intermediate', 'advanced'].map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => setLevelFilter(lvl)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold capitalize transition ${
                    levelFilter === lvl
                      ? 'bg-gradient-to-r from-[#8B65F8] to-[#6540D7] text-white shadow-sm'
                      : 'bg-white text-[#5B5E7B] border border-[#E5DBFF] hover:border-[#8B65F8] hover:text-[#171936]'
                  }`}
                >
                  {lvl === 'all' ? 'All Levels' : lvl}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 bg-white border border-[#E5DBFF] p-1 rounded-full shadow-sm">
              <button
                onClick={() => setViewMode('modules')}
                className={`px-3.5 py-1 rounded-full text-xs font-bold transition ${
                  viewMode === 'modules'
                    ? 'bg-gradient-to-r from-[#8B65F8] to-[#6540D7] text-white'
                    : 'text-[#5B5E7B] hover:text-[#171936]'
                }`}
              >
                Topic Grid
              </button>
              <button
                onClick={() => setViewMode('roadmap')}
                className={`px-3.5 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1 transition ${
                  viewMode === 'roadmap'
                    ? 'bg-gradient-to-r from-[#8B65F8] to-[#6540D7] text-white'
                    : 'text-[#5B5E7B] hover:text-[#171936]'
                }`}
              >
                <Map className="w-3.5 h-3.5" /> Learning Roadmap
              </button>
            </div>
          </div>

          {viewMode === 'roadmap' ? (
            <div className="space-y-6">
              {filteredCourses.map((course) => {
                const allLessons = course.modules.flatMap((m) => m.lessons);
                return (
                  <div key={course.id} className="bloom-card p-6">
                    <div className="flex items-center justify-between gap-4 mb-5">
                      <div>
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase bg-[#EDE5FF] text-[#6540D7]">
                          {course.level} Track
                        </span>
                        <h2 className="text-lg font-extrabold text-[#171936] mt-1.5">
                          {course.title} — Scrollable Milestone Roadmap
                        </h2>
                      </div>
                      <span className="text-sm font-extrabold text-[#6540D7]">{course.progressPct}% Complete</span>
                    </div>

                    <div className="overflow-x-auto pb-3">
                      <div className="flex items-center gap-3 min-w-max px-1">
                        {allLessons.map((lesson, idx) => (
                          <React.Fragment key={lesson.id}>
                            {course.isUnlocked ? (
                              <Link
                                to={`/lessons/${lesson.slug}`}
                                className={`w-48 p-3.5 rounded-2xl border transition flex flex-col justify-between shrink-0 ${
                                  lesson.completed
                                    ? 'bg-[#EEFBF3] border-[#CBEFD8] hover:border-emerald-400'
                                    : 'bg-[#FAF8FF] border-[#E5DBFF] hover:border-[#8B65F8] hover:shadow-card'
                                }`}
                              >
                                <div className="flex items-center justify-between text-[11px] font-bold">
                                  <span className="text-[#6540D7]">Step {idx + 1}</span>
                                  {lesson.completed ? (
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                  ) : (
                                    <span className="text-[#7555D9]">+{lesson.xp_reward} XP</span>
                                  )}
                                </div>
                                <div className="font-bold text-xs text-[#171936] mt-2 line-clamp-2">
                                  {lesson.title}
                                </div>
                                <div className="text-[10.5px] text-[#5B5E7B] mt-1">{lesson.duration_minutes} mins</div>
                              </Link>
                            ) : (
                              <div className="w-48 p-3.5 rounded-2xl border border-[#EDE6FF] bg-[#FAF8FF] shrink-0 opacity-75">
                                <div className="flex items-center justify-between text-[11px] font-bold text-[#8D89A9]">
                                  <span>Step {idx + 1}</span>
                                  <Lock className="w-3.5 h-3.5" />
                                </div>
                                <div className="font-bold text-xs text-[#5B5E7B] mt-2 line-clamp-2">
                                  {lesson.title}
                                </div>
                              </div>
                            )}
                            {idx < allLessons.length - 1 && (
                              <div className="w-5 h-0.5 bg-[#D4C4FF] shrink-0" />
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-6">
              {filteredCourses.map((course) => (
                <div key={course.id} className={`bloom-card p-6 ${!course.isUnlocked ? 'opacity-90' : ''}`}>
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#F0EAFF]">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-3 py-0.5 rounded-full text-[11px] font-bold uppercase bg-[#EDE5FF] text-[#6540D7]">
                          {course.level}
                        </span>
                        {course.isUnlocked ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#E2F6EA] text-emerald-700">
                            <Unlock className="w-3 h-3" /> Unlocked
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F3F1FA] text-[#6E6B8F]">
                            <Lock className="w-3 h-3" /> Locked
                          </span>
                        )}
                        <span className="text-xs text-[#5B5E7B] flex items-center gap-1 font-semibold">
                          <Clock className="w-3.5 h-3.5 text-[#7555D9]" /> ~{course.estimated_hours} hrs
                        </span>
                      </div>
                      <h2 className="text-xl font-extrabold text-[#171936] mt-2">{course.title}</h2>
                      <p className="text-sm text-[#5B5E7B] mt-1">{course.description}</p>
                    </div>

                    <div className="min-w-[210px] bg-[#FAF8FF] rounded-2xl p-3.5 border border-[#E5DBFF]">
                      <div className="flex justify-between text-xs font-bold text-[#171936]">
                        <span>
                          {course.completedLessons}/{course.totalLessons} Lessons
                        </span>
                        <span className="text-[#6540D7]">{course.progressPct}%</span>
                      </div>
                      <div className="mt-2 h-2 rounded-full bg-[#EDE5FF] overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#8B65F8] to-[#6540D7] rounded-full transition-all"
                          style={{ width: `${course.progressPct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {!course.isUnlocked && course.lockReason && (
                    <div className="mt-4 p-4 rounded-2xl bg-[#FFF8EC] border border-[#F6DFB8] text-amber-800 text-xs font-semibold flex items-center gap-2.5">
                      <Lock className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>{course.lockReason}</span>
                    </div>
                  )}

                  <div className="mt-5 space-y-5">
                    {course.modules.map((mod) => (
                      <div key={mod.id}>
                        <h3 className="text-sm font-extrabold text-[#171936] mb-3 flex items-center gap-2">
                          <Layers className="w-4 h-4 text-[#7555D9]" />
                          {mod.title}
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                          {mod.lessons.map((lesson) =>
                            course.isUnlocked ? (
                              <Link
                                key={lesson.id}
                                to={`/lessons/${lesson.slug}`}
                                className={`p-3.5 rounded-2xl border transition flex items-center justify-between gap-3 ${
                                  lesson.completed
                                    ? 'bg-[#EEFBF3] border-[#CBEFD8] hover:border-emerald-400'
                                    : 'bg-[#FAF8FF] border-[#EDE6FF] hover:border-[#8B65F8] hover:bg-[#F5F0FF] shadow-sm'
                                }`}
                              >
                                <div className="min-w-0">
                                  <div className="text-sm font-bold text-[#171936] truncate">{lesson.title}</div>
                                  <div className="text-[11px] text-[#5B5E7B] mt-0.5">
                                    {lesson.duration_minutes} mins • +{lesson.xp_reward} XP
                                  </div>
                                </div>
                                {lesson.completed ? (
                                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                                ) : (
                                  <span className="text-xs font-bold text-[#6540D7] shrink-0">Open →</span>
                                )}
                              </Link>
                            ) : (
                              <div
                                key={lesson.id}
                                className="p-3.5 rounded-2xl border border-[#EDE6FF] bg-[#FAF8FF] flex items-center justify-between gap-3 cursor-not-allowed opacity-70"
                              >
                                <div className="min-w-0">
                                  <div className="text-sm font-bold text-[#5B5E7B] truncate">{lesson.title}</div>
                                  <div className="text-[11px] text-[#8D89A9] mt-0.5">
                                    {lesson.duration_minutes} mins • +{lesson.xp_reward} XP
                                  </div>
                                </div>
                                <Lock className="w-4 h-4 text-[#9B96B8] shrink-0" />
                              </div>
                            )
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Final Assessment Bar */}
                  {course.finalAssessment && (
                    <div className="mt-6 pt-5 border-t border-[#F0EAFF] flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-[#EDE5FF] text-[#6540D7] flex items-center justify-center">
                          <Award className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="font-extrabold text-sm text-[#171936]">{course.finalAssessment.title}</div>
                          <div className="text-xs text-[#5B5E7B]">
                            {course.finalAssessment.questionCount} questions • Pass {course.finalAssessment.passPercentage}%+ • +
                            {course.finalAssessment.xpReward} XP
                          </div>
                        </div>
                      </div>

                      {course.finalAssessment.passed ? (
                        <Link
                          to={`/assessments/${course.slug}`}
                          className="px-4 py-2 rounded-full bg-[#E2F6EA] border border-[#BCE8CC] text-emerald-700 text-xs font-bold inline-flex items-center gap-1.5"
                        >
                          <CheckCircle2 className="w-4 h-4" /> Assessment Passed
                        </Link>
                      ) : course.finalAssessment.isReady ? (
                        <Link
                          to={`/assessments/${course.slug}`}
                          className="bloom-btn-primary px-5 py-2 text-xs"
                        >
                          Take Final Assessment →
                        </Link>
                      ) : (
                        <span className="px-4 py-2 rounded-full bg-[#FAF8FF] border border-[#EDE6FF] text-[#5B5E7B] text-xs font-semibold inline-flex items-center gap-1.5">
                          <Lock className="w-3.5 h-3.5" /> Complete all {course.totalLessons} lessons to unlock
                        </span>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2">
            {['all', ...categories].map((cat) => (
              <button
                key={cat}
                onClick={() => setLibCategoryFilter(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                  libCategoryFilter === cat
                    ? 'bg-gradient-to-r from-[#8B65F8] to-[#6540D7] text-white shadow-sm'
                    : 'bg-white text-[#5B5E7B] border border-[#E5DBFF] hover:border-[#8B65F8] hover:text-[#171936]'
                }`}
              >
                {cat === 'all' ? 'All Categories' : cat}
              </button>
            ))}
          </div>

          <div className="bloom-hero-gradient rounded-2xl border border-[#E5DBFF] p-5 flex flex-wrap items-center justify-between gap-4 shadow-card">
            <div>
              <h2 className="text-base font-extrabold text-[#171936]">
                Python Libraries Mastery Exam &amp; Certificate
              </h2>
              <p className="text-xs text-[#524E78] mt-0.5">
                Pass at least 5 library quizzes + 5 library projects + the 30-question Python Libraries Final Assessment to unlock your Libraries Certificate.
              </p>
            </div>
            <Link to="/assessments/python-libraries" className="bloom-btn-primary px-5 py-2 text-xs shrink-0">
              Take Libraries Final Exam →
            </Link>
          </div>

          {visibleLibCategories.map((cat) => (
            <div key={cat} className="bloom-card p-6">
              <div className="flex items-center gap-2 mb-4">
                {categoryIcons[cat] || <Package className="w-4 h-4 text-[#6540D7]" />}
                <h2 className="text-lg font-extrabold text-[#171936]">{cat}</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {libraries
                  .filter((l) => l.category === cat)
                  .map((lib) =>
                    lib.isUnlocked ? (
                      <Link
                        key={lib.id}
                        to={`/libraries/${lib.slug}`}
                        className="p-5 rounded-2xl border border-[#EDE6FF] hover:border-[#8B65F8] hover:shadow-card-hover transition bg-[#FAF8FF] flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-lg font-extrabold text-[#171936]">{lib.name}</h3>
                            <div className="flex items-center gap-1.5">
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-[#E2F6EA] text-emerald-700">
                                <Unlock className="w-3 h-3" /> Unlocked
                              </span>
                              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold capitalize bg-[#EDE5FF] text-[#6540D7]">
                                {lib.difficulty}
                              </span>
                            </div>
                          </div>
                          <p className="text-xs text-[#4A4969] mt-2 leading-relaxed">{lib.introduction}</p>
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {lib.prerequisites.map((pre) => (
                              <span
                                key={pre}
                                className="text-[10.5px] px-2 py-0.5 rounded-md bg-white border border-[#EDE6FF] text-[#5B5E7B] font-medium"
                              >
                                Prereq: {pre}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className="mt-4 pt-3 border-t border-[#EDE6FF] flex items-center justify-between text-xs">
                          <code className="text-emerald-800 bg-[#EEFBF3] border border-[#CBEFD8] px-2 py-0.5 rounded font-mono">
                            {lib.install_command}
                          </code>
                          <span className="font-bold text-[#6540D7]">Explore Guide →</span>
                        </div>
                      </Link>
                    ) : (
                      <div
                        key={lib.id}
                        className="p-5 rounded-2xl border border-[#EDE6FF] bg-[#FAF8FF]/70 flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-lg font-bold text-[#5B5E7B]">{lib.name}</h3>
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F3F1FA] text-[#6E6B8F]">
                              <Lock className="w-3 h-3" /> Locked
                            </span>
                          </div>
                          <p className="text-xs text-[#6E6B8F] mt-2 leading-relaxed">{lib.introduction}</p>
                          <div className="mt-3 p-3 rounded-xl bg-[#FFF8EC] border border-[#F6DFB8] text-[11.5px] text-amber-800">
                            <strong>Prerequisites needed:</strong>
                            {lib.missingLevel && <div className="capitalize">• Unlock {lib.missingLevel} Python level</div>}
                            {lib.missingLessons.map((ml) => (
                              <div key={ml.slug}>• Complete lesson: {ml.title}</div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )
                  )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
