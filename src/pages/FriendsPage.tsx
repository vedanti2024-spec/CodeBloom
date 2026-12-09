import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Award,
  Check,
  CheckCheck,
  ChevronLeft,
  Code2,
  GraduationCap,
  MessageCircle,
  PartyPopper,
  Search,
  Send,
  Sparkles,
  Trophy,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { MascotSvg, type MascotOutfit } from '@/components/Mascot';
import { useAuth } from '@/context/AuthContext';
import { ApiError, apiRequest, buildApiUrl, getAuthToken } from '@/lib/api';

interface FriendProfile {
  id: string;
  username: string;
  full_name: string;
  avatar_url?: string | null;
  active_mascot?: string | null;
  avatar_frame?: string | null;
  total_xp: number;
  current_level: number;
  level_title: string;
  current_streak: number;
  unreadCount?: number;
  lastMessage?: string | null;
  lastMessageAt?: string | null;
  lastMessageSenderId?: string | null;
}

interface FriendRequestItem {
  id: string;
  from_user_id: string;
  to_user_id: string;
  username: string;
  full_name: string;
  avatar_url?: string | null;
  active_mascot?: string | null;
  current_level?: number;
  level_title?: string;
  created_at: string;
}

interface DiscoverUser {
  id: string;
  username: string;
  full_name: string;
  avatar_url?: string | null;
  active_mascot?: string | null;
  total_xp: number;
  current_level?: number;
  level_title?: string;
  relation?: 'friends' | 'outgoing_pending' | 'incoming_pending' | 'none';
  requestId?: string | null;
}

type MilestoneKind = 'badge' | 'level' | 'project' | 'certificate';

interface ActivityItem {
  user_id: string;
  username: string;
  full_name: string;
  avatar_url?: string | null;
  active_mascot?: string | null;
  avatar_frame?: string | null;
  title: string;
  description: string;
  kind: MilestoneKind;
  type_label: string;
  milestone_key: string;
  milestone_label: string;
  created_at: string;
  congratsCount: number;
  congratulatedByMe: boolean;
}

interface ChatMessage {
  id: number;
  sender_id: string;
  receiver_id: string;
  content: string;
  is_read: number;
  read_at?: string | null;
  created_at: string;
}

interface ConversationSummary {
  friend: FriendProfile;
  lastMessage: ChatMessage | null;
  unreadCount: number;
}

interface FriendsOverviewResponse {
  friends: FriendProfile[];
  totalUnreadMessages?: number;
  incomingRequests: FriendRequestItem[];
  outgoingRequests: FriendRequestItem[];
  suggestions: DiscoverUser[];
  activityFeed: ActivityItem[];
}

function parseSqlDate(dateStr?: string | null): Date | null {
  if (!dateStr) return null;
  const normalized = dateStr.includes('T') ? dateStr : dateStr.replace(' ', 'T') + (dateStr.endsWith('Z') ? '' : 'Z');
  const parsed = new Date(normalized);
  if (Number.isNaN(parsed.getTime())) {
    const fallback = new Date(dateStr);
    return Number.isNaN(fallback.getTime()) ? null : fallback;
  }
  return parsed;
}

function formatDateTime(dateStr?: string | null): string {
  const d = parseSqlDate(dateStr);
  if (!d) return 'Just now';
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function formatMessageTime(dateStr?: string | null): string {
  const d = parseSqlDate(dateStr);
  if (!d) return '';
  const now = new Date();
  const sameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();
  if (sameDay) {
    return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  }
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) +
    ' • ' +
    d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

function formatShortTime(dateStr?: string | null): string {
  const d = parseSqlDate(dateStr);
  if (!d) return '';
  const now = new Date();
  const sameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();
  return sameDay
    ? d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
    : d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

const MILESTONE_STYLES: Record<
  MilestoneKind,
  { badgeBg: string; iconColor: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  badge: {
    badgeBg: 'bg-[#FFF3DC] text-amber-800 border-amber-200',
    iconColor: 'text-amber-500',
    Icon: Award,
  },
  level: {
    badgeBg: 'bg-[#EDE5FF] text-[#6540D7] border-[#DCD0FF]',
    iconColor: 'text-[#6540D7]',
    Icon: GraduationCap,
  },
  project: {
    badgeBg: 'bg-[#E2F6EA] text-emerald-800 border-[#BCE8CC]',
    iconColor: 'text-emerald-600',
    Icon: Code2,
  },
  certificate: {
    badgeBg: 'bg-rose-50 text-rose-700 border-rose-200',
    iconColor: 'text-rose-500',
    Icon: Trophy,
  },
};

const AvatarBadge: React.FC<{
  avatarUrl?: string | null;
  outfit?: string | null;
  name: string;
  size?: 'sm' | 'md' | 'lg';
}> = ({ avatarUrl, outfit, name, size = 'md' }) => {
  const [imgFailed, setImgFailed] = useState(false);

  const dims =
    size === 'sm'
      ? 'w-10 h-10'
      : size === 'lg'
        ? 'w-14 h-14'
        : 'w-11 h-11';

  if (avatarUrl && !imgFailed) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        onError={() => setImgFailed(true)}
        className={`${dims} rounded-2xl object-cover border-2 border-[#E2D6FF] shrink-0 bg-[#F5F0FF]`}
      />
    );
  }

  return (
    <div
      className={`${dims} rounded-2xl bg-[#F5F0FF] border border-[#E2D6FF] flex items-center justify-center overflow-hidden shrink-0`}
    >
      <MascotSvg
        expression="happy"
        outfit={((outfit as MascotOutfit) || 'default') as MascotOutfit}
        className={size === 'lg' ? 'w-12 h-13' : 'w-9 h-10'}
      />
    </div>
  );
};

export const FriendsPage: React.FC = () => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTab = searchParams.get('tab') === 'messages' ? 'messages' : 'activity';
  const [tab, setTab] = useState<'activity' | 'messages'>(initialTab);
  const [milestoneFilter, setMilestoneFilter] = useState<'all' | MilestoneKind>('all');

  const [friends, setFriends] = useState<FriendProfile[]>([]);
  const [incoming, setIncoming] = useState<FriendRequestItem[]>([]);
  const [outgoing, setOutgoing] = useState<FriendRequestItem[]>([]);
  const [suggestions, setSuggestions] = useState<DiscoverUser[]>([]);
  const [activityFeed, setActivityFeed] = useState<ActivityItem[]>([]);
  const [totalUnread, setTotalUnread] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Discover / Search
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<DiscoverUser[]>([]);
  const [searching, setSearching] = useState(false);

  // Congratulate busy tracker
  const [congratulatingKey, setCongratulatingKey] = useState<string | null>(null);

  // Private Chat state
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [friendFilter, setFriendFilter] = useState('');
  const [activeFriendId, setActiveFriendId] = useState<string | null>(() => searchParams.get('friend'));
  const [mobileChatOpen, setMobileChatOpen] = useState<boolean>(() => Boolean(searchParams.get('friend')));
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [draftMessage, setDraftMessage] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const tabRef = useRef(tab);
  const activeFriendIdRef = useRef(activeFriendId);
  tabRef.current = tab;
  activeFriendIdRef.current = activeFriendId;

  useEffect(() => {
    const paramTab = searchParams.get('tab');
    if (paramTab === 'messages' || paramTab === 'activity') {
      setTab(paramTab);
    }
    const paramFriend = searchParams.get('friend');
    if (paramFriend) {
      setActiveFriendId(paramFriend);
      setMobileChatOpen(true);
    }
  }, [searchParams]);

  const switchTab = (nextTab: 'activity' | 'messages', friendId?: string) => {
    setTab(nextTab);
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('tab', nextTab);
    if (friendId) {
      nextParams.set('friend', friendId);
      setActiveFriendId(friendId);
      setMobileChatOpen(true);
    } else if (nextTab === 'activity') {
      nextParams.delete('friend');
    }
    setSearchParams(nextParams, { replace: true });
  };

  const loadFriendsData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest<FriendsOverviewResponse>('/friends');
      const nextFriends = data.friends || [];
      setFriends(nextFriends);
      setIncoming(data.incomingRequests || []);
      setOutgoing(data.outgoingRequests || []);
      setSuggestions(data.suggestions || []);
      // Enforce strict privacy defensively on client too: never display logged-in user's own milestones
      setActivityFeed((data.activityFeed || []).filter((item) => item.user_id !== user?.id));
      setTotalUnread(data.totalUnreadMessages ?? 0);

      // Keep conversations synced cleanly from friends overview
      setConversations(
        nextFriends.map((f) => ({
          friend: f,
          lastMessage: f.lastMessage
            ? {
                id: 0,
                sender_id: f.lastMessageSenderId || '',
                receiver_id: f.lastMessageSenderId === user?.id ? f.id : user?.id || '',
                content: f.lastMessage,
                is_read: (f.unreadCount || 0) > 0 ? 0 : 1,
                created_at: f.lastMessageAt || '',
              }
            : null,
          unreadCount: f.unreadCount || 0,
        }))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load friends.');
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  const loadConversations = useCallback(async () => {
    try {
      const data = await apiRequest<{ conversations: ConversationSummary[]; totalUnread: number }>(
        '/friends/chat/conversations'
      );
      setConversations(data.conversations || []);
      setTotalUnread(data.totalUnread ?? 0);
    } catch {
      // Non-fatal background refresh
    }
  }, []);

  const loadThreadMessages = useCallback(async (friendId: string) => {
    setMessagesLoading(true);
    setError(null);
    try {
      const data = await apiRequest<{ friend: FriendProfile; messages: ChatMessage[] }>(
        `/friends/chat/${encodeURIComponent(friendId)}/messages`
      );
      setMessages(data.messages || []);
      // Clear unread badge for this friend locally
      setConversations((prev) => {
        let cleared = 0;
        const next = prev.map((c) => {
          if (c.friend.id === friendId) {
            cleared = c.unreadCount || 0;
            return { ...c, unreadCount: 0 };
          }
          return c;
        });
        if (cleared > 0) {
          setTotalUnread((t) => Math.max(0, t - cleared));
        }
        return next;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load conversation.');
      setMessages([]);
    } finally {
      setMessagesLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadFriendsData();
  }, [loadFriendsData]);

  // Select default first friend on desktop when entering Messages tab if none selected
  useEffect(() => {
    if (tab === 'messages' && !activeFriendId && friends.length > 0) {
      setActiveFriendId(friends[0].id);
    }
  }, [tab, activeFriendId, friends]);

  useEffect(() => {
    if (tab === 'messages') {
      void loadConversations();
    }
  }, [tab, loadConversations]);

  useEffect(() => {
    if (tab === 'messages' && activeFriendId && friends.some((f) => f.id === activeFriendId)) {
      void loadThreadMessages(activeFriendId);
    }
  }, [tab, activeFriendId, friends, loadThreadMessages]);

  useEffect(() => {
    if (tab === 'messages') {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, tab, activeFriendId]);

  // Real-time SSE stream for instant incoming/outgoing messages & read receipts
  useEffect(() => {
    const token = getAuthToken();
    if (!token || !user?.id) return;

    const streamUrl = buildApiUrl(`/friends/chat/stream?token=${encodeURIComponent(token)}`);
    const source = new EventSource(streamUrl);

    source.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data) as {
          type: string;
          message?: ChatMessage;
          byUserId?: string;
        };

        if (payload.type === 'new_message' && payload.message) {
          const msg = payload.message;
          const peerId = msg.sender_id === user.id ? msg.receiver_id : msg.sender_id;
          const isIncoming = msg.sender_id !== user.id;
          const isOpenThread =
            tabRef.current === 'messages' && activeFriendIdRef.current === peerId;

          if (isOpenThread) {
            setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
            if (isIncoming) {
              void apiRequest(`/friends/chat/${encodeURIComponent(peerId)}/read`, { method: 'POST' }).catch(() => {});
            }
          } else if (isIncoming) {
            setTotalUnread((t) => t + 1);
          }

          setConversations((prev) => {
            const exists = prev.some((c) => c.friend.id === peerId);
            if (!exists) return prev;
            const updated = prev.map((c) => {
              if (c.friend.id !== peerId) return c;
              return {
                ...c,
                lastMessage: msg,
                unreadCount: isIncoming && !isOpenThread ? (c.unreadCount || 0) + 1 : 0,
              };
            });
            return [...updated].sort((a, b) => {
              const ta = parseSqlDate(a.lastMessage?.created_at)?.getTime() || 0;
              const tb = parseSqlDate(b.lastMessage?.created_at)?.getTime() || 0;
              return tb - ta;
            });
          });
        } else if (payload.type === 'messages_read' && payload.byUserId) {
          if (activeFriendIdRef.current === payload.byUserId) {
            setMessages((prev) =>
              prev.map((m) => (m.sender_id === user.id ? { ...m, is_read: 1 } : m))
            );
          }
        }
      } catch {
        // Ignore malformed SSE keepalive payloads
      }
    };

    return () => {
      source.close();
    };
  }, [user?.id]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    setSearching(true);
    setError(null);
    try {
      const data = await apiRequest<{ users: DiscoverUser[] }>(
        `/friends/search?q=${encodeURIComponent(searchQuery.trim())}`
      );
      setSearchResults(data.users || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed.');
    } finally {
      setSearching(false);
    }
  };

  const handleSendRequest = async (targetUserId: string) => {
    setError(null);
    setNotice(null);
    try {
      await apiRequest('/friends/request', {
        method: 'POST',
        body: JSON.stringify({ targetUserId }),
      });
      setNotice('Friend request sent!');
      await loadFriendsData();
      if (searchQuery.trim()) {
        const refreshed = await apiRequest<{ users: DiscoverUser[] }>(
          `/friends/search?q=${encodeURIComponent(searchQuery.trim())}`
        );
        setSearchResults(refreshed.users || []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send friend request.');
    }
  };

  const handleRespond = async (requestId: string, action: 'accept' | 'reject' | 'cancel') => {
    setError(null);
    setNotice(null);
    try {
      await apiRequest(`/friends/requests/${requestId}/respond`, {
        method: 'POST',
        body: JSON.stringify({ action }),
      });
      setNotice(
        action === 'accept'
          ? 'Friend request accepted! You can now cheer on their milestones and chat privately.'
          : action === 'reject'
            ? 'Request declined.'
            : 'Request cancelled.'
      );
      await loadFriendsData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update request.');
    }
  };

  const handleRemoveFriend = async (friendId: string, name: string) => {
    setError(null);
    setNotice(null);
    try {
      await apiRequest(`/friends/${friendId}`, { method: 'DELETE' });
      if (activeFriendId === friendId) {
        setActiveFriendId(null);
        setMessages([]);
      }
      setNotice(`Removed ${name} from your friends list.`);
      await loadFriendsData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to remove friend.');
    }
  };

  const handleCongratulate = async (item: ActivityItem) => {
    const key = `${item.user_id}:${item.milestone_key}`;
    if (item.congratulatedByMe || congratulatingKey === key) return;

    setCongratulatingKey(key);
    setError(null);
    setNotice(null);
    try {
      const result = await apiRequest<{ ok?: boolean; alreadyCongratulated?: boolean; congratsCount: number }>(
        '/friends/congratulate',
        {
          method: 'POST',
          body: JSON.stringify({
            targetUserId: item.user_id,
            milestoneKey: item.milestone_key,
            milestoneLabel: item.milestone_label,
          }),
        }
      );
      setActivityFeed((prev) =>
        prev.map((a) =>
          a.user_id === item.user_id && a.milestone_key === item.milestone_key
            ? { ...a, congratulatedByMe: true, congratsCount: result.congratsCount }
            : a
        )
      );
      setNotice(`Sent congratulations to ${item.full_name || item.username}!`);
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setActivityFeed((prev) =>
          prev.map((a) =>
            a.user_id === item.user_id && a.milestone_key === item.milestone_key
              ? { ...a, congratulatedByMe: true }
              : a
          )
        );
      } else {
        setError(err instanceof Error ? err.message : 'Could not send congratulations.');
      }
    } finally {
      setCongratulatingKey(null);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeFriendId || !draftMessage.trim() || sendingMessage) return;

    const text = draftMessage.trim();
    setSendingMessage(true);
    setError(null);
    try {
      const data = await apiRequest<{ message: ChatMessage }>(
        `/friends/chat/${encodeURIComponent(activeFriendId)}/messages`,
        {
          method: 'POST',
          body: JSON.stringify({ content: text }),
        }
      );
      setDraftMessage('');
      setMessages((prev) =>
        prev.some((m) => m.id === data.message.id) ? prev : [...prev, data.message]
      );
      setConversations((prev) => {
        const updated = prev.map((c) =>
          c.friend.id === activeFriendId
            ? { ...c, lastMessage: data.message, unreadCount: 0 }
            : c
        );
        return [...updated].sort((a, b) => {
          const ta = parseSqlDate(a.lastMessage?.created_at)?.getTime() || 0;
          const tb = parseSqlDate(b.lastMessage?.created_at)?.getTime() || 0;
          return tb - ta;
        });
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setSendingMessage(false);
    }
  };

  const filteredActivity = useMemo(() => {
    if (milestoneFilter === 'all') return activityFeed;
    return activityFeed.filter((item) => item.kind === milestoneFilter);
  }, [activityFeed, milestoneFilter]);

  const filteredConversations = useMemo(() => {
    const q = friendFilter.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter((c) => {
      const name = (c.friend.full_name || '').toLowerCase();
      const uname = (c.friend.username || '').toLowerCase();
      return name.includes(q) || uname.includes(q);
    });
  }, [conversations, friendFilter]);

  const activeFriend = useMemo(
    () => friends.find((f) => f.id === activeFriendId) || null,
    [friends, activeFriendId]
  );

  const discoverList = searchQuery.trim() ? searchResults : suggestions;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Banner */}
      <div className="bloom-hero-gradient rounded-3xl p-6 md:p-7 border border-[#E5DBFF] shadow-card flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex w-16 h-16 rounded-2xl bg-white/90 border border-[#DFD2FF] items-center justify-center shrink-0 shadow-sm">
            <MascotSvg expression="community" outfit="default" className="w-14 h-15" />
          </div>
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/90 border border-[#DFD2FF] text-[#6540D7] text-xs font-bold mb-2">
              <Users className="w-3.5 h-3.5" /> Study Friends &amp; Private Chat
            </div>
            <h1 className="text-2xl md:text-3xl font-black text-[#171936] tracking-tight">
              Friends Circle
            </h1>
            <p className="text-sm text-[#524E78] mt-1 font-medium">
              Celebrate friends&apos; Python milestones and exchange private study messages with accepted friends.
            </p>
          </div>
        </div>

        {/* Two Clean Tabs: Activity & Messages */}
        <div className="inline-flex p-1.5 rounded-2xl bg-white/90 border border-[#DFD2FF] shadow-sm self-start lg:self-auto">
          <button
            type="button"
            onClick={() => switchTab('activity')}
            className={`px-4 py-2 rounded-xl text-sm font-bold inline-flex items-center gap-2 transition ${
              tab === 'activity'
                ? 'bg-gradient-to-r from-[#8B65F8] to-[#6540D7] text-white shadow-sm'
                : 'text-[#5B5E7B] hover:text-[#171936]'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            Activity
            {incoming.length > 0 && (
              <span
                className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                  tab === 'activity'
                    ? 'bg-white/25 text-white'
                    : 'bg-[#EDE5FF] text-[#6540D7]'
                }`}
              >
                {incoming.length} req
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => switchTab('messages')}
            className={`px-4 py-2 rounded-xl text-sm font-bold inline-flex items-center gap-2 transition ${
              tab === 'messages'
                ? 'bg-gradient-to-r from-[#8B65F8] to-[#6540D7] text-white shadow-sm'
                : 'text-[#5B5E7B] hover:text-[#171936]'
            }`}
          >
            <MessageCircle className="w-4 h-4" />
            Messages
            {totalUnread > 0 && (
              <span
                data-testid="messages-unread-total"
                className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                  tab === 'messages'
                    ? 'bg-white text-[#6540D7]'
                    : 'bg-[#7555D9] text-white'
                }`}
              >
                {totalUnread}
              </span>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-semibold flex items-center justify-between gap-3">
          <span>{error}</span>
          <button type="button" onClick={() => setError(null)} className="text-xs font-bold underline">
            Dismiss
          </button>
        </div>
      )}

      {notice && (
        <div className="p-4 rounded-2xl bg-[#EEFBF3] border border-[#CBEFD8] text-emerald-800 text-sm font-semibold flex items-center justify-between gap-3">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice(null)} className="text-xs font-bold underline">
            Dismiss
          </button>
        </div>
      )}

      {tab === 'activity' ? (
        <div className="space-y-6">
          {/* Friends Milestone Activity Feed */}
          <section className="bloom-card p-6 space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-extrabold text-[#171936] flex items-center gap-2">
                  <PartyPopper className="w-5 h-5 text-[#6540D7]" />
                  Friends Milestone Activity Feed
                </h2>
                <p className="text-xs text-[#5B5E7B] mt-0.5">
                  Showing accepted friends&apos; recent badges, Python levels, completed projects, and certificates.
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['all', 'All'],
                    ['badge', 'Badges'],
                    ['level', 'Levels'],
                    ['project', 'Projects'],
                    ['certificate', 'Certificates'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setMilestoneFilter(key)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition border ${
                      milestoneFilter === key
                        ? 'bg-gradient-to-r from-[#8B65F8] to-[#6540D7] text-white border-transparent shadow-sm'
                        : 'bg-[#FAF8FF] text-[#5B5E7B] border-[#EDE6FF] hover:border-[#8B65F8] hover:text-[#171936]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="py-10 text-center text-sm text-[#5B5E7B]">Loading friends&apos; milestones...</div>
            ) : filteredActivity.length === 0 ? (
              <div className="p-8 rounded-2xl border border-dashed border-[#DFD2FF] bg-[#FAF8FF] text-center space-y-2">
                <Sparkles className="w-8 h-8 text-[#6540D7] mx-auto" />
                <div className="font-extrabold text-sm text-[#171936]">
                  {friends.length === 0
                    ? 'Add study friends to see their milestones'
                    : 'No milestones in this category yet'}
                </div>
                <p className="text-xs text-[#5B5E7B] max-w-md mx-auto">
                  Only accepted friends&apos; earned badges, completed Python levels, finished projects, and certificates appear here.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {filteredActivity.map((item) => {
                  const style = MILESTONE_STYLES[item.kind] || MILESTONE_STYLES.badge;
                  const TypeIcon = style.Icon;
                  const key = `${item.user_id}:${item.milestone_key}`;
                  const busy = congratulatingKey === key;

                  return (
                    <article
                      key={key}
                      data-testid="activity-milestone-card"
                      className="p-4 rounded-2xl border border-[#EDE6FF] bg-[#FAF8FF] flex flex-col justify-between gap-4 hover:border-[#C5B3FF] transition"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <AvatarBadge
                              avatarUrl={item.avatar_url}
                              outfit={item.active_mascot}
                              name={item.full_name || item.username}
                              size="md"
                            />
                            <div className="min-w-0">
                              <div className="font-bold text-sm text-[#171936] truncate">
                                {item.full_name || item.username}
                              </div>
                              <div className="text-[11px] text-[#5B5E7B] truncate">
                                @{item.username} • {formatDateTime(item.created_at)}
                              </div>
                            </div>
                          </div>

                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border shrink-0 ${style.badgeBg}`}
                          >
                            <TypeIcon className={`w-3.5 h-3.5 ${style.iconColor}`} />
                            {item.type_label}
                          </span>
                        </div>

                        <div className="pl-1">
                          <h3 className="font-extrabold text-sm text-[#171936]">{item.title}</h3>
                          <p className="text-xs text-[#4A4969] mt-1 leading-relaxed">{item.description}</p>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-[#EDE6FF] flex items-center justify-between gap-3">
                        <span className="text-xs font-semibold text-[#5B5E7B]">
                          {item.congratsCount === 0
                            ? 'Be the first to cheer!'
                            : `${item.congratsCount} ${item.congratsCount === 1 ? 'congratulation' : 'congratulations'}`}
                        </span>

                        <button
                          type="button"
                          disabled={item.congratulatedByMe || busy}
                          onClick={() => handleCongratulate(item)}
                          data-testid={`congratulate-btn-${item.milestone_key}`}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition ${
                            item.congratulatedByMe
                              ? 'bg-[#E2F6EA] border border-[#BCE8CC] text-emerald-700 cursor-default'
                              : 'bloom-btn-primary disabled:opacity-60'
                          }`}
                        >
                          <PartyPopper className="w-3.5 h-3.5" />
                          {item.congratulatedByMe ? 'Congratulated' : busy ? 'Sending...' : 'Congratulate'}
                          <span
                            className={`px-1.5 py-0.2 rounded-full text-[11px] ${
                              item.congratulatedByMe ? 'bg-emerald-200/70 text-emerald-800' : 'bg-white/25 text-white'
                            }`}
                          >
                            {item.congratsCount}
                          </span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* Friends & Requests Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Accepted Friends List */}
            <section className="bloom-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-extrabold text-[#171936] text-base flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-[#6540D7]" />
                  Accepted Friends ({friends.length})
                </h2>
              </div>

              {friends.length === 0 ? (
                <p className="text-xs text-[#5B5E7B]">
                  No accepted friends yet. Search or send a friend request below to start learning together.
                </p>
              ) : (
                <div className="space-y-3">
                  {friends.map((f) => (
                    <div
                      key={f.id}
                      className="p-3.5 rounded-2xl border border-[#EDE6FF] bg-[#FAF8FF] flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <AvatarBadge
                          avatarUrl={f.avatar_url}
                          outfit={f.active_mascot}
                          name={f.full_name || f.username}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <div className="font-bold text-sm text-[#171936] truncate">
                            {f.full_name || f.username}
                          </div>
                          <div className="text-[11px] text-[#5B5E7B] truncate">
                            @{f.username} • {f.level_title} • {f.current_streak}d streak
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => switchTab('messages', f.id)}
                          className="px-3 py-1.5 rounded-full bg-[#EDE5FF] hover:bg-[#DFD2FF] text-[#5B3CC4] text-xs font-bold inline-flex items-center gap-1 transition"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          Message
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveFriend(f.id, f.full_name || f.username)}
                          title="Remove friend"
                          className="p-1.5 rounded-full bg-rose-50 border border-rose-200 text-rose-600 hover:bg-rose-100"
                        >
                          <UserMinus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Incoming & Outgoing Friend Requests */}
            <section className="bloom-card p-6 space-y-5">
              <div className="space-y-3">
                <h2 className="font-extrabold text-[#171936] text-base">
                  Incoming Requests ({incoming.length})
                </h2>
                {incoming.length === 0 ? (
                  <p className="text-xs text-[#5B5E7B]">No incoming friend requests.</p>
                ) : (
                  <div className="space-y-2.5">
                    {incoming.map((req) => (
                      <div
                        key={req.id}
                        className="p-3.5 rounded-2xl border border-[#EDE6FF] bg-[#FAF8FF] flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <AvatarBadge
                            avatarUrl={req.avatar_url}
                            outfit={req.active_mascot}
                            name={req.full_name || req.username}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <div className="font-bold text-sm text-[#171936] truncate">
                              {req.full_name || req.username}
                            </div>
                            <div className="text-[11px] text-[#5B5E7B] truncate">@{req.username}</div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleRespond(req.id, 'accept')}
                            className="px-3 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold inline-flex items-center gap-1 transition"
                          >
                            <Check className="w-3.5 h-3.5" /> Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRespond(req.id, 'reject')}
                            className="px-3 py-1.5 rounded-full bg-white border border-[#EDE6FF] text-[#5B5E7B] hover:text-[#171936] text-xs font-bold inline-flex items-center gap-1"
                          >
                            <X className="w-3.5 h-3.5" /> Decline
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-[#F0EAFF] space-y-3">
                <h2 className="font-bold text-[#171936] text-sm">
                  Sent Requests ({outgoing.length})
                </h2>
                {outgoing.length === 0 ? (
                  <p className="text-xs text-[#5B5E7B]">No pending outgoing friend requests.</p>
                ) : (
                  <div className="space-y-2">
                    {outgoing.map((req) => (
                      <div
                        key={req.id}
                        className="p-3 rounded-xl border border-[#EDE6FF] bg-[#FAF8FF] flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="font-bold text-sm text-[#171936] truncate">
                            {req.full_name || req.username}
                          </div>
                          <div className="text-[11px] text-[#5B5E7B]">@{req.username} • Pending response</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRespond(req.id, 'cancel')}
                          className="px-3 py-1.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 text-xs font-bold shrink-0"
                        >
                          Cancel Request
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* Find Learners */}
          <section className="bloom-card p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h2 className="font-extrabold text-[#171936] text-base">
                Find CodeBloom Learners
              </h2>
              <span className="text-xs text-[#5B5E7B]">
                {searchQuery.trim() ? 'Search results' : 'Suggested learners'}
              </span>
            </div>

            <form onSubmit={handleSearch} className="flex flex-wrap gap-2">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-4 h-4 text-[#8D89A9] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search CodeBloom students by name or username..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm"
                />
              </div>
              <button type="submit" disabled={searching} className="bloom-btn-primary px-5 py-2.5 text-xs">
                {searching ? 'Searching...' : 'Search'}
              </button>
            </form>

            {discoverList.length === 0 ? (
              <p className="text-xs text-[#5B5E7B]">
                {searchQuery.trim()
                  ? 'No students matched your search.'
                  : 'No additional learner suggestions right now.'}
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {discoverList.map((u) => (
                  <div
                    key={u.id}
                    className="p-4 rounded-2xl border border-[#EDE6FF] bg-[#FAF8FF] flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <AvatarBadge
                        avatarUrl={u.avatar_url}
                        outfit={u.active_mascot}
                        name={u.full_name || u.username}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-[#171936] truncate">
                          {u.full_name || u.username}
                        </div>
                        <div className="text-[11px] text-[#5B5E7B] truncate">
                          @{u.username} • {u.total_xp} XP
                        </div>
                      </div>
                    </div>
                    {u.relation === 'friends' ? (
                      <span className="px-3 py-1 rounded-full bg-[#E2F6EA] text-emerald-700 text-[11px] font-bold shrink-0">
                        Friends
                      </span>
                    ) : u.relation === 'outgoing_pending' ? (
                      <span className="px-3 py-1 rounded-full bg-[#FFF3DC] text-amber-700 text-[11px] font-bold shrink-0">
                        Sent
                      </span>
                    ) : u.relation === 'incoming_pending' && u.requestId ? (
                      <button
                        type="button"
                        onClick={() => handleRespond(u.requestId!, 'accept')}
                        className="px-3 py-1.5 rounded-full bg-emerald-600 text-white text-[11px] font-extrabold shrink-0"
                      >
                        Accept
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSendRequest(u.id)}
                        className="bloom-btn-primary px-3 py-1.5 text-[11px] inline-flex items-center gap-1 shrink-0"
                      >
                        <UserPlus className="w-3.5 h-3.5" /> Add
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      ) : (
        /* Messages Tab — Instagram-style 1-to-1 Private Chat strictly with Accepted Friends */
        <div className="bloom-card overflow-hidden">
          {friends.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <MascotSvg expression="community" outfit="default" className="w-20 h-22 mx-auto" />
              <h2 className="text-lg font-extrabold text-[#171936]">
                Private Chat is for Accepted Friends
              </h2>
              <p className="text-xs text-[#5B5E7B] max-w-md mx-auto">
                Accept a friend request or add a Python study friend from the Activity tab to unlock 1-on-1 private messaging.
              </p>
              <button
                type="button"
                onClick={() => switchTab('activity')}
                className="bloom-btn-primary px-5 py-2.5 text-xs"
              >
                Explore Activity &amp; Friends
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-[310px_1fr] min-h-[540px]">
              {/* Left Pane: Friends Conversations List */}
              <aside
                className={`border-b md:border-b-0 md:border-r border-[#F0EAFF] bg-[#FAF8FF] flex flex-col ${
                  mobileChatOpen ? 'hidden md:flex' : 'flex'
                }`}
              >
                <div className="p-4 border-b border-[#F0EAFF] space-y-3 bg-white">
                  <div className="flex items-center justify-between">
                    <h2 className="font-extrabold text-sm text-[#171936]">
                      Direct Messages
                    </h2>
                    <span className="text-[11px] font-bold text-[#6540D7]">
                      {friends.length} {friends.length === 1 ? 'friend' : 'friends'}
                    </span>
                  </div>
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-[#8D89A9] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={friendFilter}
                      onChange={(e) => setFriendFilter(e.target.value)}
                      placeholder="Filter friends..."
                      className="w-full pl-8 pr-3 py-2 rounded-xl text-xs"
                    />
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto divide-y divide-[#F2ECFF] max-h-[480px]">
                  {filteredConversations.map(({ friend, lastMessage, unreadCount }) => {
                    const selected = friend.id === activeFriendId;
                    const displayName = friend.full_name || friend.username;
                    const preview = lastMessage
                      ? `${lastMessage.sender_id === user?.id ? 'You: ' : ''}${lastMessage.content}`
                      : 'Tap to start a private study chat';

                    return (
                      <button
                        key={friend.id}
                        type="button"
                        data-testid={`chat-friend-item-${friend.username}`}
                        onClick={() => {
                          setActiveFriendId(friend.id);
                          setMobileChatOpen(true);
                          const nextParams = new URLSearchParams(searchParams);
                          nextParams.set('tab', 'messages');
                          nextParams.set('friend', friend.id);
                          setSearchParams(nextParams, { replace: true });
                        }}
                        className={`w-full text-left p-3.5 flex items-center gap-3 transition ${
                          selected
                            ? 'bg-[#F0E9FF] border-l-4 border-[#6540D7]'
                            : 'hover:bg-white'
                        }`}
                      >
                        <AvatarBadge
                          avatarUrl={friend.avatar_url}
                          outfit={friend.active_mascot}
                          name={displayName}
                          size="sm"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-bold text-[#171936] truncate">
                              {displayName}
                            </span>
                            {lastMessage?.created_at && (
                              <span className="text-[10px] text-[#8D89A9] shrink-0">
                                {formatShortTime(lastMessage.created_at)}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center justify-between gap-2 mt-0.5">
                            <p
                              className={`text-xs truncate ${
                                unreadCount > 0
                                  ? 'font-bold text-[#171936]'
                                  : 'text-[#5B5E7B]'
                              }`}
                            >
                              {preview}
                            </p>
                            {unreadCount > 0 && (
                              <span
                                data-testid={`unread-badge-${friend.username}`}
                                className="px-1.5 py-0.5 min-w-[20px] text-center rounded-full bg-gradient-to-r from-[#8B65F8] to-[#6540D7] text-white text-[10px] font-bold shrink-0"
                              >
                                {unreadCount}
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </aside>

              {/* Right Pane: Private 1-on-1 Chat Thread */}
              <div
                className={`flex flex-col bg-[#FFFDFB] ${
                  mobileChatOpen ? 'flex' : 'hidden md:flex'
                }`}
              >
                {activeFriend ? (
                  <>
                    {/* Chat Header */}
                    <div className="px-4 py-3.5 border-b border-[#F0EAFF] flex items-center justify-between gap-3 bg-white">
                      <div className="flex items-center gap-3 min-w-0">
                        <button
                          type="button"
                          onClick={() => setMobileChatOpen(false)}
                          className="md:hidden p-1.5 rounded-lg bg-[#FAF8FF] border border-[#EDE6FF] text-[#171936]"
                          aria-label="Back to friends list"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <AvatarBadge
                          avatarUrl={activeFriend.avatar_url}
                          outfit={activeFriend.active_mascot}
                          name={activeFriend.full_name || activeFriend.username}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <div className="font-extrabold text-sm text-[#171936] truncate">
                            {activeFriend.full_name || activeFriend.username}
                          </div>
                          <div className="text-[11px] text-[#5B5E7B] truncate">
                            @{activeFriend.username} • {activeFriend.level_title}
                          </div>
                        </div>
                      </div>
                      <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EDE5FF] text-[#6540D7] text-[11px] font-bold">
                        <UserCheck className="w-3 h-3" /> Private Friend Chat
                      </span>
                    </div>

                    {/* Message History */}
                    <div
                      data-testid="chat-messages-list"
                      className="flex-1 overflow-y-auto p-4 md:p-5 space-y-3 h-[380px] max-h-[420px] bg-[#FAF7FF]/60"
                    >
                      {messagesLoading ? (
                        <div className="py-12 text-center text-xs text-[#5B5E7B]">
                          Loading conversation history...
                        </div>
                      ) : messages.length === 0 ? (
                        <div className="py-10 text-center space-y-2">
                          <MascotSvg expression="happy" outfit="default" className="w-16 h-18 mx-auto" />
                          <div className="font-bold text-sm text-[#171936]">
                            Say hello to {activeFriend.full_name || activeFriend.username}!
                          </div>
                          <p className="text-xs text-[#5B5E7B] max-w-xs mx-auto">
                            Messages are private between you and your accepted friend and saved across sessions.
                          </p>
                        </div>
                      ) : (
                        messages.map((msg) => {
                          const mine = msg.sender_id === user?.id;
                          return (
                            <div
                              key={msg.id}
                              data-testid="chat-message-bubble"
                              className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}
                            >
                              <div
                                className={`max-w-[82%] sm:max-w-[72%] px-4 py-2.5 text-sm leading-relaxed break-words shadow-xs ${
                                  mine
                                    ? 'bg-gradient-to-r from-[#8B65F8] to-[#6540D7] text-white rounded-2xl rounded-br-sm shadow-sm'
                                    : 'bg-white border border-[#E5DBFF] text-[#171936] rounded-2xl rounded-bl-sm'
                                }`}
                              >
                                {msg.content}
                              </div>
                              <div className="mt-1 px-1 text-[10px] text-[#8D89A9] inline-flex items-center gap-1">
                                <span>{formatMessageTime(msg.created_at)}</span>
                                {mine && (
                                  msg.is_read ? (
                                    <CheckCheck className="w-3 h-3 text-[#6540D7]" aria-label="Read" />
                                  ) : (
                                    <Check className="w-3 h-3 text-[#8D89A9]" aria-label="Sent" />
                                  )
                                )}
                              </div>
                            </div>
                          );
                        })
                      )}
                      <div ref={messagesEndRef} />
                    </div>

                    {/* Composer */}
                    <form
                      onSubmit={handleSendMessage}
                      className="p-3.5 border-t border-[#F0EAFF] bg-white flex items-center gap-2.5"
                    >
                      <input
                        type="text"
                        value={draftMessage}
                        onChange={(e) => setDraftMessage(e.target.value)}
                        maxLength={2000}
                        placeholder={`Message ${activeFriend.full_name || activeFriend.username}...`}
                        data-testid="chat-message-input"
                        className="flex-1 px-4 py-2.5 rounded-full text-sm"
                      />
                      <button
                        type="submit"
                        disabled={!draftMessage.trim() || sendingMessage}
                        data-testid="chat-send-button"
                        className="bloom-btn-primary px-5 py-2.5 text-xs inline-flex items-center gap-1.5 disabled:opacity-50"
                      >
                        <Send className="w-3.5 h-3.5" />
                        {sendingMessage ? 'Sending' : 'Send'}
                      </button>
                    </form>
                  </>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-2">
                    <MessageCircle className="w-10 h-10 text-[#6540D7]" />
                    <div className="font-bold text-sm text-[#171936]">
                      Select a friend to open your private chat
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
