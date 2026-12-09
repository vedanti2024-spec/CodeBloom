import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  CheckCircle2,
  ClipboardList,
  Eye,
  KeyRound,
  PlusCircle,
  Search,
  ShieldAlert,
  Trash2,
  UserCheck,
  UserX,
  Users,
  X,
} from 'lucide-react';
import { apiRequest, ApiError } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

interface AdminOverview {
  stats: {
    students: number;
    lessons: number;
    completions: number;
    codeRuns: number;
    certificates: number;
    challenges: number;
    projectsCount?: number;
    pendingReports?: number;
  };
  recentUsers: Array<{
    id: string;
    username: string;
    full_name?: string;
    email: string;
    role: string;
    is_active?: boolean;
    must_rotate_password?: boolean;
    total_xp: number;
    lessons_done?: number;
    projects_verified?: number;
    created_at: string;
  }>;
  assessments?: Array<{
    id: string;
    title: string;
    pass_percentage: number;
    question_count: number;
  }>;
  auditLogs?: Array<{
    id: string;
    action: string;
    target_type: string;
    target_id: string;
    details: string;
    admin_username?: string;
    created_at: string;
  }>;
  recentActivity: Array<{
    username: string;
    action: string;
    target: string;
    timestamp: string;
  }>;
  reports?: Array<{
    id: string;
    reporter_username: string;
    target_type: 'post' | 'comment';
    target_id: string;
    reason: string;
    status: 'pending' | 'resolved' | 'dismissed';
    post_title?: string;
    post_content?: string;
    comment_content?: string;
    created_at: string;
  }>;
  announcements?: Array<{
    id: string;
    title: string;
    content: string;
    level: string;
    is_active: boolean;
    created_at: string;
  }>;
}

export const AdminPage: React.FC = () => {
  const { user } = useAuth();
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [courses, setCourses] = useState<Array<{ id: string; title: string }>>([]);
  const [userSearch, setUserSearch] = useState('');
  const [questionForm, setQuestionForm] = useState({
    quizId: '',
    prompt: '',
    opt0: '',
    opt1: '',
    opt2: '',
    opt3: '',
    correctOptionIndex: 0,
    explanation: '',
  });
  const [studentModal, setStudentModal] = useState<{
    student: { username: string; full_name: string; email: string; total_xp: number; current_streak: number; total_study_seconds: number };
    completedLessons: Array<{ title: string; level: string }>;
    projectSubmissions: Array<{ title: string; level: string; verified: number }>;
  } | null>(null);

  const [lessonForm, setLessonForm] = useState({
    courseId: '',
    slug: '',
    title: '',
    explanation: '',
    codeExample: 'print("Hello Admin Lesson")',
    expectedOutput: 'Hello Admin Lesson',
    xpReward: 30,
  });
  const [challengeForm, setChallengeForm] = useState({
    slug: '',
    title: '',
    description: '',
    difficulty: 'easy',
    xpReward: 50,
  });
  const [announceForm, setAnnounceForm] = useState({ title: '', content: '', level: 'info' });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const loadData = async (q = userSearch) => {
    const [ov, cRes] = await Promise.all([
      apiRequest<AdminOverview>(`/admin/overview${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`),
      apiRequest<{ courses: Array<{ id: string; title: string }> }>('/courses'),
    ]);
    setOverview(ov);
    setCourses(cRes.courses);
    if (cRes.courses[0] && !lessonForm.courseId) {
      setLessonForm((f) => ({ ...f, courseId: cRes.courses[0].id }));
    }
    if (ov.assessments?.[0] && !questionForm.quizId) {
      setQuestionForm((f) => ({ ...f, quizId: ov.assessments![0].id }));
    }
  };

  const handleToggleUserStatus = async (targetId: string, currentlyActive: boolean) => {
    setMsg('');
    setErr('');
    try {
      await apiRequest(`/admin/students/${targetId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !currentlyActive }),
      });
      setMsg(currentlyActive ? 'Student account deactivated & active sessions revoked.' : 'Student account restored.');
      void loadData();
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'Unable to update account status.');
    }
  };

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionForm.quizId) return;
    setMsg('');
    setErr('');
    try {
      await apiRequest(`/admin/quizzes/${questionForm.quizId}/questions`, {
        method: 'POST',
        body: JSON.stringify({
          questionType: 'mcq',
          prompt: questionForm.prompt,
          options: [questionForm.opt0, questionForm.opt1, questionForm.opt2, questionForm.opt3].filter(Boolean),
          correctOptionIndex: questionForm.correctOptionIndex,
          explanation: questionForm.explanation,
        }),
      });
      setMsg('Added question to Final Assessment bank!');
      setQuestionForm((f) => ({ ...f, prompt: '', opt0: '', opt1: '', opt2: '', opt3: '', explanation: '' }));
      void loadData();
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'Failed to add question.');
    }
  };

  useEffect(() => {
    void loadData('');
  }, []);

  const handleInspectStudent = async (id: string) => {
    const res = await apiRequest<NonNullable<typeof studentModal>>(`/admin/students/${id}`);
    setStudentModal(res);
  };

  const handleAddAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    setErr('');
    try {
      await apiRequest('/admin/announcements', {
        method: 'POST',
        body: JSON.stringify(announceForm),
      });
      setAnnounceForm({ title: '', content: '', level: 'info' });
      setMsg('Platform announcement published!');
      void loadData();
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'Failed to create announcement.');
    }
  };

  const handleModeration = async (reportId: string, deleteTarget: boolean, status: 'resolved' | 'dismissed') => {
    await apiRequest(`/admin/reports/${reportId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, deleteTarget }),
    });
    setMsg(deleteTarget ? 'Flagged content removed and report resolved.' : `Report marked as ${status}.`);
    void loadData();
  };

  const handleAddLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    setErr('');
    try {
      await apiRequest('/admin/lessons', {
        method: 'POST',
        body: JSON.stringify(lessonForm),
      });
      setMsg('New Python lesson created!');
      setLessonForm((f) => ({ ...f, slug: '', title: '', explanation: '' }));
      void loadData();
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'Failed to create lesson.');
    }
  };

  const handleAddChallenge = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    setErr('');
    try {
      await apiRequest('/admin/challenges', {
        method: 'POST',
        body: JSON.stringify({
          ...challengeForm,
          testCases: [{ input: '"hi"', expected: 'hi' }],
        }),
      });
      setMsg('New coding challenge created!');
      setChallengeForm({ slug: '', title: '', description: '', difficulty: 'easy', xpReward: 50 });
      void loadData();
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'Failed to create challenge.');
    }
  };

  if (!overview) return <div className="bloom-card p-8 text-center text-[#5B5E7B]">Loading admin metrics...</div>;

  return (
    <div className="space-y-6">
      <div className="bloom-hero-gradient rounded-3xl border border-[#E5DBFF] shadow-card p-6 flex items-center gap-3.5">
        <div className="w-12 h-12 rounded-2xl bg-[#FFF3DC] border border-amber-200 text-amber-600 flex items-center justify-center shrink-0">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#171936]">CodeBloom Admin Command Center</h1>
          <p className="text-xs text-[#524E78] font-medium">
            Manage Python curriculum, inspect student progress, post announcements, and moderate community reports.
          </p>
        </div>
      </div>

      {user?.must_rotate_password && (
        <div className="p-4 rounded-2xl bg-[#FFF8EC] border border-[#F6DFB8] text-amber-900 text-xs flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-semibold">
            <KeyRound className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              Security Recommendation: You are currently signed in with the initial bootstrap admin password. Rotate it now in Settings.
            </span>
          </div>
          <Link to="/settings" className="px-3.5 py-1.5 rounded-full bg-amber-500 hover:bg-amber-600 text-white font-extrabold transition">
            Change Admin Password →
          </Link>
        </div>
      )}

      {msg && <div className="p-3 rounded-xl bg-[#EEFBF3] border border-[#CBEFD8] text-emerald-800 text-xs font-semibold">{msg}</div>}
      {err && <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">{err}</div>}

      {/* Overview Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3.5">
        {[
          { label: 'Students', value: overview.stats.students },
          { label: 'Lessons', value: overview.stats.lessons },
          { label: 'Completions', value: overview.stats.completions },
          { label: 'Code Runs', value: overview.stats.codeRuns },
          { label: 'Challenges', value: overview.stats.challenges },
          { label: 'Projects', value: overview.stats.projectsCount ?? 0 },
          { label: 'Certificates', value: overview.stats.certificates },
          { label: 'Open Reports', value: overview.stats.pendingReports ?? 0 },
        ].map((s) => (
          <div key={s.label} className="bloom-card p-4 text-center">
            <div className="text-2xl font-black text-[#171936]">{s.value}</div>
            <div className="text-[11px] font-semibold text-[#5B5E7B] mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Announcements & Moderation Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bloom-card p-6 space-y-4">
          <h2 className="font-extrabold text-[#171936] text-sm flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#6540D7]" /> Platform Announcements
          </h2>
          <form onSubmit={handleAddAnnouncement} className="space-y-2.5">
            <div className="grid grid-cols-3 gap-2">
              <input
                required
                placeholder="Announcement title"
                value={announceForm.title}
                onChange={(e) => setAnnounceForm({ ...announceForm, title: e.target.value })}
                className="col-span-2 px-3 py-2 rounded-xl text-xs"
              />
              <select
                value={announceForm.level}
                onChange={(e) => setAnnounceForm({ ...announceForm, level: e.target.value })}
                className="px-3 py-2 rounded-xl text-xs"
              >
                <option value="info">Info</option>
                <option value="feature">Feature</option>
                <option value="challenge">Challenge</option>
              </select>
            </div>
            <textarea
              required
              rows={2}
              placeholder="Message shown on student dashboard..."
              value={announceForm.content}
              onChange={(e) => setAnnounceForm({ ...announceForm, content: e.target.value })}
              className="w-full px-3 py-2 rounded-xl text-xs"
            />
            <button className="bloom-btn-primary px-4 py-2 text-xs">
              Publish Announcement
            </button>
          </form>

          <div className="space-y-2 max-h-44 overflow-y-auto">
            {overview.announcements?.map((a) => (
              <div key={a.id} className="p-3 rounded-xl bg-[#FAF8FF] border border-[#EDE6FF] text-xs flex justify-between gap-2">
                <div>
                  <div className="font-bold text-[#171936]">{a.title}</div>
                  <div className="text-[#5B5E7B]">{a.content}</div>
                </div>
                <button
                  onClick={async () => {
                    await apiRequest(`/admin/announcements/${a.id}`, { method: 'DELETE' });
                    void loadData();
                  }}
                  className="text-rose-500 hover:text-rose-700 shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Community Moderation Queue */}
        <div className="bloom-card p-6 space-y-3">
          <h2 className="font-extrabold text-[#171936] text-sm flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-500" /> Community Moderation Queue
          </h2>
          {!overview.reports || overview.reports.length === 0 ? (
            <div className="text-xs text-[#5B5E7B] py-8 text-center">No reported posts or comments right now.</div>
          ) : (
            <div className="space-y-2.5 max-h-72 overflow-y-auto">
              {overview.reports.map((r) => (
                <div key={r.id} className="p-3.5 rounded-xl border border-[#EDE6FF] bg-[#FAF8FF] text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#171936]">
                      Flagged {r.target_type} by @{r.reporter_username}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        r.status === 'pending'
                          ? 'bg-[#FFF3DC] text-amber-800'
                          : 'bg-[#E2F6EA] text-emerald-700'
                      }`}
                    >
                      {r.status}
                    </span>
                  </div>
                  <div className="text-rose-600 font-medium">Reason: {r.reason}</div>
                  {(r.post_title || r.comment_content) && (
                    <div className="p-2 rounded bg-white border border-[#EDE6FF] text-[#4A4969] line-clamp-2">
                      {r.post_title ? `${r.post_title}: ${r.post_content}` : r.comment_content}
                    </div>
                  )}
                  {r.status === 'pending' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => void handleModeration(r.id, true, 'resolved')}
                        className="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold"
                      >
                        Delete Content
                      </button>
                      <button
                        onClick={() => void handleModeration(r.id, false, 'dismissed')}
                        className="px-3 py-1 rounded-lg bg-white border border-[#EDE6FF] text-[#5B5E7B] hover:text-[#171936] font-bold"
                      >
                        Dismiss Report
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add Lesson & Add Challenge */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <form onSubmit={handleAddLesson} className="bloom-card p-6 space-y-3">
          <h2 className="font-extrabold text-[#171936] text-sm flex items-center gap-2">
            <PlusCircle className="w-4 h-4 text-[#6540D7]" /> Add Python Lesson
          </h2>
          <select
            value={lessonForm.courseId}
            onChange={(e) => setLessonForm({ ...lessonForm, courseId: e.target.value })}
            className="w-full px-3 py-2 rounded-xl text-xs"
          >
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-2.5">
            <input
              required
              placeholder="slug-name"
              value={lessonForm.slug}
              onChange={(e) => setLessonForm({ ...lessonForm, slug: e.target.value })}
              className="px-3 py-2 rounded-xl text-xs font-mono"
            />
            <input
              required
              placeholder="Lesson Title"
              value={lessonForm.title}
              onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
              className="px-3 py-2 rounded-xl text-xs"
            />
          </div>
          <textarea
            required
            rows={2}
            placeholder="Lesson explanation..."
            value={lessonForm.explanation}
            onChange={(e) => setLessonForm({ ...lessonForm, explanation: e.target.value })}
            className="w-full px-3 py-2 rounded-xl text-xs"
          />
          <textarea
            required
            rows={2}
            value={lessonForm.codeExample}
            onChange={(e) => setLessonForm({ ...lessonForm, codeExample: e.target.value })}
            className="w-full px-3 py-2 rounded-xl text-xs font-mono"
          />
          <button className="bloom-btn-primary px-4 py-2 text-xs">Create Lesson</button>
        </form>

        <form onSubmit={handleAddChallenge} className="bloom-card p-6 space-y-3">
          <h2 className="font-extrabold text-[#171936] text-sm flex items-center gap-2">
            <PlusCircle className="w-4 h-4 text-emerald-600" /> Add Coding Challenge
          </h2>
          <div className="grid grid-cols-2 gap-2.5">
            <input
              required
              placeholder="challenge-slug"
              value={challengeForm.slug}
              onChange={(e) => setChallengeForm({ ...challengeForm, slug: e.target.value })}
              className="px-3 py-2 rounded-xl text-xs font-mono"
            />
            <input
              required
              placeholder="Challenge Title"
              value={challengeForm.title}
              onChange={(e) => setChallengeForm({ ...challengeForm, title: e.target.value })}
              className="px-3 py-2 rounded-xl text-xs"
            />
          </div>
          <textarea
            required
            rows={2}
            placeholder="Problem description (must use def solve(...))..."
            value={challengeForm.description}
            onChange={(e) => setChallengeForm({ ...challengeForm, description: e.target.value })}
            className="w-full px-3 py-2 rounded-xl text-xs"
          />
          <div className="grid grid-cols-2 gap-2.5">
            <select
              value={challengeForm.difficulty}
              onChange={(e) => setChallengeForm({ ...challengeForm, difficulty: e.target.value })}
              className="px-3 py-2 rounded-xl text-xs"
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
            <input
              type="number"
              value={challengeForm.xpReward}
              onChange={(e) => setChallengeForm({ ...challengeForm, xpReward: Number(e.target.value) })}
              className="px-3 py-2 rounded-xl text-xs"
            />
          </div>
          <button className="px-4 py-2 rounded-full bg-gradient-to-r from-emerald-500 to-green-600 text-white text-xs font-bold shadow-sm hover:opacity-95 transition">
            Create Challenge
          </button>
        </form>
      </div>

      {/* Student Search & Inspection Table */}
      <div className="bloom-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-extrabold text-[#171936] text-sm flex items-center gap-2">
            <Users className="w-4 h-4 text-[#6540D7]" /> Registered Accounts &amp; Progress Inspection
          </h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void loadData(userSearch);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              placeholder="Search student username or email..."
              className="px-3.5 py-1.5 rounded-xl text-xs"
            />
            <button className="bloom-btn-primary px-3.5 py-1.5 text-xs inline-flex items-center gap-1">
              <Search className="w-3.5 h-3.5" /> Filter
            </button>
          </form>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-[#EDE6FF] text-[#5B5E7B]">
                <th className="py-2 pr-3">Username</th>
                <th className="py-2 pr-3">Email</th>
                <th className="py-2 pr-3">Role</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2 pr-3">XP</th>
                <th className="py-2 pr-3">Lessons</th>
                <th className="py-2 pr-3">Projects</th>
                <th className="py-2">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2ECFF] text-[#171936]">
              {overview.recentUsers.map((u) => {
                const active = u.is_active !== false;
                return (
                  <tr key={u.id} className="hover:bg-[#FAF8FF] transition">
                    <td className="py-2.5 pr-3 font-bold text-[#171936]">@{u.username}</td>
                    <td className="py-2.5 pr-3 text-[#5B5E7B]">{u.email}</td>
                    <td className="py-2.5 pr-3 capitalize text-[#6540D7] font-semibold">{u.role}</td>
                    <td className="py-2.5 pr-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          active ? 'bg-[#E2F6EA] text-emerald-700' : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {active ? 'Active' : 'Deactivated'}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 font-bold text-[#6540D7]">{u.total_xp} XP</td>
                    <td className="py-2.5 pr-3">{u.lessons_done ?? 0}</td>
                    <td className="py-2.5 pr-3">{u.projects_verified ?? 0}</td>
                    <td className="py-2.5 flex items-center gap-3">
                      <button
                        onClick={() => void handleInspectStudent(u.id)}
                        className="text-[#6540D7] hover:underline inline-flex items-center gap-1 font-bold"
                      >
                        <Eye className="w-3.5 h-3.5" /> View
                      </button>
                      {u.role !== 'admin' && (
                        <button
                          onClick={() => void handleToggleUserStatus(u.id, active)}
                          className={`inline-flex items-center gap-1 font-bold hover:underline ${
                            active ? 'text-rose-600' : 'text-emerald-600'
                          }`}
                        >
                          {active ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                          {active ? 'Deactivate' : 'Restore'}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Assessment Bank Creator + Admin Audit Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <form onSubmit={handleAddQuestion} className="bloom-card p-6 space-y-3">
          <h2 className="font-extrabold text-[#171936] text-sm flex items-center gap-2">
            <PlusCircle className="w-4 h-4 text-[#6540D7]" /> Add Final Assessment Question
          </h2>
          <select
            value={questionForm.quizId}
            onChange={(e) => setQuestionForm({ ...questionForm, quizId: e.target.value })}
            className="w-full px-3 py-2 rounded-xl text-xs"
          >
            {overview.assessments?.map((a) => (
              <option key={a.id} value={a.id}>
                {a.title} ({a.question_count} Qs)
              </option>
            ))}
          </select>
          <input
            required
            placeholder="Question prompt..."
            value={questionForm.prompt}
            onChange={(e) => setQuestionForm({ ...questionForm, prompt: e.target.value })}
            className="w-full px-3 py-2 rounded-xl text-xs"
          />
          <div className="grid grid-cols-2 gap-2">
            <input required placeholder="Option 1" value={questionForm.opt0} onChange={(e) => setQuestionForm({ ...questionForm, opt0: e.target.value })} className="px-3 py-2 rounded-xl text-xs" />
            <input required placeholder="Option 2" value={questionForm.opt1} onChange={(e) => setQuestionForm({ ...questionForm, opt1: e.target.value })} className="px-3 py-2 rounded-xl text-xs" />
            <input placeholder="Option 3" value={questionForm.opt2} onChange={(e) => setQuestionForm({ ...questionForm, opt2: e.target.value })} className="px-3 py-2 rounded-xl text-xs" />
            <input placeholder="Option 4" value={questionForm.opt3} onChange={(e) => setQuestionForm({ ...questionForm, opt3: e.target.value })} className="px-3 py-2 rounded-xl text-xs" />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <select
              value={questionForm.correctOptionIndex}
              onChange={(e) => setQuestionForm({ ...questionForm, correctOptionIndex: Number(e.target.value) })}
              className="px-3 py-2 rounded-xl text-xs"
            >
              <option value={0}>Correct: Option 1</option>
              <option value={1}>Correct: Option 2</option>
              <option value={2}>Correct: Option 3</option>
              <option value={3}>Correct: Option 4</option>
            </select>
            <input
              placeholder="Explanation..."
              value={questionForm.explanation}
              onChange={(e) => setQuestionForm({ ...questionForm, explanation: e.target.value })}
              className="col-span-2 px-3 py-2 rounded-xl text-xs"
            />
          </div>
          <button className="bloom-btn-primary px-4 py-2 text-xs">Add Question</button>
        </form>

        <div className="bloom-card p-6 space-y-3">
          <h2 className="font-extrabold text-[#171936] text-sm flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-[#6540D7]" /> Recent Admin Audit Logs
          </h2>
          {!overview.auditLogs || overview.auditLogs.length === 0 ? (
            <div className="text-xs text-[#5B5E7B] py-8 text-center">Admin moderation and CRUD actions appear here automatically.</div>
          ) : (
            <div className="space-y-2 max-h-60 overflow-y-auto text-xs">
              {overview.auditLogs.map((log) => (
                <div key={log.id} className="p-2.5 rounded-xl bg-[#FAF8FF] border border-[#EDE6FF] flex justify-between gap-2">
                  <div>
                    <span className="font-bold text-[#6540D7]">{log.action}</span>{' '}
                    <span className="text-[#4A4969]">
                      ({log.target_type}) {log.details}
                    </span>
                  </div>
                  <span className="text-[10.5px] text-[#8D89A9] shrink-0">@{log.admin_username || 'admin'}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Student Detail Inspection Modal */}
      {studentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#171936]/55 backdrop-blur-sm p-4">
          <div className="bloom-card max-w-lg w-full p-6 relative space-y-4 max-h-[85vh] overflow-y-auto">
            <button
              onClick={() => setStudentModal(null)}
              className="absolute right-4 top-4 text-[#5B5E7B] hover:text-[#171936]"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-lg font-extrabold text-[#171936]">
              @{studentModal.student.username} — Detailed Progress
            </h3>
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="p-2.5 rounded-xl bg-[#F5F0FF] border border-[#E2D6FF]">
                <div className="font-black text-[#6540D7] text-base">{studentModal.student.total_xp}</div>
                <div className="text-[#5B5E7B]">XP</div>
              </div>
              <div className="p-2.5 rounded-xl bg-[#FFF8EC] border border-[#F6DFB8]">
                <div className="font-black text-amber-600 text-base">{studentModal.student.current_streak}d</div>
                <div className="text-[#5B5E7B]">Streak</div>
              </div>
              <div className="p-2.5 rounded-xl bg-[#EEFBF3] border border-[#CBEFD8]">
                <div className="font-black text-emerald-600 text-base">
                  {(studentModal.student.total_study_seconds / 60).toFixed(0)}m
                </div>
                <div className="text-[#5B5E7B]">Study Time</div>
              </div>
            </div>

            <div>
              <h4 className="font-bold text-xs text-[#6540D7] mb-1.5">
                Completed Lessons ({studentModal.completedLessons.length})
              </h4>
              <div className="max-h-36 overflow-y-auto space-y-1 text-xs">
                {studentModal.completedLessons.map((l, idx) => (
                  <div key={idx} className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-[#FAF8FF] border border-[#EDE6FF] text-[#171936]">
                    <span>{l.title}</span>
                    <span className="uppercase text-[10px] font-bold text-[#6540D7]">{l.level}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-bold text-xs text-[#6540D7] mb-1.5">
                Project Submissions ({studentModal.projectSubmissions.length})
              </h4>
              <div className="space-y-1 text-xs">
                {studentModal.projectSubmissions.map((p, idx) => (
                  <div key={idx} className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-[#FAF8FF] border border-[#EDE6FF] text-[#171936]">
                    <span>{p.title}</span>
                    <span className={`inline-flex items-center gap-1 font-bold ${p.verified ? 'text-emerald-600' : 'text-amber-600'}`}>
                      {p.verified ? <CheckCircle2 className="w-3.5 h-3.5" /> : null}
                      {p.verified ? 'Verified' : 'In Progress'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
