import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Code2,
  Edit3,
  ExternalLink,
  Flame,
  FolderKanban,
  Layers,
  Settings,
  ShieldCheck,
  Sparkles,
  Terminal,
  Trophy,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { apiRequest, ApiError } from '@/lib/api';

interface DnaTopicDetail {
  topic_category: string;
  mastery_score: number;
  quiz_accuracy: number;
  quizzes_attempted: number;
  challenges_solved: number;
  bugs_fixed: number;
  lessons_completed: number;
  total_lessons: number;
  completion_pct: number;
}

interface DnaSummary {
  quizAttempts: number;
  quizAccuracy: number;
  challengeSubmissions: number;
  challengesPassed: number;
  bugsFixed?: number;
  projectsCompleted?: number;
  totalStudySeconds?: number;
  completedLessons: number;
  totalLessons: number;
  activeDays?: number;
  currentStreak?: number;
  longestStreak?: number;
}

interface CourseItem {
  id: string;
  slug: string;
  title: string;
  level: string;
  totalLessons: number;
  completedLessons: number;
  progressPct: number;
  isUnlocked: boolean;
  modules: Array<{
    id: string;
    title: string;
    lessons: Array<{ id: string; slug: string; title: string; completed: boolean; locked: boolean }>;
  }>;
}

interface ProjectSummaryItem {
  id: string;
  slug: string;
  title: string;
  level: string;
  xp_reward: number;
  submission: {
    status: string;
    verified?: boolean;
    score: number;
    submitted_at?: string;
    updated_at?: string;
  } | null;
}

interface ChallengeSummaryItem {
  id: string;
  slug: string;
  title: string;
  difficulty: string;
  challenge_type: string;
  topic_category: string;
  xp_reward: number;
  solved: boolean;
  attemptsCount?: number;
}

interface AchievementRow {
  id: string;
  title: string;
  description: string;
  xp_bonus: number;
  reward_avatar_frame: string | null;
  unlocked_at: string | null;
}

interface MascotRow {
  id: string;
  name: string;
  title: string;
  outfit_key: string;
  unlocked: boolean;
}

interface CertificateRow {
  id: string;
  certificate_code: string;
  recipient_name: string;
  course_title: string;
  level: string;
  completion_percentage: number;
  issued_at: string;
}

interface ExecHistoryRow {
  id: string;
  source: string;
  code: string;
  exit_code: number;
  execution_time_ms: number;
  created_at: string;
}

const TOPIC_DISPLAY: Record<string, string> = {
  basics: 'Variables & Basics',
  operators: 'Operators & Expressions',
  control_flow: 'Conditional Statements',
  loops: 'Loops & Iteration',
  strings: 'Strings',
  lists: 'Lists',
  tuples: 'Tuples',
  sets: 'Sets',
  dictionaries: 'Dictionaries',
  data_structures: 'Lists & Dictionaries',
  functions: 'Functions',
  oop: 'Object-Oriented Programming',
  file_handling: 'File Handling',
  exceptions: 'Exception Handling',
  advanced_concepts: 'Advanced Concepts',
  libraries: 'Python Libraries',
};

function formatTopicName(key: string): string {
  return TOPIC_DISPLAY[key] || key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatStudyTime(totalSeconds?: number): string {
  const secs = Number(totalSeconds || 0);
  if (secs < 60) return `${secs}s`;
  const mins = Math.round(secs / 60);
  if (mins < 60) return `${mins}m`;
  const hrs = (mins / 60).toFixed(1);
  return `${hrs}h`;
}

export const ProfilePage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [username, setUsername] = useState(user?.username || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar_url || '');
  const [skillLevel, setSkillLevel] = useState<'beginner' | 'intermediate' | 'advanced'>(
    user?.skill_level || 'beginner'
  );
  const [editOpen, setEditOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [xpInfo, setXpInfo] = useState<{ total_xp: number; current_level: number; level_title: string } | null>(null);
  const [dnaSummary, setDnaSummary] = useState<DnaSummary | null>(null);
  const [topicDetails, setTopicDetails] = useState<DnaTopicDetail[]>([]);
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [projects, setProjects] = useState<ProjectSummaryItem[]>([]);
  const [challenges, setChallenges] = useState<ChallengeSummaryItem[]>([]);
  const [achievements, setAchievements] = useState<AchievementRow[]>([]);
  const [mascots, setMascots] = useState<MascotRow[]>([]);
  const [certificates, setCertificates] = useState<CertificateRow[]>([]);
  const [execHistory, setExecHistory] = useState<ExecHistoryRow[]>([]);

  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setFullName(user.full_name || '');
    setUsername(user.username || '');
    setBio(user.bio || '');
    setAvatarUrl(user.avatar_url || '');
    setSkillLevel(user.skill_level || 'beginner');
  }, [user]);

  const loadProfileData = useCallback(async () => {
    setLoading(true);
    try {
      const [meRes, dnaRes, courseRes, projRes, chRes, achRes, mascotRes, certRes, execRes] = await Promise.all([
        apiRequest<{ xp: { total_xp: number; current_level: number; level_title: string } }>('/auth/me').catch(() => null),
        apiRequest<{ summary: DnaSummary; topicDetails: DnaTopicDetail[] }>('/analytics/dna').catch(() => null),
        apiRequest<{ courses: CourseItem[] }>('/courses').catch(() => null),
        apiRequest<{ projects: ProjectSummaryItem[] }>('/projects').catch(() => null),
        apiRequest<{ challenges: ChallengeSummaryItem[] }>('/challenges').catch(() => null),
        apiRequest<{ achievements: AchievementRow[] }>('/achievements').catch(() => null),
        apiRequest<{ mascots: MascotRow[] }>('/mascots').catch(() => null),
        apiRequest<{ certificates: CertificateRow[] }>('/certificates').catch(() => null),
        apiRequest<{ history: ExecHistoryRow[] }>('/playground/history').catch(() => null),
      ]);

      if (meRes?.xp) setXpInfo(meRes.xp);
      if (dnaRes) {
        setDnaSummary(dnaRes.summary);
        setTopicDetails(dnaRes.topicDetails || []);
      }
      if (courseRes?.courses) setCourses(courseRes.courses);
      if (projRes?.projects) setProjects(projRes.projects);
      if (chRes?.challenges) setChallenges(chRes.challenges);
      if (achRes?.achievements) setAchievements(achRes.achievements);
      if (mascotRes?.mascots) setMascots(mascotRes.mascots);
      if (certRes?.certificates) setCertificates(certRes.certificates);
      if (execRes?.history) setExecHistory(execRes.history);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProfileData();
  }, [loadProfileData]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    setErr('');
    setSaving(true);
    try {
      await apiRequest('/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify({ fullName, username, bio, avatarUrl, skillLevel }),
      });
      await refreshUser();
      setMsg('Student profile updated successfully!');
      setEditOpen(false);
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  const overallProgressPct = useMemo(() => {
    if (!dnaSummary || !dnaSummary.totalLessons) return 0;
    return Math.round((dnaSummary.completedLessons / dnaSummary.totalLessons) * 100);
  }, [dnaSummary]);

  const coursesInProgressCount = useMemo(
    () => courses.filter((c) => c.isUnlocked && c.progressPct < 100 && (c.completedLessons > 0 || c.level === 'beginner')).length,
    [courses]
  );

  const earnedAchievements = useMemo(() => achievements.filter((a) => Boolean(a.unlocked_at)), [achievements]);
  const unlockedOutfits = useMemo(() => mascots.filter((m) => m.unlocked && m.outfit_key !== 'default'), [mascots]);

  const completedProjects = useMemo(
    () => projects.filter((p) => Boolean(p.submission?.verified)).slice(0, 6),
    [projects]
  );
  const inProgressProjects = useMemo(
    () => projects.filter((p) => p.submission && !p.submission.verified).slice(0, 6),
    [projects]
  );
  const solvedChallenges = useMemo(() => challenges.filter((c) => c.solved).slice(0, 6), [challenges]);

  // Only show skills with real recorded activity (no invented random proficiency!)
  const practicedSkills = useMemo(
    () =>
      topicDetails.filter(
        (t) =>
          t.lessons_completed > 0 ||
          t.quizzes_attempted > 0 ||
          t.challenges_solved > 0 ||
          t.bugs_fixed > 0
      ),
    [topicDetails]
  );

  const joinDateStr = user?.created_at
    ? new Date(user.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
    : 'Recently joined';

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* A. Profile Header */}
      <div className="bloom-hero-gradient rounded-3xl p-6 sm:p-7 border border-[#E5DBFF] shadow-card flex flex-wrap items-center justify-between gap-6">
        <div className="flex items-start sm:items-center gap-4 min-w-0">
          <div className="w-20 h-20 rounded-2xl overflow-hidden bg-gradient-to-br from-[#8B65F8] to-[#6540D7] flex items-center justify-center text-white text-3xl font-black shadow-sm border-2 border-white shrink-0">
            {user?.avatar_url ? (
              <img src={user.avatar_url} alt={user.username} className="w-full h-full object-cover" />
            ) : (
              (user?.full_name || user?.username || 'C').slice(0, 1).toUpperCase()
            )}
          </div>
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-[#171936] truncate">
                {user?.full_name || user?.username}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-white/85 border border-[#DFD2FF] text-[11px] font-bold text-[#5E3AC4] capitalize">
                {user?.role || 'student'}
              </span>
              {xpInfo && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#EDE5FF] text-[11px] font-bold text-[#6540D7]">
                  Level {xpInfo.current_level} • {xpInfo.level_title} ({xpInfo.total_xp} XP)
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-[#524E78]">
              <span className="text-[#6540D7] font-bold">@{user?.username}</span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-[#6540D7]" /> Joined {joinDateStr}
              </span>
              <span className="capitalize">
                Track Goal: <strong>{user?.skill_level || 'beginner'}</strong>
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#383654] max-w-2xl pt-0.5">
              {user?.bio ? user.bio : 'No bio added yet. Click Edit Profile to introduce yourself and set your Python learning goals.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setEditOpen((o) => !o);
              setMsg('');
              setErr('');
            }}
            data-testid="profile-edit-toggle"
            className="bloom-btn-primary px-4 py-2 text-xs sm:text-sm inline-flex items-center gap-1.5"
          >
            {editOpen ? <X className="w-4 h-4" /> : <Edit3 className="w-4 h-4" />}
            <span>{editOpen ? 'Close Editor' : 'Edit Profile'}</span>
          </button>
          <Link
            to="/settings"
            className="px-4 py-2 rounded-full bg-white border border-[#DFD2FF] hover:border-[#7555D9] text-xs sm:text-sm font-bold text-[#171936] inline-flex items-center gap-1.5 transition"
          >
            <Settings className="w-4 h-4 text-[#6540D7]" />
            <span>Account Settings</span>
          </Link>
        </div>
      </div>

      {msg && <div className="p-3.5 rounded-2xl bg-[#EEFBF3] border border-[#CBEFD8] text-emerald-800 text-xs font-semibold">{msg}</div>}
      {err && <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">{err}</div>}

      {/* G. Edit Profile Form (Toggleable) */}
      {editOpen && (
        <div className="bloom-card p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <UserIcon className="w-5 h-5 text-[#6540D7]" />
            <h2 className="text-base font-extrabold text-[#171936]">Edit Student Profile</h2>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#5B5E7B] mb-1">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#5B5E7B] mb-1">Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#5B5E7B] mb-1">Avatar Photo URL</label>
                <input
                  type="url"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-4 py-2.5 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#5B5E7B] mb-1">Learning Goal Track</label>
                <select
                  value={skillLevel}
                  onChange={(e) => setSkillLevel(e.target.value as 'beginner' | 'intermediate' | 'advanced')}
                  className="w-full px-4 py-2.5 rounded-xl text-sm"
                >
                  <option value="beginner">Beginner Track</option>
                  <option value="intermediate">Intermediate Track</option>
                  <option value="advanced">Advanced Track</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#5B5E7B] mb-1">Short Bio</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Share what you are learning or building with Python..."
                className="w-full px-4 py-2.5 rounded-xl text-sm"
              />
            </div>

            <div className="flex items-center gap-3">
              <button type="submit" disabled={saving} className="bloom-btn-primary px-6 py-2.5 text-sm">
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                className="px-4 py-2.5 rounded-full bg-[#FAF8FF] border border-[#EDE6FF] text-xs font-bold text-[#5B5E7B]"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* B. Learning Overview (100% Real Saved Stats) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {[
          {
            label: 'Learning Days',
            value: dnaSummary?.activeDays ?? 0,
            sub: formatStudyTime(dnaSummary?.totalStudySeconds),
            icon: Calendar,
            tone: 'bg-[#EDE5FF] text-[#6540D7]',
          },
          {
            label: 'Current Streak',
            value: `${dnaSummary?.currentStreak ?? 0}d`,
            sub: `Best: ${dnaSummary?.longestStreak ?? 0}d`,
            icon: Flame,
            tone: 'bg-[#FFF3DC] text-amber-600',
          },
          {
            label: 'Lessons Done',
            value: `${dnaSummary?.completedLessons ?? 0}/${dnaSummary?.totalLessons ?? 0}`,
            sub: 'Curriculum',
            icon: BookOpen,
            tone: 'bg-[#E2F6EA] text-emerald-700',
          },
          {
            label: 'Challenges Solved',
            value: dnaSummary?.challengesPassed ?? 0,
            sub: `${dnaSummary?.quizAccuracy ?? 0}% quiz acc.`,
            icon: Code2,
            tone: 'bg-[#E8F1FF] text-blue-600',
          },
          {
            label: 'Projects Done',
            value: dnaSummary?.projectsCompleted ?? 0,
            sub: `${inProgressProjects.length} in progress`,
            icon: FolderKanban,
            tone: 'bg-[#F5F0FF] text-[#6540D7]',
          },
          {
            label: 'Active Courses',
            value: coursesInProgressCount,
            sub: `${courses.length} total`,
            icon: Layers,
            tone: 'bg-[#FFF1EA] text-orange-600',
          },
          {
            label: 'Overall Progress',
            value: `${overallProgressPct}%`,
            sub: `${certificates.length} cert(s)`,
            icon: Award,
            tone: 'bg-[#EEFBF3] text-emerald-700',
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="bloom-card p-3.5 space-y-1.5">
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${stat.tone}`}>
                <Icon className="w-4 h-4" />
              </div>
              <div className="text-lg font-black text-[#171936] leading-tight">{loading ? '—' : stat.value}</div>
              <div className="text-[11px] font-bold text-[#171936]">{stat.label}</div>
              <div className="text-[10.5px] text-[#5B5E7B]">{stat.sub}</div>
            </div>
          );
        })}
      </div>

      {/* C. Course Progress */}
      <div className="bloom-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-extrabold text-[#171936] flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#6540D7]" /> Course Progress
          </h2>
          <Link to="/courses" className="text-xs font-bold text-[#6540D7] hover:underline inline-flex items-center gap-1">
            Browse All Courses <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {courses.length === 0 ? (
          <div className="text-xs text-[#5B5E7B] py-4">Loading course progress...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {courses.map((course) => {
              const allLessons = course.modules.flatMap((m) => m.lessons);
              const nextLesson = allLessons.find((l) => !l.completed && !l.locked) || allLessons[0];
              return (
                <div key={course.id} className="rounded-2xl border border-[#EDE6FF] bg-[#FAF8FF] p-4 flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#EDE5FF] text-[#5E3AC4] text-[10.5px] font-bold capitalize">
                        {course.level}
                      </span>
                      <span className="text-xs font-black text-[#6540D7]">{course.progressPct}%</span>
                    </div>
                    <h3 className="font-extrabold text-sm text-[#171936]">{course.title}</h3>
                    <div className="text-xs text-[#5B5E7B]">
                      {course.completedLessons} of {course.totalLessons} topics completed
                    </div>
                    <div className="h-2 rounded-full bg-white border border-[#EDE6FF] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#8B65F8] to-[#6540D7]"
                        style={{ width: `${course.progressPct}%` }}
                      />
                    </div>
                  </div>

                  {course.isUnlocked && nextLesson ? (
                    <Link
                      to={`/lessons/${nextLesson.slug}`}
                      className="text-xs font-bold text-[#6540D7] hover:underline inline-flex items-center gap-1"
                    >
                      {course.progressPct === 100 ? 'Review Course Lessons' : 'Continue Learning'} <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  ) : (
                    <span className="text-[11px] font-semibold text-[#5B5E7B]">
                      Complete previous level assessment to unlock
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* D. Skills & Learning Strengths + E. Achievements & Certificates */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* D. Skills Derived Strictly from Real Progress */}
        <div className="lg:col-span-6 bloom-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-[#171936] flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#6540D7]" /> Skills &amp; Learning Strengths
            </h2>
            <Link to="/learning-dna" className="text-xs font-bold text-[#6540D7] hover:underline">
              Open Learning DNA
            </Link>
          </div>

          {practicedSkills.length === 0 ? (
            <div className="p-4 rounded-2xl bg-[#FAF8FF] border border-[#EDE6FF] text-xs text-[#5B5E7B]">
              Complete Python lessons, quizzes, or coding challenges to measure real topic proficiency here.
            </div>
          ) : (
            <div className="space-y-3">
              {practicedSkills.slice(0, 8).map((sk) => {
                const score = Math.round(sk.mastery_score);
                return (
                  <div key={sk.topic_category} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#171936]">{formatTopicName(sk.topic_category)}</span>
                      <span className="text-[#5B5E7B] font-semibold">
                        {sk.lessons_completed}/{sk.total_lessons} lessons • <strong className="text-[#6540D7]">{score}%</strong>
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#F1ECFF] overflow-hidden">
                      <div
                        className={`h-full rounded-full ${score >= 70 ? 'bg-emerald-500' : 'bg-gradient-to-r from-[#8B65F8] to-[#6540D7]'}`}
                        style={{ width: `${Math.min(100, Math.max(4, score))}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* E. Achievements, Rewards & Certificates */}
        <div className="lg:col-span-6 bloom-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-[#171936] flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500" /> Achievements &amp; Certificates
            </h2>
            <div className="flex items-center gap-3 text-xs font-bold">
              <Link to="/achievements" className="text-[#6540D7] hover:underline">All Badges</Link>
              <Link to="/certificates" className="text-[#6540D7] hover:underline">Certificates</Link>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <div className="text-xs font-bold text-[#5B5E7B] mb-2">
                Earned Achievements ({earnedAchievements.length}/{achievements.length})
              </div>
              {earnedAchievements.length === 0 ? (
                <div className="p-3 rounded-xl bg-[#FAF8FF] border border-[#EDE6FF] text-xs text-[#5B5E7B]">
                  No badges earned yet. Finish your first lesson or challenge to unlock one!
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {earnedAchievements.slice(0, 6).map((a) => (
                    <span
                      key={a.id}
                      title={a.description}
                      className="px-3 py-1 rounded-full bg-[#EDE5FF] text-[#5E3AC4] text-xs font-bold inline-flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> {a.title}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {unlockedOutfits.length > 0 && (
              <div>
                <div className="text-xs font-bold text-[#5B5E7B] mb-1.5">Unlocked Rewards</div>
                <div className="flex flex-wrap gap-2">
                  {unlockedOutfits.map((m) => (
                    <span key={m.id} className="px-3 py-1 rounded-full bg-[#FFF3DC] text-amber-800 text-xs font-bold">
                      {m.name} ({m.title})
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-2 border-t border-[#F2ECFF]">
              <div className="text-xs font-bold text-[#5B5E7B] mb-2">
                Earned Certificates ({certificates.length})
              </div>
              {certificates.length === 0 ? (
                <div className="p-3 rounded-xl bg-[#FAF8FF] border border-[#EDE6FF] text-xs text-[#5B5E7B]">
                  Pass a course assessment and verify required projects to earn an official CodeBloom certificate.
                </div>
              ) : (
                <div className="space-y-2">
                  {certificates.map((cert) => (
                    <div
                      key={cert.id}
                      className="p-3 rounded-xl bg-[#EEFBF3] border border-[#CBEFD8] flex flex-wrap items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <div className="font-extrabold text-[#171936] flex items-center gap-1.5">
                          <ShieldCheck className="w-4 h-4 text-emerald-600" />
                          {cert.course_title}
                        </div>
                        <div className="text-[11px] text-emerald-800">
                          Code: <span className="font-mono font-bold">{cert.certificate_code}</span> • {cert.completion_percentage}%
                        </div>
                      </div>
                      <Link
                        to={`/verify/${cert.certificate_code}`}
                        className="px-3 py-1 rounded-full bg-white border border-emerald-200 text-emerald-700 font-bold inline-flex items-center gap-1 hover:bg-emerald-50"
                      >
                        Verify <ExternalLink className="w-3 h-3" />
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* F. Projects & Recent Coding Activity + G. Account Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bloom-card p-5 sm:p-6 space-y-4">
          <h2 className="text-base font-extrabold text-[#171936] flex items-center gap-2">
            <Terminal className="w-5 h-5 text-[#6540D7]" /> Projects &amp; Recent Coding Activity
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-2">
              <div className="font-bold text-[#5B5E7B]">Projects ({completedProjects.length} Completed • {inProgressProjects.length} Active)</div>
              {completedProjects.length === 0 && inProgressProjects.length === 0 ? (
                <div className="p-3 rounded-xl bg-[#FAF8FF] border border-[#EDE6FF] text-[#5B5E7B]">
                  No project submissions yet. <Link to="/projects" className="text-[#6540D7] font-bold hover:underline">Explore My Projects →</Link>
                </div>
              ) : (
                <div className="space-y-2">
                  {[...completedProjects, ...inProgressProjects].slice(0, 5).map((p) => (
                    <Link
                      key={p.id}
                      to={`/projects?slug=${p.slug}`}
                      className="block p-3 rounded-xl bg-[#FAF8FF] border border-[#EDE6FF] hover:border-[#7555D9] transition"
                    >
                      <div className="flex items-center justify-between gap-2 font-bold text-[#171936]">
                        <span className="truncate">{p.title}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] ${p.submission?.verified ? 'bg-[#E2F6EA] text-emerald-700' : 'bg-blue-50 text-blue-700'}`}>
                          {p.submission?.verified ? 'Completed' : 'In Progress'}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#5B5E7B] capitalize mt-0.5">{p.level} • +{p.xp_reward} XP</div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <div className="font-bold text-[#5B5E7B]">Recently Solved Coding Challenges ({solvedChallenges.length})</div>
              {solvedChallenges.length === 0 ? (
                <div className="p-3 rounded-xl bg-[#FAF8FF] border border-[#EDE6FF] text-[#5B5E7B]">
                  No challenges solved yet. <Link to="/challenges" className="text-[#6540D7] font-bold hover:underline">Solve a Challenge →</Link>
                </div>
              ) : (
                <div className="space-y-2">
                  {solvedChallenges.slice(0, 5).map((ch) => (
                    <Link
                      key={ch.id}
                      to={`/challenges?slug=${ch.slug}`}
                      className="block p-3 rounded-xl bg-[#FAF8FF] border border-[#EDE6FF] hover:border-[#7555D9] transition"
                    >
                      <div className="flex items-center justify-between gap-2 font-bold text-[#171936]">
                        <span className="truncate">{ch.title}</span>
                        <span className="px-2 py-0.5 rounded-full bg-[#E2F6EA] text-emerald-700 text-[10px]">
                          +{ch.xp_reward} XP
                        </span>
                      </div>
                      <div className="text-[11px] text-[#5B5E7B] capitalize mt-0.5">
                        {ch.difficulty} • {formatTopicName(ch.topic_category)}
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          {execHistory.length > 0 && (
            <div className="pt-3 border-t border-[#F2ECFF] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#5B5E7B]">Recent Python Runs</span>
                <Link to="/playground" className="font-bold text-[#6540D7] hover:underline">Open Compiler →</Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {execHistory.slice(0, 4).map((h) => (
                  <div key={h.id} className="p-2.5 rounded-xl bg-[#19163B] text-white font-mono space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-sans text-[#B6AFD8]">
                      <span className="capitalize">{h.source.replace(/_/g, ' ')}</span>
                      <span className={h.exit_code === 0 ? 'text-emerald-300' : 'text-rose-300'}>
                        Exit {h.exit_code} • {h.execution_time_ms}ms
                      </span>
                    </div>
                    <div className="truncate text-[11px] text-emerald-200">{h.code.split('\n')[0]}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* G. Safe Read-Only Account Summary */}
        <div className="lg:col-span-4 bloom-card p-5 sm:p-6 space-y-4">
          <h2 className="text-base font-extrabold text-[#171936] flex items-center gap-2">
            <UserIcon className="w-5 h-5 text-[#6540D7]" /> Account Information
          </h2>
          <div className="space-y-2.5 text-xs">
            <div className="p-3 rounded-xl bg-[#FAF8FF] border border-[#EDE6FF]">
              <div className="text-[#5B5E7B] font-semibold">Email</div>
              <div className="font-bold text-[#171936] break-all mt-0.5">{user?.email}</div>
            </div>
            <div className="p-3 rounded-xl bg-[#FAF8FF] border border-[#EDE6FF]">
              <div className="text-[#5B5E7B] font-semibold">Username &amp; Role</div>
              <div className="font-bold text-[#171936] mt-0.5 capitalize">
                @{user?.username} • {user?.role}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#FAF8FF] border border-[#EDE6FF]">
              <div className="text-[#5B5E7B] font-semibold">Preferred Language</div>
              <div className="font-bold text-[#171936] mt-0.5">
                {user?.preferred_language === 'hi' ? 'Hindi' : 'English'}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#FAF8FF] border border-[#EDE6FF] flex items-center justify-between">
              <div>
                <div className="text-[#5B5E7B] font-semibold">Total Study Time</div>
                <div className="font-bold text-[#171936] mt-0.5">{formatStudyTime(dnaSummary?.totalStudySeconds)}</div>
              </div>
              <Clock className="w-4 h-4 text-[#6540D7]" />
            </div>
          </div>

          <Link
            to="/settings"
            className="w-full px-4 py-2.5 rounded-full bg-[#F5F0FF] border border-[#DFD2FF] hover:border-[#7555D9] text-xs font-bold text-[#5E3AC4] inline-flex items-center justify-center gap-1.5 transition"
          >
            <Settings className="w-3.5 h-3.5" /> Manage Security &amp; Preferences
          </Link>
        </div>
      </div>
    </div>
  );
};
