import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Bot,
  Bug,
  CheckCircle2,
  Code2,
  Crown,
  Dna,
  Flame,
  FolderKanban,
  Lock,
  Play,
  Sparkles,
  Sprout,
  Star,
  Target,
  TrendingUp,
  Trophy,
  Users,
} from 'lucide-react';
import { apiRequest } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

interface DashboardData {
  stats: {
    totalXp: number;
    currentLevel: number;
    levelTitle: string;
    nextLevelXp: number;
    earnedBadges: number;
    overallProgressPct: number;
    completedLessons: number;
    totalLessons: number;
    completedCourses: number;
    currentStreak: number;
    longestStreak: number;
    projectsDone?: number;
    codingQuestionsSolved?: number;
    learningTimeHours?: number;
    beginnerProjectsVerified?: number;
    friendsCount?: number;
    pendingFriendRequests?: number;
  };
  courseProgress?: {
    beginner: number;
    intermediate: number;
    advanced: number;
    libraries: number;
  };
  activeAnnouncements?: Array<{
    id: string;
    title: string;
    content: string;
    level: string;
  }>;
  continueLesson: { slug: string; title: string; course_title: string } | null;
  popularCourses: Array<{
    id: string;
    slug: string;
    title: string;
    description: string;
    level: string;
    totalLessons: number;
    completedLessons: number;
    progressPct: number;
    isUnlocked?: boolean;
  }>;
  dailyChallenge: {
    id: string;
    slug: string;
    title: string;
    difficulty: string;
    estimated_minutes: number;
    xp_reward: number;
  } | null;
  achievements: Array<{
    id: string;
    slug: string;
    title: string;
    color: string;
    unlocked_at: string | null;
  }>;
}

interface DnaSummaryPayload {
  weeklyTrend: Array<{
    day: string;
    label: string;
    minutes: number;
    lessonsCompleted: number;
  }>;
  summary: {
    quizAccuracy: number;
    challengesPassed: number;
    bugsFixed: number;
    projectsCompleted: number;
  };
}

interface FriendPreview {
  id: string;
  username: string;
  full_name: string;
  avatar_url?: string | null;
}

interface CommunityPreviewPayload {
  leaderboard: Array<{
    id: string;
    username: string;
    full_name: string;
  }>;
}

interface CertificatesPreviewPayload {
  certificates: Array<{ id: string }>;
}

const HexMedalIcon: React.FC<{ color: string; unlocked: boolean }> = ({ color, unlocked }) => {
  const palettes: Record<string, { outer: string; inner: string; ring: string }> = {
    gold: { outer: '#F59E0B', inner: '#FEF3C7', ring: '#D97706' },
    purple: { outer: '#8B5CF6', inner: '#EDE9FE', ring: '#6D28D9' },
    blue: { outer: '#3B82F6', inner: '#DBEAFE', ring: '#1D4ED8' },
    emerald: { outer: '#10B981', inner: '#D1FAE5', ring: '#047857' },
  };
  const pal = palettes[color] || palettes.gold;
  return (
    <svg
      className={`w-8 h-9 shrink-0 transition-transform group-hover:scale-105 ${unlocked ? '' : 'opacity-45 grayscale'}`}
      viewBox="0 0 36 40"
      fill="none"
    >
      <polygon
        points="18,2 33,10 33,28 18,36 3,28 3,10"
        fill={pal.outer}
        stroke={pal.ring}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <polygon points="18,7 28,12.5 28,25.5 18,31 8,25.5 8,12.5" fill={pal.inner} opacity="0.35" />
      <path d="M18 12.5L20 16.5L24.5 17.2L21.2 20.3L22 24.8L18 22.7L14 24.8L14.8 20.3L11.5 17.2L16 16.5Z" fill="#FFFFFF" />
    </svg>
  );
};

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState<DashboardData | null>(null);
  const [dna, setDna] = useState<DnaSummaryPayload | null>(null);
  const [friends, setFriends] = useState<FriendPreview[]>([]);
  const [communityCount, setCommunityCount] = useState<number>(0);
  const [earnedCertsCount, setEarnedCertsCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest<DashboardData>('/dashboard'),
      apiRequest<DnaSummaryPayload>('/analytics/dna').catch(() => null),
      apiRequest<{ friends: FriendPreview[] }>('/friends').catch(() => null),
      apiRequest<CommunityPreviewPayload>('/community').catch(() => null),
      apiRequest<CertificatesPreviewPayload>('/certificates').catch(() => null),
    ])
      .then(([dashRes, dnaRes, friendsRes, communityRes, certsRes]) => {
        if (!active) return;
        setData(dashRes);
        if (dnaRes) setDna(dnaRes);
        if (friendsRes?.friends) setFriends(friendsRes.friends);
        if (communityRes?.leaderboard) setCommunityCount(communityRes.leaderboard.length);
        if (certsRes?.certificates) setEarnedCertsCount(certsRes.certificates.length);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load dashboard');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const chartSeries = useMemo(() => {
    const raw =
      dna?.weeklyTrend && dna.weeklyTrend.length > 0
        ? dna.weeklyTrend
        : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((label, idx) => ({
            day: String(idx),
            label,
            minutes: 0,
            lessonsCompleted: 0,
          }));

    const scores = raw.map((d) => Math.min(100, d.minutes * 2 + d.lessonsCompleted * 20));
    const maxScore = Math.max(100, ...scores);
    const width = 300;
    const height = 84;
    const padX = 14;
    const padY = 12;
    const stepX = (width - padX * 2) / Math.max(1, raw.length - 1);

    const points = raw.map((d, i) => {
      const val = scores[i];
      const x = padX + i * stepX;
      const y = height - padY - (val / maxScore) * (height - padY * 2);
      return { x, y, val, label: d.label, minutes: d.minutes, lessons: d.lessonsCompleted };
    });

    const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
    const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(height - padY).toFixed(1)} L ${points[0].x.toFixed(1)} ${(height - padY).toFixed(1)} Z`;

    let peakIdx = points.length - 1;
    let bestVal = -1;
    points.forEach((p, idx) => {
      if (p.val >= bestVal) {
        bestVal = p.val;
        peakIdx = idx;
      }
    });

    return { points, linePath, areaPath, width, height, peak: points[peakIdx] };
  }, [dna]);

  if (loading) {
    return (
      <div className="space-y-3 animate-pulse">
        <div className="h-44 rounded-2xl bg-[#E3E1FD] border border-[#D4D0FA]" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-24 rounded-2xl bg-white border border-[#EBE7FB]" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="lg:col-span-4 h-48 rounded-2xl bg-white border border-[#EBE7FB]" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="bloom-card p-8 text-center">
        <p className="text-rose-600 font-semibold">{error || 'Unable to load dashboard data.'}</p>
      </div>
    );
  }

  const { stats, courseProgress, popularCourses, dailyChallenge, achievements, continueLesson, activeAnnouncements } = data;
  const firstName = (user?.full_name || user?.username || 'Coder').split(' ')[0];

  const primaryCtaTarget = continueLesson ? `/lessons/${continueLesson.slug}` : '/courses';
  const primaryCtaLabel = stats.completedLessons > 0 ? 'Continue Learning' : 'Start Your Journey';

  const beginnerPct = courseProgress?.beginner ?? 0;
  const intermediatePct = courseProgress?.intermediate ?? 0;
  const completedDots = Math.min(4, Math.max(0, Math.round((beginnerPct / 100) * 4)));

  const exploreFeatures = [
    {
      title: 'Coding Challenges',
      subtitle: `${stats.codingQuestionsSolved ?? 0} solved so far`,
      to: '/challenges',
      surface: 'from-[#EAF2FF] to-[#DCE8FE] border-[#CFE0FD]',
      iconBg: 'bg-white text-[#2563EB]',
      icon: <Target className="w-4 h-4" />,
    },
    {
      title: 'Bug Detective',
      subtitle: 'Fix real Python bugs',
      to: '/bug-detective',
      surface: 'from-[#F2EAFF] to-[#E6DAFE] border-[#D8C8FC]',
      iconBg: 'bg-white text-[#7C3AED]',
      icon: <Bug className="w-4 h-4" />,
    },
    {
      title: 'Code Visualizer',
      subtitle: 'Trace line-by-line state',
      to: '/visualizer',
      surface: 'from-[#F9EEF8] to-[#F1DCF3] border-[#E7CAE9]',
      iconBg: 'bg-white text-[#A21CAF]',
      icon: <Play className="w-4 h-4" />,
    },
    {
      title: 'AI Coding Tutor',
      subtitle: 'Get instant Python help',
      to: '/ai-tutor',
      surface: 'from-[#E2F8EC] to-[#CDF2DD] border-[#BBE7CF]',
      iconBg: 'bg-white text-[#059669]',
      icon: <Bot className="w-4 h-4" />,
    },
    {
      title: 'Learning DNA',
      subtitle: 'Track coding strengths',
      to: '/learning-dna',
      surface: 'from-[#FDF0EE] to-[#FBE2DF] border-[#F4D0CB]',
      iconBg: 'bg-white text-[#DB2777]',
      icon: <Dna className="w-4 h-4" />,
    },
    {
      title: 'My Projects',
      subtitle: `${stats.projectsDone ?? 0} projects built`,
      to: '/projects',
      surface: 'from-[#ECF7E6] to-[#DCF0D2] border-[#CBE5BE]',
      iconBg: 'bg-white text-[#15803D]',
      icon: <FolderKanban className="w-4 h-4" />,
    },
  ];

  const roadmapItems = [
    { label: 'Python Basics', course: popularCourses.find((c) => c.level === 'beginner') },
    { label: 'Intermediate Python', course: popularCourses.find((c) => c.level === 'intermediate') },
    { label: 'Advanced Python', course: popularCourses.find((c) => c.level === 'advanced') },
    { label: 'Python Libraries', course: popularCourses.find((c) => c.level === 'libraries') },
  ];

  const ringRadius = 23;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - Math.min(100, Math.max(0, stats.overallProgressPct)) / 100);

  const memberPreview =
    friends.length > 0
      ? friends.slice(0, 5).map((f) => ({
          id: f.id,
          name: f.full_name || f.username,
          avatarUrl: f.avatar_url || null,
        }))
      : [
          {
            id: user?.id || 'me',
            name: firstName,
            avatarUrl: user?.avatar_url || null,
          },
        ];

  return (
    <div className="lg:flex-1 lg:min-h-0 lg:flex lg:flex-col lg:justify-between space-y-3 lg:space-y-2.5">
      {/* Compact Admin Notice if Active */}
      {activeAnnouncements && activeAnnouncements.length > 0 && (
        <div className="shrink-0 rounded-xl bg-white dark:bg-[#1A1D42] border border-[#DDD6FE] dark:border-white/15 px-3 py-1 flex items-center justify-between gap-2 shadow-xs">
          <div className="flex items-center gap-2 min-w-0 text-xs font-semibold text-[#141738] dark:text-white truncate">
            <Sparkles className="w-3.5 h-3.5 text-[#6540D7] shrink-0" />
            <span className="truncate">
              {activeAnnouncements[0].title}:{' '}
              <span className="font-normal text-[#5C5F82] dark:text-slate-300">{activeAnnouncements[0].content}</span>
            </span>
          </div>
          <span className="text-[9.5px] font-bold px-2 py-0.5 rounded-full bg-[#EDE9FE] text-[#5B3EE0] uppercase shrink-0">
            {activeAnnouncements[0].level || 'Notice'}
          </span>
        </div>
      )}

      {/* 1. PANORAMIC HERO BANNER + EXTRACTED ARTWORK + STREAK + FLOATING PROGRESS CARD */}
      <section className="shrink-0 relative rounded-2xl home-hero-gradient border border-[#D8D3FB] dark:border-white/10 shadow-sm lg:mt-1.5">
        <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none">
          <svg className="hidden sm:block absolute left-0 bottom-0 w-20 h-24 opacity-80" viewBox="0 0 96 112" fill="none">
            <path d="M0 112C14 82 32 62 56 54C46 82 28 102 6 112Z" fill="#6366F1" opacity="0.48" />
            <path d="M0 84C18 68 30 48 34 26C16 42 4 62 0 84Z" fill="#4338CA" opacity="0.58" />
          </svg>
        </div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-3 px-5 sm:px-6 py-3 lg:py-0 lg:min-h-[168px]">
          {/* Left Headline & CTA */}
          <div className="lg:w-[39%] py-2 space-y-1.5">
            <h1 className="font-display-serif text-[21px] sm:text-[24px] xl:text-[26px] font-bold text-[#141738] dark:text-white leading-[1.12] tracking-tight">
              Your Personal
              <br />
              Learning &amp; Coding Companion
            </h1>
            <p className="text-xs text-[#3F4369] dark:text-slate-200 max-w-xs leading-snug">
              Learn new skills, build confidence,
              <br />
              and create a brighter future! <span className="text-[#4E3CC9]">♡</span>
            </p>
            <div className="pt-1">
              <Link
                to={primaryCtaTarget}
                className="bloom-btn-primary px-4 py-1.5 text-xs inline-flex items-center gap-1.5"
              >
                <span>{primaryCtaLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Center Extracted Reference Artwork */}
          <div className="hidden md:flex lg:w-[36%] relative self-end justify-center items-end">
            <div className="relative w-full max-w-[355px]">
              <img
                src="/assets/ref/hero-girl-laptop.png"
                alt="CodeBloom learning companion studying Python with laptop and cat"
                className="w-full max-h-[188px] lg:-mt-6 block object-contain object-bottom rounded-br-xl select-none"
                style={{
                  WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 11%, black 98%, transparent 100%)',
                  maskImage: 'linear-gradient(to right, transparent 0%, black 11%, black 98%, transparent 100%)',
                }}
              />
              {/* Live Dynamic Streak Pill positioned cleanly over sky patch */}
              <div
                className="absolute bg-white/95 dark:bg-[#1A1D42]/95 backdrop-blur-sm rounded-xl border border-[#E7E2FA] dark:border-white/15 px-2.5 py-1 shadow-md"
                style={{ top: '19%', right: '1.5%' }}
              >
                <div className="flex items-center gap-1 text-[11px] font-extrabold text-[#141738] dark:text-white whitespace-nowrap">
                  <Flame className="w-3 h-3 text-amber-500 fill-amber-500 shrink-0" />
                  <span>{stats.currentStreak} Day Streak</span>
                </div>
                <div className="text-[9.5px] font-semibold text-amber-600 dark:text-amber-300 whitespace-nowrap">
                  {stats.currentStreak > 0 ? "You're on fire!" : 'Ready to spark!'}
                </div>
              </div>
            </div>
          </div>

          {/* Right Floating White "Your Learning Progress" Card */}
          <div className="lg:w-[25%] py-2">
            <div className="bg-white/95 dark:bg-[#1A1D42]/95 rounded-2xl border border-[#EAE6FA] dark:border-white/15 p-3 shadow-md space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <TrendingUp className="w-3.5 h-3.5 text-[#5B3EE0] shrink-0" />
                  <h2 className="text-[12px] font-bold text-[#141738] dark:text-white truncate">Your Learning Progress</h2>
                </div>
                <span className="text-xs font-extrabold text-[#4E3CC9] dark:text-[#A5B4FC]">{stats.overallProgressPct}%</span>
              </div>

              <div className="space-y-1.5">
                <div>
                  <div className="flex items-center justify-between text-[10.5px] mb-0.5">
                    <span className="font-semibold text-[#2E3259] dark:text-slate-200">Beginner</span>
                    <div className="flex items-center gap-1">
                      <span className="flex items-center gap-0.5">
                        {[0, 1, 2, 3].map((dot) => (
                          <span
                            key={dot}
                            className={`w-1.5 h-1.5 rounded-full ${
                              dot < completedDots ? 'bg-amber-400' : 'bg-slate-200 dark:bg-white/15'
                            }`}
                          />
                        ))}
                      </span>
                      <span className="font-bold text-[#141738] dark:text-white">{beginnerPct}%</span>
                    </div>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[#ECE8FA] dark:bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400"
                      style={{ width: `${beginnerPct}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-[10.5px] mb-0.5">
                    <span className="font-semibold text-[#2E3259] dark:text-slate-200">Intermediate</span>
                    <span className="font-bold text-[#141738] dark:text-white">{intermediatePct}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[#ECE8FA] dark:bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#5B7CFA] to-[#38BDF8]"
                      style={{ width: `${intermediatePct}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-1.5 border-t border-[#EFEAFF] dark:border-white/10 flex items-center justify-between gap-2">
                <div>
                  <div className="text-[10px] font-semibold text-[#5C5F82] dark:text-slate-400">
                    Learning Streak {stats.currentStreak} {stats.currentStreak === 1 ? 'Day' : 'Days'}
                  </div>
                  <div className="text-[11px] font-extrabold text-[#141738] dark:text-white">
                    {stats.totalXp} XP • Lv {stats.currentLevel}
                  </div>
                </div>
                <div className="w-7 h-7 rounded-lg bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-400/20 flex items-center justify-center text-amber-500 shrink-0">
                  <Trophy className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. EXPLORE OUR FEATURES (6 Pastel Horizontal Cards) */}
      <section className="shrink-0 space-y-1.5">
        <div className="flex items-center justify-between px-0.5">
          <div className="flex items-center gap-1.5">
            <Sprout className="w-3.5 h-3.5 text-[#4E3CC9]" />
            <h2 className="text-[13px] font-bold text-[#141738] dark:text-white">Explore Our Features</h2>
          </div>
          <Link
            to="/courses"
            className="text-[11px] font-bold text-[#4E3CC9] dark:text-[#A5B4FC] hover:underline inline-flex items-center gap-1"
          >
            <span>Explore All</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {exploreFeatures.map((feat) => (
            <Link
              key={feat.to}
              to={feat.to}
              className={`group rounded-2xl bg-gradient-to-b ${feat.surface} dark:from-[#1C204A] dark:to-[#181B40] border dark:border-white/10 px-2.5 py-2 flex flex-col items-center text-center justify-between gap-1 shadow-xs hover:-translate-y-0.5 hover:shadow-md transition`}
            >
              <div className={`w-8 h-8 rounded-full ${feat.iconBg} dark:bg-white/10 shadow-xs flex items-center justify-center`}>
                {feat.icon}
              </div>
              <div className="min-w-0">
                <div className="text-[11.5px] font-bold text-[#141738] dark:text-white leading-tight">{feat.title}</div>
                <div className="text-[10px] text-[#55597E] dark:text-slate-300 mt-0.5 leading-tight truncate">{feat.subtitle}</div>
              </div>
              <span className="self-end w-4 h-4 rounded-full bg-white/85 dark:bg-white/10 flex items-center justify-center text-[#3B3F66] dark:text-slate-200 group-hover:bg-[#5B3EE0] group-hover:text-white transition">
                <ArrowRight className="w-2.5 h-2.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. MIDDLE 3-COLUMN BENTO: Roadmap + Analytics + AI Assistant */}
      <section className="lg:flex-[1.2] lg:min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3">
        {/* Card A: Your Personalized Learning Roadmap */}
        <div className="lg:col-span-4 rounded-2xl bg-gradient-to-br from-[#FFFFFF] via-[#F7FCF9] to-[#DCEFE3] dark:from-[#1A1D42] dark:to-[#16233B] border border-[#DCEEE4] dark:border-white/10 p-3 pb-8 shadow-sm flex flex-col justify-between relative overflow-hidden">
          <div className="flex items-center justify-between gap-2 mb-1.5 relative z-10">
            <div className="flex items-center gap-1.5 min-w-0">
              <Crown className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <h2 className="text-[12px] font-bold text-[#141738] dark:text-white whitespace-nowrap">
                Your Personalized Learning Roadmap
              </h2>
            </div>
            <Link
              to="/courses"
              className="text-[10.5px] font-bold text-[#4E3CC9] dark:text-[#A5B4FC] hover:underline shrink-0 inline-flex items-center gap-0.5"
            >
              View Details <ArrowRight className="w-2.5 h-2.5" />
            </Link>
          </div>

          <div className="grid grid-cols-12 gap-2 items-center flex-1 relative z-10">
            <div className="col-span-3 flex flex-col items-center text-center">
              <div className="relative w-14 h-14 flex items-center justify-center">
                <svg className="w-14 h-14 -rotate-90" viewBox="0 0 58 58">
                  <circle cx="29" cy="29" r={ringRadius} fill="none" stroke="#E5E7EB" strokeWidth="5.5" className="dark:stroke-white/10" />
                  <circle
                    cx="29"
                    cy="29"
                    r={ringRadius}
                    fill="none"
                    stroke="#5B45DF"
                    strokeWidth="5.5"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                  />
                </svg>
                <span className="absolute text-xs font-extrabold text-[#141738] dark:text-white">
                  {stats.overallProgressPct}%
                </span>
              </div>
              <div className="text-[9.5px] font-semibold text-[#4B4F78] dark:text-slate-300 mt-0.5 leading-tight">
                Overall Progress
              </div>
              <span className="mt-0.5 text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300 whitespace-nowrap">
                {stats.completedLessons}/{stats.totalLessons}
              </span>
            </div>

            <div className="col-span-9 space-y-1">
              {roadmapItems.map((item) => {
                const c = item.course;
                const pct = c?.progressPct ?? 0;
                const unlocked = c ? c.isUnlocked !== false : item.label === 'Python Basics' || item.label === 'Python Libraries';
                const statusBadge =
                  pct >= 100
                    ? { text: 'Completed ✓', cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300', dot: 'bg-emerald-500' }
                    : unlocked && pct > 0
                    ? { text: 'In Progress', cls: 'bg-[#EDE9FE] text-[#5B3EE0] dark:bg-[#7555D9]/25 dark:text-[#C4B5FD]', dot: 'bg-[#6540D7]' }
                    : unlocked
                    ? { text: 'Upcoming', cls: 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300', dot: 'bg-slate-400' }
                    : { text: 'Locked', cls: 'bg-amber-50 text-amber-700 dark:bg-white/10 dark:text-slate-400', dot: 'bg-amber-400' };

                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => navigate('/courses')}
                    className="w-full flex items-center justify-between gap-2 px-2 py-1 rounded-lg bg-white/95 dark:bg-[#1E224A] border border-[#E6ECE9] dark:border-white/10 hover:border-[#7555D9]/40 transition text-left"
                  >
                    <span className="flex items-center gap-1.5 min-w-0">
                      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${statusBadge.dot}`} />
                      <span className="text-[10.5px] font-bold text-[#141738] dark:text-white whitespace-nowrap">{item.label}</span>
                    </span>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full shrink-0 inline-flex items-center gap-0.5 ${statusBadge.cls}`}>
                      {!unlocked && <Lock className="w-2.5 h-2.5" />}
                      {statusBadge.text}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <img
            src="/assets/ref/roadmap-trail.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-8 object-cover object-bottom opacity-95"
          />
        </div>

        {/* Card B: Coding & Skill Analytics (Crisp White Card) */}
        <div className="lg:col-span-4 bg-white dark:bg-[#1B183E] rounded-2xl border border-[#EBE7FB] dark:border-white/15 p-3 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <TrendingUp className="w-3.5 h-3.5 text-[#5B3EE0] shrink-0" />
              <h2 className="text-[12.5px] font-bold text-[#141738] dark:text-white truncate">Coding &amp; Skill Analytics</h2>
            </div>
            <Link
              to="/learning-dna"
              className="text-[10.5px] font-bold text-[#4E3CC9] dark:text-[#A5B4FC] hover:underline shrink-0 inline-flex items-center gap-0.5"
            >
              View Insights <ArrowRight className="w-2.5 h-2.5" />
            </Link>
          </div>

          <div className="flex items-center justify-center gap-4 text-[10px] font-semibold text-[#5C5F82] dark:text-slate-300">
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[#6366F1]" /> Weekly Activity
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-sky-400" /> Accuracy ({dna?.summary?.quizAccuracy ?? 0}%)
            </span>
          </div>

          <div className="relative flex-1 flex flex-col justify-center min-h-0">
            <svg className="w-full h-[78px] overflow-visible" viewBox={`0 0 ${chartSeries.width} ${chartSeries.height}`}>
              <defs>
                <linearGradient id="analyticsFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366F1" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#6366F1" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              {[20, 46, 72].map((y) => (
                <line
                  key={y}
                  x1="10"
                  y1={y}
                  x2={chartSeries.width - 10}
                  y2={y}
                  stroke="#EFEAFF"
                  strokeDasharray="3 3"
                  className="dark:stroke-white/10"
                />
              ))}
              <path d={chartSeries.areaPath} fill="url(#analyticsFill)" />
              <path d={chartSeries.linePath} fill="none" stroke="#6366F1" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              {chartSeries.points.map((pt, idx) => (
                <circle
                  key={idx}
                  cx={pt.x}
                  cy={pt.y}
                  r={pt === chartSeries.peak ? 4 : 2.5}
                  fill={pt === chartSeries.peak ? '#141738' : '#FFFFFF'}
                  stroke="#6366F1"
                  strokeWidth="2"
                />
              ))}
            </svg>
            <div className="flex items-center justify-between px-2 text-[9.5px] font-semibold text-[#707498] dark:text-slate-400">
              {chartSeries.points.map((pt, i) => (
                <span key={i}>{pt.label}</span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#EFEAFF] dark:border-white/10">
            <div className="flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <div className="leading-tight">
                <div className="text-[11px] font-extrabold text-[#141738] dark:text-white">{popularCourses.length} Tracks</div>
                <div className="text-[9.5px] text-[#6B6F94]">{stats.completedCourses} Done</div>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400 shrink-0" />
              <div className="leading-tight">
                <div className="text-[11px] font-extrabold text-[#141738] dark:text-white">{stats.earnedBadges}</div>
                <div className="text-[9.5px] text-[#6B6F94]">Badges</div>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-sky-500 shrink-0" />
              <div className="leading-tight">
                <div className="text-[11px] font-extrabold text-[#141738] dark:text-white">{communityCount}</div>
                <div className="text-[9.5px] text-[#6B6F94]">Learners</div>
              </div>
            </div>
          </div>
        </div>

        {/* Card C: AI Learning Assistant (Dark Navy Cosmic Card matching Reference) */}
        <div className="lg:col-span-4 rounded-2xl bg-[#111541] border border-[#2D337A] p-3 text-white shadow-md flex items-center justify-between gap-2 overflow-hidden relative">
          <div className="flex-1 min-w-0 space-y-2 relative z-10">
            <div>
              <h2 className="text-[13.5px] font-extrabold text-white inline-flex items-center gap-1.5">
                <span>AI Learning Assistant</span>
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              </h2>
              <p className="text-[10.5px] text-[#B8BBE5]">Ask anything, get instant help!</p>
            </div>

            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => navigate('/ai-tutor')}
                className="w-full text-left px-2.5 py-1.5 rounded-xl bg-white/95 hover:bg-white text-[#141738] text-[10.5px] font-medium leading-snug shadow-sm transition"
              >
                &ldquo;Explain recursion in simple words...&rdquo;
              </button>
              <button
                type="button"
                onClick={() => navigate('/ai-tutor')}
                className="w-full text-left px-2.5 py-1.5 rounded-xl bg-white/95 hover:bg-white text-[#141738] text-[10.5px] font-medium leading-snug shadow-sm transition"
              >
                &ldquo;Suggest a roadmap for Data Science...&rdquo;
              </button>
            </div>

            <Link
              to="/ai-tutor"
              className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white text-[#141738] font-bold text-[11px] shadow-sm hover:bg-[#EDE9FE] transition"
            >
              <span>Chat Now</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="hidden sm:flex items-end justify-end shrink-0 -mr-2 -mb-3 self-end">
            <img
              src="/assets/ref/ai-robot-grad.png"
              alt="CodeBloom AI Learning Assistant Robot reading Python book"
              className="w-[116px] xl:w-[126px] h-auto object-contain select-none"
            />
          </div>
        </div>
      </section>

      {/* 4. BOTTOM 4-COLUMN BENTO: Today's Challenge + My Achievements + Community + Career Opportunities */}
      <section className="lg:flex-1 lg:min-h-0 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        {/* Bottom 1: Today's Challenge */}
        <div className="rounded-2xl bg-gradient-to-br from-[#FFFDF9] to-[#FCEEE1] dark:from-[#1A1D42] dark:to-[#231D46] border border-[#F3E7DA] dark:border-white/10 p-3 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <h3 className="text-[12.5px] font-bold text-[#141738] dark:text-white">Today&apos;s Challenge</h3>
            </div>
            <p className="text-[10.5px] text-[#5C5F82] dark:text-slate-300">Complete the mission and earn rewards!</p>
          </div>

          <div className="flex items-center justify-between gap-2 my-1">
            <div className="min-w-0 space-y-1">
              <div className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[#141738] dark:text-white leading-tight">
                <Target className="w-3.5 h-3.5 text-[#5B3EE0] shrink-0" />
                <span className="line-clamp-2">{dailyChallenge?.title || 'Reverse a String'}</span>
              </div>
              <div className="text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                +{dailyChallenge?.xp_reward ?? 50} XP • {dailyChallenge?.difficulty || 'Easy'}
              </div>
            </div>
            <img
              src="/assets/ref/challenge-gift.png"
              alt="Daily Challenge Reward"
              className="w-14 h-14 object-contain shrink-0 select-none"
            />
          </div>

          <Link
            to="/challenges"
            className="w-fit inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#171B44] hover:bg-[#272D66] text-white text-[11px] font-bold shadow-xs transition"
          >
            <span>Start Challenge</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {/* Bottom 2: My Achievements (Crisp White Card with Hexagonal Medals) */}
        <div className="bg-white dark:bg-[#1B183E] rounded-2xl border border-[#EBE7FB] dark:border-white/15 p-3 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-amber-500" />
              <h3 className="text-[12.5px] font-bold text-[#141738] dark:text-white">My Achievements</h3>
            </div>
            <Link
              to="/achievements"
              className="text-[10.5px] font-bold text-[#4E3CC9] dark:text-[#A5B4FC] hover:underline inline-flex items-center gap-0.5"
            >
              View All <ArrowRight className="w-2.5 h-2.5" />
            </Link>
          </div>

          <div className="grid grid-cols-5 gap-1 my-1">
            {achievements.slice(0, 5).map((ach, idx) => {
              const unlocked = Boolean(ach.unlocked_at);
              const fallbackColors = ['gold', 'purple', 'blue', 'emerald', 'gold'];
              const badgeColor = ach.color || fallbackColors[idx % fallbackColors.length];
              return (
                <Link
                  key={ach.id}
                  to="/achievements"
                  className="flex flex-col items-center text-center group"
                  title={ach.title}
                >
                  <HexMedalIcon color={badgeColor} unlocked={unlocked} />
                  <span className="text-[9px] font-semibold text-[#2E3259] dark:text-slate-300 mt-1 line-clamp-2 leading-tight">
                    {ach.title}
                  </span>
                </Link>
              );
            })}
          </div>

          <div className="text-[10px] font-semibold text-[#5C5F82] dark:text-slate-400">
            {stats.earnedBadges} of {achievements.length} unlocked • {stats.totalXp} XP total
          </div>
        </div>

        {/* Bottom 3: Join Our Coding Community */}
        <div className="rounded-2xl bg-gradient-to-br from-[#FFFDF9] to-[#F2F4FF] dark:from-[#1A1D42] dark:to-[#1E2252] border border-[#E5E8FA] dark:border-white/10 p-3 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#4E3CC9]" />
              <h3 className="text-[12.5px] font-bold text-[#141738] dark:text-white">Join Our Coding Community</h3>
            </div>
            <p className="text-[10.5px] text-[#5C5F82] dark:text-slate-300">Connect • Learn • Grow Together</p>
          </div>

          <div className="my-1 flex items-center justify-between gap-1.5">
            <div className="flex items-center -space-x-1.5">
              {memberPreview.map((m) => (
                <div
                  key={m.id}
                  title={m.name}
                  className="w-7 h-7 rounded-full border-2 border-white dark:border-[#1A1D42] bg-gradient-to-br from-[#7C5CE6] to-[#5B3EE0] flex items-center justify-center text-white text-[10px] font-bold overflow-hidden shadow-xs"
                >
                  {m.avatarUrl ? (
                    <img src={m.avatarUrl} alt={m.name} className="w-full h-full object-cover" />
                  ) : (
                    m.name.slice(0, 1).toUpperCase()
                  )}
                </div>
              ))}
            </div>
            <div className="px-2 py-0.5 rounded-lg bg-white dark:bg-white/10 border border-[#E5E2FA] dark:border-white/15 text-center">
              <div className="text-[11px] font-extrabold text-[#141738] dark:text-white">{stats.friendsCount ?? friends.length}</div>
              <div className="text-[9px] font-semibold text-[#5C5F82] dark:text-slate-300">Friends</div>
            </div>
            <div className="px-2 py-0.5 rounded-lg bg-white dark:bg-white/10 border border-[#E5E2FA] dark:border-white/15 text-center">
              <div className="text-[11px] font-extrabold text-[#141738] dark:text-white">{communityCount}</div>
              <div className="text-[9px] font-semibold text-[#5C5F82] dark:text-slate-300">Learners</div>
            </div>
          </div>

          <Link
            to="/friends"
            className="w-fit inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#171B44] hover:bg-[#272D66] text-white text-[11px] font-bold shadow-xs transition"
          >
            <span>Join Community</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {/* Bottom 4: Career Opportunities & Python Certificates */}
        <div className="rounded-2xl bg-gradient-to-br from-[#FFFDF9] to-[#FCF3DE] dark:from-[#1A1D42] dark:to-[#24203F] border border-[#F2E6D2] dark:border-white/10 p-3 shadow-sm flex flex-col justify-between relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex items-center gap-1.5">
              <Code2 className="w-3.5 h-3.5 text-[#4E3CC9]" />
              <h3 className="text-[12.5px] font-bold text-[#141738] dark:text-white">Career Opportunities</h3>
            </div>
            <p className="text-[10.5px] text-[#5C5F82] dark:text-slate-300">
              Verified Certificates, Python Tracks &amp; More!
            </p>
          </div>

          <div className="my-1 relative z-10">
            <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-white dark:bg-white/10 border border-[#EADCC4] dark:border-white/15 text-[#141738] dark:text-white">
              {earnedCertsCount} Earned Certificate{earnedCertsCount === 1 ? '' : 's'}
            </span>
          </div>

          <Link
            to="/certificates"
            className="relative z-10 w-fit inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#171B44] hover:bg-[#272D66] text-white text-[11px] font-bold shadow-xs transition"
          >
            <span>Explore Now</span>
            <ArrowRight className="w-3 h-3" />
          </Link>

          <img
            src="/assets/ref/career-cap-scrolls.png"
            alt="Certificates and Python career paths"
            className="pointer-events-none absolute right-0 bottom-0 w-20 h-auto object-contain select-none"
          />
        </div>
      </section>
    </div>
  );
};
