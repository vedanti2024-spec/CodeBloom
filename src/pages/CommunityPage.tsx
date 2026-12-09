import React, { useEffect, useState } from 'react';
import {
  Award,
  Flag,
  Flame,
  Heart,
  MessageCircle,
  Search,
  Send,
  Trash2,
  Trophy,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { apiRequest, ApiError } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { CodeBloomMascot } from '@/components/Mascot';

interface LeaderboardRow {
  id: string;
  username: string;
  full_name: string;
  total_xp: number;
  current_level: number;
  level_title: string;
  current_streak: number | null;
}

interface CommunityPost {
  id: string;
  user_id: string;
  username: string;
  full_name: string;
  active_mascot?: string;
  title: string;
  content: string;
  code_snippet: string;
  likes_count: number;
  likedByMe: boolean;
  created_at: string;
  comments: Array<{
    id: string;
    user_id: string;
    username: string;
    full_name: string;
    content: string;
    created_at: string;
  }>;
}

interface PublicStudentProfile {
  id?: string;
  username: string;
  full_name: string;
  bio?: string;
  avatar_url?: string;
  active_mascot?: string;
  skill_level?: string;
  total_xp?: number;
  current_level?: number;
  level_title?: string;
  current_streak?: number | null;
  followersCount?: number;
  isFollowing?: boolean;
  achievements?: Array<{ title: string; color: string; unlocked_at: string }>;
}

export const CommunityPage: React.FC = () => {
  const { user } = useAuth();
  const [leaderboard, setLeaderboard] = useState<LeaderboardRow[]>([]);
  const [recentWins, setRecentWins] = useState<Array<{ username: string; achievement_title: string; unlocked_at: string }>>([]);
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [followingIds, setFollowingIds] = useState<string[]>([]);

  const [postTitle, setPostTitle] = useState('');
  const [postContent, setPostContent] = useState('');
  const [postCode, setPostCode] = useState('');
  const [showComposer, setShowComposer] = useState(false);
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});

  const [studentQuery, setStudentQuery] = useState('');
  const [studentHits, setStudentHits] = useState<Array<{ id: string; username: string; full_name: string; total_xp: number; level_title: string }>>([]);
  const [viewedProfile, setViewedProfile] = useState<{ privateProfile: boolean; profile?: PublicStudentProfile; username?: string } | null>(null);

  const [reportModal, setReportModal] = useState<{ targetType: 'post' | 'comment'; targetId: string } | null>(null);
  const [reportReason, setReportReason] = useState('');
  const [feedbackMsg, setFeedbackMsg] = useState('');

  const loadCommunity = async () => {
    const res = await apiRequest<{
      leaderboard: LeaderboardRow[];
      recentWins: typeof recentWins;
      posts: CommunityPost[];
      followingIds: string[];
    }>('/community');
    setLeaderboard(res.leaderboard);
    setRecentWins(res.recentWins);
    setPosts(res.posts);
    setFollowingIds(res.followingIds || []);
  };

  useEffect(() => {
    void loadCommunity();
  }, []);

  useEffect(() => {
    if (!studentQuery.trim()) {
      setStudentHits([]);
      return;
    }
    const t = setTimeout(() => {
      void apiRequest<{ users: typeof studentHits }>(`/community/users?q=${encodeURIComponent(studentQuery.trim())}`)
        .then((r) => setStudentHits(r.users))
        .catch(() => setStudentHits([]));
    }, 220);
    return () => clearTimeout(t);
  }, [studentQuery]);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/community/posts', {
        method: 'POST',
        body: JSON.stringify({ title: postTitle, content: postContent, codeSnippet: postCode }),
      });
      setPostTitle('');
      setPostContent('');
      setPostCode('');
      setShowComposer(false);
      await loadCommunity();
    } catch (err) {
      setFeedbackMsg(err instanceof ApiError ? err.message : 'Unable to publish post.');
    }
  };

  const handleLike = async (postId: string) => {
    const res = await apiRequest<{ liked: boolean; likesCount: number }>(`/community/posts/${postId}/like`, {
      method: 'POST',
    });
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, likedByMe: res.liked, likes_count: res.likesCount } : p))
    );
  };

  const handleAddComment = async (postId: string) => {
    const text = (commentDrafts[postId] || '').trim();
    if (!text) return;
    await apiRequest(`/community/posts/${postId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ content: text }),
    });
    setCommentDrafts((p) => ({ ...p, [postId]: '' }));
    await loadCommunity();
  };

  const handleDeletePost = async (postId: string) => {
    await apiRequest(`/community/posts/${postId}`, { method: 'DELETE' });
    setPosts((prev) => prev.filter((p) => p.id !== postId));
  };

  const handleFollowToggle = async (targetUserId: string) => {
    const res = await apiRequest<{ following: boolean }>(`/community/follow/${targetUserId}`, { method: 'POST' });
    setFollowingIds((prev) =>
      res.following ? [...new Set([...prev, targetUserId])] : prev.filter((x) => x !== targetUserId)
    );
    if (viewedProfile?.profile?.id === targetUserId) {
      setViewedProfile((prev) =>
        prev?.profile
          ? {
              ...prev,
              profile: {
                ...prev.profile,
                isFollowing: res.following,
                followersCount: (prev.profile.followersCount || 0) + (res.following ? 1 : -1),
              },
            }
          : prev
      );
    }
  };

  const openStudentProfile = async (username: string) => {
    const res = await apiRequest<{ privateProfile: boolean; profile?: PublicStudentProfile; username?: string }>(
      `/community/users/${encodeURIComponent(username)}`
    );
    setViewedProfile(res);
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportModal || !reportReason.trim()) return;
    const res = await apiRequest<{ message: string }>('/community/report', {
      method: 'POST',
      body: JSON.stringify({ ...reportModal, reason: reportReason }),
    });
    setReportModal(null);
    setReportReason('');
    setFeedbackMsg(res.message);
  };

  return (
    <div className="space-y-6">
      <div className="bloom-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <CodeBloomMascot expression="community" size="xs" animate={false} />
          <div>
            <h1 className="text-xl font-extrabold text-[#171936] dark:text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-[#7555D9]" /> CodeBloom Python Community
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Share Python tips, help peers debug, follow fellow learners, and celebrate milestones together.
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowComposer((s) => !s)}
          className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#7555D9] to-[#5534B5] text-white text-xs font-bold shadow-sm"
        >
          {showComposer ? 'Close Composer' : '+ Share Python Post'}
        </button>
      </div>

      {feedbackMsg && (
        <div className="p-3.5 rounded-xl bg-[#DFF1E2] text-emerald-900 text-xs font-semibold flex items-center justify-between">
          <span>{feedbackMsg}</span>
          <button onClick={() => setFeedbackMsg('')} className="text-xs underline">
            Dismiss
          </button>
        </div>
      )}

      {showComposer && (
        <form onSubmit={handleCreatePost} className="bloom-card p-6 space-y-3.5">
          <h2 className="font-bold text-sm text-[#171936] dark:text-white">Create Community Post</h2>
          <input
            type="text"
            required
            value={postTitle}
            onChange={(e) => setPostTitle(e.target.value)}
            placeholder="Post title (e.g., How I solved Two Sum cleanly in Python)"
            className="w-full px-4 py-2.5 rounded-xl border border-[#E9E2FF] dark:bg-[#10122A] dark:text-white text-sm"
          />
          <textarea
            rows={3}
            required
            value={postContent}
            onChange={(e) => setPostContent(e.target.value)}
            placeholder="Share your Python question, insight, or project note..."
            className="w-full px-4 py-2.5 rounded-xl border border-[#E9E2FF] dark:bg-[#10122A] dark:text-white text-sm"
          />
          <textarea
            rows={3}
            value={postCode}
            onChange={(e) => setPostCode(e.target.value)}
            placeholder="Optional Python code snippet..."
            className="w-full px-4 py-2.5 rounded-xl border border-[#E9E2FF] dark:bg-[#10122A] dark:text-white font-mono text-xs"
          />
          <button className="px-5 py-2 rounded-xl bg-[#7555D9] text-white text-xs font-bold inline-flex items-center gap-1.5">
            <Send className="w-3.5 h-3.5" /> Publish Post
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left/Main Feed */}
        <div className="lg:col-span-8 space-y-4">
          {posts.length === 0 ? (
            <div className="bloom-card p-8 text-center text-sm text-slate-500">
              No community discussions yet. Be the first to share a Python insight or snippet!
            </div>
          ) : (
            posts.map((post) => {
              const isAuthor = post.user_id === user?.id || user?.role === 'admin';
              const isFollowing = followingIds.includes(post.user_id);
              return (
                <div key={post.id} className="bloom-card p-5 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <button
                        onClick={() => void openStudentProfile(post.username)}
                        className="text-left hover:underline"
                      >
                        <div className="font-bold text-sm text-[#171936] dark:text-white">
                          {post.full_name || post.username}{' '}
                          <span className="text-xs font-normal text-[#7555D9]">@{post.username}</span>
                        </div>
                      </button>
                      <span className="text-[11px] text-slate-400">
                        {new Date(post.created_at).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {post.user_id !== user?.id && (
                        <button
                          onClick={() => void handleFollowToggle(post.user_id)}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-bold inline-flex items-center gap-1 ${
                            isFollowing
                              ? 'bg-[#DFF1E2] text-emerald-800'
                              : 'bg-[#F3EEFF] text-[#5534B5] hover:bg-[#E9E2FF]'
                          }`}
                        >
                          {isFollowing ? <UserCheck className="w-3 h-3" /> : <UserPlus className="w-3 h-3" />}
                          {isFollowing ? 'Following' : 'Follow'}
                        </button>
                      )}
                      {isAuthor ? (
                        <button
                          onClick={() => void handleDeletePost(post.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600"
                          title="Delete post"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      ) : (
                        <button
                          onClick={() => setReportModal({ targetType: 'post', targetId: post.id })}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600"
                          title="Report inappropriate post"
                        >
                          <Flag className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  <h3 className="font-extrabold text-base text-[#171936] dark:text-white">{post.title}</h3>
                  <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{post.content}</p>

                  {post.code_snippet && (
                    <pre className="p-3.5 rounded-xl bg-slate-900 text-emerald-300 font-mono text-xs overflow-x-auto">
                      {post.code_snippet}
                    </pre>
                  )}

                  <div className="flex items-center gap-4 pt-2 border-t border-[#E9E2FF]/60 dark:border-white/10 text-xs">
                    <button
                      onClick={() => void handleLike(post.id)}
                      className={`inline-flex items-center gap-1.5 font-bold ${
                        post.likedByMe ? 'text-rose-500' : 'text-slate-500 hover:text-rose-500'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${post.likedByMe ? 'fill-rose-500' : ''}`} />
                      <span>{post.likes_count}</span>
                    </button>
                    <span className="inline-flex items-center gap-1.5 text-slate-500 font-semibold">
                      <MessageCircle className="w-4 h-4" /> {post.comments.length} comments
                    </span>
                  </div>

                  {/* Comments */}
                  {post.comments.length > 0 && (
                    <div className="space-y-2 pl-3 border-l-2 border-[#E9E2FF] dark:border-[#7555D9]/30">
                      {post.comments.map((c) => (
                        <div key={c.id} className="text-xs bg-[#FFFDF9] dark:bg-[#222548] p-2.5 rounded-xl flex items-start justify-between gap-2">
                          <div>
                            <button
                              onClick={() => void openStudentProfile(c.username)}
                              className="font-bold text-[#5534B5] dark:text-[#A9C9F5] hover:underline mr-1.5"
                            >
                              @{c.username}
                            </button>
                            <span className="text-slate-700 dark:text-slate-200">{c.content}</span>
                          </div>
                          {c.user_id !== user?.id && (
                            <button
                              onClick={() => setReportModal({ targetType: 'comment', targetId: c.id })}
                              className="text-slate-400 hover:text-amber-600 shrink-0"
                              title="Report comment"
                            >
                              <Flag className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={commentDrafts[post.id] || ''}
                      onChange={(e) => setCommentDrafts((p) => ({ ...p, [post.id]: e.target.value }))}
                      placeholder="Write a helpful reply..."
                      className="flex-1 px-3.5 py-2 rounded-full border border-[#E9E2FF] dark:bg-[#10122A] dark:text-white text-xs"
                    />
                    <button
                      onClick={() => void handleAddComment(post.id)}
                      className="px-4 py-2 rounded-full bg-[#F3EEFF] text-[#5534B5] text-xs font-bold hover:bg-[#7555D9] hover:text-white transition"
                    >
                      Reply
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right Sidebar: Find Peers, Leaderboard, Milestones */}
        <div className="lg:col-span-4 space-y-5">
          {/* Student Search */}
          <div className="bloom-card p-5 space-y-3">
            <h2 className="font-bold text-sm text-[#171936] dark:text-white flex items-center gap-1.5">
              <Search className="w-4 h-4 text-[#7555D9]" /> Find Fellow Python Learners
            </h2>
            <input
              type="text"
              value={studentQuery}
              onChange={(e) => setStudentQuery(e.target.value)}
              placeholder="Search username or name..."
              className="w-full px-3.5 py-2 rounded-xl border border-[#E9E2FF] dark:bg-[#10122A] dark:text-white text-xs"
            />
            {studentHits.length > 0 && (
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {studentHits.map((u) => (
                  <button
                    key={u.id}
                    onClick={() => void openStudentProfile(u.username)}
                    className="w-full text-left p-2.5 rounded-xl bg-[#F3EEFF]/60 hover:bg-[#E9E2FF] flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-bold text-[#171936]">{u.full_name || u.username}</div>
                      <div className="text-[11px] text-slate-500">@{u.username}</div>
                    </div>
                    <span className="font-bold text-[#7555D9]">{u.total_xp || 0} XP</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Leaderboard */}
          <div className="bloom-card p-5">
            <h2 className="font-bold text-[#171936] dark:text-white text-sm mb-3 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-500" /> Python Learner Leaderboard
            </h2>
            <div className="divide-y divide-slate-100 dark:divide-white/5">
              {leaderboard.map((row, idx) => (
                <button
                  key={row.username}
                  onClick={() => void openStudentProfile(row.username)}
                  className="w-full py-2.5 flex items-center justify-between gap-3 text-left hover:bg-[#F3EEFF]/40 px-1 rounded-lg"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-6 h-6 rounded-full bg-[#F3EEFF] text-[#5534B5] text-xs font-extrabold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#171936] dark:text-white truncate">
                        {row.full_name || row.username}
                      </div>
                      <div className="text-[10.5px] text-slate-500 truncate">@{row.username}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {row.current_streak !== null && (
                      <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-amber-600">
                        <Flame className="w-3 h-3" /> {row.current_streak}d
                      </span>
                    )}
                    <span className="px-2.5 py-0.5 rounded-full bg-[#E9E2FF] text-[#5534B5] text-[11px] font-bold">
                      {row.total_xp} XP
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Recent Milestones */}
          <div className="bloom-card p-5">
            <h2 className="font-bold text-[#171936] dark:text-white text-sm mb-3 flex items-center gap-2">
              <Award className="w-4 h-4 text-[#7555D9]" /> Recent Milestones
            </h2>
            {recentWins.length === 0 ? (
              <p className="text-xs text-slate-500 py-3">Complete lessons or challenges to appear here!</p>
            ) : (
              <div className="space-y-2.5">
                {recentWins.map((w, i) => (
                  <div key={i} className="p-2.5 rounded-xl bg-[#FFFDF9] dark:bg-[#222548] border border-[#E9E2FF] text-xs">
                    <span className="font-bold text-[#171936] dark:text-white">@{w.username}</span> unlocked{' '}
                    <span className="font-bold text-[#7555D9]">{w.achievement_title}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Public Profile Modal */}
      {viewedProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bloom-card max-w-md w-full p-6 relative space-y-4">
            <button
              onClick={() => setViewedProfile(null)}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-700"
              aria-label="Close profile"
            >
              <X className="w-5 h-5" />
            </button>
            {viewedProfile.privateProfile ? (
              <div className="text-center py-6 space-y-2">
                <h3 className="font-bold text-lg text-[#171936] dark:text-white">@{viewedProfile.username}</h3>
                <p className="text-xs text-slate-500">This student has set their public profile to private in Settings.</p>
              </div>
            ) : (
              viewedProfile.profile && (
                <>
                  <div className="flex items-center gap-3.5">
                    <CodeBloomMascot
                      useOutfit
                      outfit={(viewedProfile.profile.active_mascot as 'default' | 'coder' | 'scientist' | 'explorer') || 'default'}
                      size="sm"
                      animate={false}
                    />
                    <div>
                      <h3 className="text-lg font-extrabold text-[#171936] dark:text-white">
                        {viewedProfile.profile.full_name || viewedProfile.profile.username}
                      </h3>
                      <div className="text-xs text-[#7555D9] font-semibold">
                        @{viewedProfile.profile.username} • Level {viewedProfile.profile.current_level} ({viewedProfile.profile.level_title})
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {viewedProfile.profile.followersCount || 0} followers
                      </div>
                    </div>
                  </div>
                  {viewedProfile.profile.bio && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 bg-[#F3EEFF]/60 p-3 rounded-xl">
                      {viewedProfile.profile.bio}
                    </p>
                  )}
                  <div className="grid grid-cols-2 gap-3 text-center text-xs">
                    <div className="p-3 rounded-xl bg-[#F3EEFF] dark:bg-[#222548]">
                      <div className="text-lg font-extrabold text-[#7555D9]">{viewedProfile.profile.total_xp || 0}</div>
                      <div className="text-slate-500">Total XP</div>
                    </div>
                    <div className="p-3 rounded-xl bg-[#FFF3DC]">
                      <div className="text-lg font-extrabold text-amber-600">
                        {viewedProfile.profile.current_streak === null ? 'Private' : `${viewedProfile.profile.current_streak}d`}
                      </div>
                      <div className="text-slate-600">Streak</div>
                    </div>
                  </div>
                  {viewedProfile.profile.id && viewedProfile.profile.id !== user?.id && (
                    <button
                      onClick={() => void handleFollowToggle(viewedProfile.profile!.id!)}
                      className="w-full py-2 rounded-xl bg-[#7555D9] text-white text-xs font-bold"
                    >
                      {viewedProfile.profile.isFollowing ? 'Unfollow Learner' : 'Follow Learner'}
                    </button>
                  )}
                </>
              )
            )}
          </div>
        </div>
      )}

      {/* Report Modal */}
      {reportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <form onSubmit={handleSubmitReport} className="bloom-card max-w-md w-full p-6 space-y-4">
            <h3 className="font-bold text-base text-[#171936] dark:text-white">Report Content to Moderators</h3>
            <textarea
              rows={3}
              required
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              placeholder="Explain why this post or comment violates CodeBloom community guidelines..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9E2FF] text-xs"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReportModal(null)}
                className="px-4 py-2 rounded-xl border border-[#E9E2FF] text-xs font-semibold"
              >
                Cancel
              </button>
              <button className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold">
                Submit Report
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
