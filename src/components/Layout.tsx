import React, { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  Award,
  Bell,
  BookOpen,
  Bot,
  Bug,
  ChevronDown,
  ChevronRight,
  Code2,
  Dna,
  Home,
  LogOut,
  Menu,
  Moon,
  Play,
  Search,
  Settings,
  ShieldAlert,
  Sun,
  Trophy,
  User,
  Users,
  Video,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { apiRequest } from '@/lib/api';
import { CodeBloomLogo, SidebarFooterIllustration, TopLeftLeafDecor } from './Illustrations';
import { MascotSvg, type MascotOutfit } from './Mascot';

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  link: string;
  created_at: string;
}

interface SearchHit {
  type: 'lesson' | 'library' | 'challenge' | 'project';
  slug: string;
  title: string;
  subtitle: string;
}

const MAIN_NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/courses', label: 'Learn Python', icon: BookOpen, hasChevron: true },
  { to: '/challenges', label: 'Coding Challenges', icon: Trophy },
  { to: '/bug-detective', label: 'Bug Detective', icon: Bug },
  { to: '/visualizer', label: 'Code Visualizer', icon: Play },
  { to: '/ai-tutor', label: 'AI Coding Tutor', icon: Bot },
  { to: '/live-interview', label: 'AI Live Interview', icon: Video },
  { to: '/learning-dna', label: 'Learning DNA', icon: Activity },
  { to: '/projects', label: 'My Projects', icon: Code2 },
  { to: '/achievements', label: 'Achievements', icon: Award },
  { to: '/friends', label: 'Friends', icon: Users },
];

const SECONDARY_NAV_ITEMS = [
  { to: '/profile', label: 'My Profile', icon: User },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export const Layout: React.FC = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const isHomeDashboard = location.pathname === '/';
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchHit[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const loadNotifications = async () => {
    try {
      const res = await apiRequest<{ notifications: NotificationItem[] }>('/notifications');
      setNotifications(res.notifications);
    } catch {
      // ignore transient errors
    }
  };

  useEffect(() => {
    void loadNotifications();
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') {
        void apiRequest('/analytics/time', {
          method: 'POST',
          body: JSON.stringify({ pagePath: window.location.pathname, seconds: 30 }),
        }).catch(() => {});
      }
    }, 30000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 2) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await apiRequest<{ results: SearchHit[] }>(`/search?q=${encodeURIComponent(q)}`);
        setSearchResults(res.results);
        setSearchOpen(true);
      } catch {
        setSearchResults([]);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const handleSelectSearch = (hit: SearchHit) => {
    setSearchOpen(false);
    setSearchQuery('');
    if (hit.type === 'lesson') navigate(`/lessons/${hit.slug}`);
    else if (hit.type === 'library') navigate(`/libraries/${hit.slug}`);
    else if (hit.type === 'challenge') navigate(`/challenges?slug=${hit.slug}`);
    else if (hit.type === 'project') navigate(`/projects?slug=${hit.slug}`);
  };

  const handleMarkAllRead = async () => {
    await apiRequest('/notifications/read-all', { method: 'POST' });
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
  };

  const frameBorderMap: Record<string, string> = {
    sprout: 'ring-2 ring-emerald-400',
    mint: 'ring-2 ring-emerald-500',
    indigo: 'ring-2 ring-[#7555D9]',
    purple: 'ring-2 ring-[#7555D9]',
    gold: 'ring-2 ring-amber-400',
    crown: 'ring-2 ring-amber-500',
    champion: 'ring-2 ring-yellow-400',
  };

  const activeOutfit: MascotOutfit =
    user?.active_mascot && ['coder', 'scientist', 'explorer', 'master'].includes(user.active_mascot)
      ? (user.active_mascot as MascotOutfit)
      : 'default';

  const SidebarContent = () => (
    <div className="flex flex-col h-full min-h-0 overflow-hidden bg-gradient-to-b from-[#111434] via-[#15183C] to-[#1A1C46] text-white w-[216px] select-none relative border-r border-white/5">
      {/* Original Logo + Compact Mascot Box */}
      <div className="sidebar-header-wrap shrink-0 px-3.5 pt-3 pb-1.5 space-y-2 relative z-10">
        <div className="flex items-center justify-between">
          <NavLink to="/" onClick={() => setMobileOpen(false)}>
            <CodeBloomLogo />
          </NavLink>
          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1 text-[#A5A7D0] hover:text-white rounded-lg"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <NavLink to="/" onClick={() => setMobileOpen(false)} className="sidebar-mascot-wrap flex justify-center">
          <div className="sidebar-mascot-box rounded-2xl bg-[#1F2352]/90 border border-white/10 px-4 py-1.5 flex items-center justify-center shadow-inner">
            <MascotSvg expression="happy" outfit={activeOutfit} className="sidebar-mascot-svg w-[44px] h-[48px] mascot-float" />
          </div>
        </NavLink>
      </div>

      {/* Primary Sidebar Navigation */}
      <nav className="sidebar-scroll relative z-10 flex-1 min-h-0 px-2.5 space-y-0.5 overflow-y-auto overscroll-contain py-1">
        {MAIN_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `sidebar-nav-item flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl text-[12.5px] transition-all duration-150 ${
                  isActive
                    ? 'bg-gradient-to-r from-[#7D5CF0] to-[#5B45DF] text-white font-semibold shadow-[0_6px_16px_rgba(91,69,223,0.4)]'
                    : 'text-[#C8CAE8] hover:text-white hover:bg-white/10 font-medium'
                }`
              }
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className="w-[15px] h-[15px] shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.hasChevron && <ChevronRight className="w-3.5 h-3.5 opacity-75 shrink-0" />}
            </NavLink>
          );
        })}

        <div className="my-1 border-t border-white/10 pt-1 space-y-0.5">
          {SECONDARY_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `sidebar-nav-item flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-[12.5px] transition-all duration-150 ${
                    isActive
                      ? 'bg-gradient-to-r from-[#7D5CF0] to-[#5B45DF] text-white font-semibold shadow-[0_6px_16px_rgba(91,69,223,0.4)]'
                      : 'text-[#C8CAE8] hover:text-white hover:bg-white/10 font-medium'
                  }`
                }
              >
                <Icon className="w-[15px] h-[15px] shrink-0" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              setLogoutConfirmOpen(true);
            }}
            className="sidebar-nav-item w-full flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-[12.5px] text-[#C8CAE8] hover:text-rose-200 hover:bg-white/10 font-medium transition-all duration-150 text-left"
          >
            <LogOut className="w-[15px] h-[15px] shrink-0" />
            <span className="truncate">Logout</span>
          </button>
        </div>

        {user?.role === 'admin' && (
          <div className="pt-1 mt-1 border-t border-white/10">
            <NavLink
              to="/admin"
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `sidebar-nav-item flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-[12.5px] transition-all duration-150 ${
                  isActive
                    ? 'bg-gradient-to-r from-[#7D5CF0] to-[#5B45DF] text-white font-semibold shadow-sm'
                    : 'text-amber-300/90 hover:text-amber-200 hover:bg-white/10 font-medium'
                }`
              }
            >
              <ShieldAlert className="w-[15px] h-[15px] shrink-0" />
              <span>Admin Dashboard</span>
            </NavLink>
          </div>
        )}
      </nav>

      <SidebarFooterIllustration />
    </div>
  );

  return (
    <div
      className={`min-h-screen flex transition-colors overflow-x-clip ${
        isHomeDashboard ? 'bg-[#FFF9F2] dark:bg-[#12142F]' : 'bg-[#FFF8F0] dark:bg-[#141230]'
      }`}
    >
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:flex flex-col w-[216px] shrink-0 sticky top-0 h-screen h-[100dvh] overflow-hidden shadow-xl">
        <SidebarContent />
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-[#110F29]/60 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10 h-full max-h-[100dvh] overflow-hidden">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen relative">
        {/* Top Header */}
        <header
          className={`sticky top-0 z-30 backdrop-blur-md border-b border-[#EAE5FA]/70 dark:border-white/10 flex items-center justify-between gap-3 relative ${
            isHomeDashboard
              ? 'bg-[#FFF9F2]/95 dark:bg-[#12142F]/95 px-4 sm:px-6 md:pl-14 py-1.5'
              : 'bg-[#FFF8F4]/85 dark:bg-[#141230]/85 px-4 sm:px-7 py-2.5'
          }`}
        >
          {isHomeDashboard && <TopLeftLeafDecor />}
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-white dark:bg-[#1B183E] border border-[#EDE6FF] text-[#171936] dark:text-white shadow-sm"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div ref={searchRef} className="relative flex-1">
              <div className="flex items-center bg-white dark:bg-[#1B183E] rounded-full border border-[#EDE6FF] dark:border-white/15 px-4 py-2 shadow-sm focus-within:ring-2 focus-within:ring-[#7555D9]/30 focus-within:border-[#7555D9] transition">
                <Search className="w-4 h-4 text-[#7555D9] mr-2.5 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => searchResults.length > 0 && setSearchOpen(true)}
                  placeholder="Search for lessons, topics... (e.g. loops, functions)"
                  className="w-full text-sm text-[#171936] dark:text-white placeholder:text-slate-400 bg-transparent focus:outline-none border-none"
                />
              </div>

              {searchOpen && searchResults.length > 0 && (
                <div className="absolute left-0 right-0 mt-2 bg-white dark:bg-[#1B183E] rounded-2xl border border-[#EDE6FF] dark:border-white/15 shadow-xl py-2 z-50 max-h-80 overflow-y-auto">
                  {searchResults.map((hit) => (
                    <button
                      key={`${hit.type}-${hit.slug}`}
                      onClick={() => handleSelectSearch(hit)}
                      className="w-full px-4 py-2.5 text-left hover:bg-[#F4EEFF] dark:hover:bg-white/10 flex items-center justify-between gap-3 transition"
                    >
                      <div>
                        <div className="text-sm font-semibold text-[#171936] dark:text-white">{hit.title}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-300 capitalize">{hit.subtitle}</div>
                      </div>
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#EDE5FF] text-[#5B3CC4] capitalize">
                        {hit.type}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Controls: Theme Toggle, Notification Bell, User Avatar */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Theme Toggle Pill */}
            <button
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="flex items-center gap-1.5 bg-white dark:bg-[#1A1D42] border border-[#E7E2FA] dark:border-white/15 rounded-full px-2.5 py-1 shadow-sm transition hover:border-[#7555D9]/50"
            >
              <span
                className={`p-1 rounded-full transition ${
                  theme === 'light' ? 'bg-amber-100 text-amber-500' : 'text-slate-400'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
              </span>
              <span className="hidden sm:inline text-xs font-semibold text-[#5C5F82] dark:text-slate-300">
                {theme === 'light' ? 'Sun' : 'Dark'}
              </span>
              <span
                className={`p-1 rounded-full transition ${
                  theme === 'dark' ? 'bg-[#7555D9] text-white' : 'text-slate-400'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
              </span>
            </button>

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setProfileOpen(false);
                  if (!notifOpen) void loadNotifications();
                }}
                className="relative p-2.5 bg-white dark:bg-[#1B183E] border border-[#EDE6FF] dark:border-white/15 rounded-full text-slate-600 dark:text-white shadow-sm hover:text-[#7555D9] transition"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-[#FFF8F4]">
                    {unreadCount}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-[#1B183E] rounded-2xl border border-[#EDE6FF] dark:border-white/15 shadow-2xl z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-[#EDE6FF] dark:border-white/10 flex items-center justify-between">
                    <span className="font-bold text-sm text-[#171936] dark:text-white">Notifications</span>
                    {unreadCount > 0 && (
                      <button
                        onClick={handleMarkAllRead}
                        className="text-xs font-semibold text-[#7555D9] hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[#F4EEFF] dark:divide-white/10">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-xs text-slate-500 text-center">No notifications yet.</div>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          onClick={async () => {
                            if (!n.is_read) {
                              await apiRequest(`/notifications/${n.id}/read`, { method: 'PATCH' });
                              setNotifications((prev) => prev.map((x) => (x.id === n.id ? { ...x, is_read: true } : x)));
                            }
                            setNotifOpen(false);
                            if (n.link) navigate(n.link);
                          }}
                          className={`w-full text-left px-4 py-3 hover:bg-[#F9F6FF] dark:hover:bg-white/5 transition ${
                            !n.is_read ? 'bg-[#F4EEFF]/80 dark:bg-[#7555D9]/15' : ''
                          }`}
                        >
                          <div className="text-xs font-bold text-[#171936] dark:text-white">{n.title}</div>
                          <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{n.message}</div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User Avatar Pill (matches reference top-right Riya / Student header pill) */}
            <div className="relative">
              <button
                onClick={() => {
                  setProfileOpen((v) => !v);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 bg-white dark:bg-[#1A1D42] border border-[#E7E2FA] dark:border-white/15 rounded-full pl-1.5 pr-3 py-1 shadow-sm hover:border-[#7555D9]/50 transition"
              >
                <div
                  className={`w-8 h-8 rounded-full overflow-hidden bg-gradient-to-br from-[#8B65F8] to-[#6540D7] flex items-center justify-center text-white font-bold text-xs shrink-0 ${
                    frameBorderMap[user?.avatar_frame || 'sprout'] || ''
                  }`}
                >
                  {user?.avatar_url ? (
                    <img src={user.avatar_url} alt={user.username} className="w-full h-full object-cover" />
                  ) : (
                    (user?.full_name || user?.username || 'C').slice(0, 1).toUpperCase()
                  )}
                </div>
                <div className="hidden sm:block text-left leading-tight">
                  <div className="text-xs font-bold text-[#141738] dark:text-white max-w-[90px] truncate">
                    {(user?.full_name || user?.username || 'Coder').split(' ')[0]}
                  </div>
                  <div className="text-[10px] font-medium text-[#6C7093] dark:text-slate-400 capitalize">
                    {user?.role || 'student'}
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#1B183E] rounded-2xl border border-[#EDE6FF] dark:border-white/15 shadow-2xl py-2 z-50">
                  <div className="px-4 py-2 border-b border-[#EDE6FF] dark:border-white/10">
                    <div className="text-sm font-bold text-[#171936] dark:text-white truncate">{user?.full_name || user?.username}</div>
                    <div className="text-xs text-slate-500 truncate">@{user?.username}</div>
                  </div>
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      navigate('/profile');
                    }}
                    className="w-full px-4 py-2.5 text-left text-sm text-[#171936] dark:text-white hover:bg-[#F4EEFF] dark:hover:bg-white/10 flex items-center gap-2.5"
                  >
                    <User className="w-4 h-4 text-[#7555D9]" />
                    <span>My Profile</span>
                  </button>
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      navigate('/settings');
                    }}
                    className="w-full px-4 py-2.5 text-left text-sm text-[#171936] dark:text-white hover:bg-[#F4EEFF] dark:hover:bg-white/10 flex items-center gap-2.5"
                  >
                    <Settings className="w-4 h-4 text-[#7555D9]" />
                    <span>Settings</span>
                  </button>
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      navigate('/playground');
                    }}
                    className="w-full px-4 py-2.5 text-left text-sm text-[#171936] dark:text-white hover:bg-[#F4EEFF] dark:hover:bg-white/10 flex items-center gap-2.5"
                  >
                    <Code2 className="w-4 h-4 text-[#7555D9]" />
                    <span>Python Compiler</span>
                  </button>
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      navigate('/certificates');
                    }}
                    className="w-full px-4 py-2.5 text-left text-sm text-[#171936] dark:text-white hover:bg-[#F4EEFF] dark:hover:bg-white/10 flex items-center gap-2.5"
                  >
                    <Dna className="w-4 h-4 text-[#7555D9]" />
                    <span>Certificates</span>
                  </button>
                  {user?.role === 'admin' && (
                    <button
                      onClick={() => {
                        setProfileOpen(false);
                        navigate('/admin');
                      }}
                      className="w-full px-4 py-2.5 text-left text-sm text-amber-600 dark:text-amber-300 hover:bg-amber-50 flex items-center gap-2.5"
                    >
                      <ShieldAlert className="w-4 h-4" />
                      <span>Admin Dashboard</span>
                    </button>
                  )}
                  <div className="border-t border-[#EDE6FF] dark:border-white/10 mt-1 pt-1">
                    <button
                      onClick={() => {
                        setProfileOpen(false);
                        setLogoutConfirmOpen(true);
                      }}
                      className="w-full px-4 py-2.5 text-left text-sm text-rose-600 hover:bg-rose-50 flex items-center gap-2.5"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Page Content */}
        <main
          className={`flex-1 min-w-0 w-full mx-auto ${
            isHomeDashboard
              ? 'px-4 sm:px-6 pt-2 pb-2.5 max-w-[1440px] lg:h-[calc(100dvh-50px)] lg:min-h-[670px] lg:flex lg:flex-col'
              : 'px-4 sm:px-7 pb-10 pt-5 max-w-[1400px]'
          }`}
        >
          <Outlet />
        </main>
      </div>

      {/* Logout Confirmation Modal */}
      {logoutConfirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#171936]/55 backdrop-blur-sm p-4"
        >
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#1E1C42] border border-[#E5DBFF] dark:border-white/15 shadow-2xl p-6 space-y-4">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center shrink-0">
                <LogOut className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h2 id="logout-confirm-title" className="text-lg font-extrabold text-[#171936] dark:text-white">
                  Are you sure you want to log out?
                </h2>
                <p className="text-xs sm:text-sm text-[#5B5E7B] dark:text-[#C8CAE8] leading-relaxed">
                  You will need to log in again to access your learning progress.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setLogoutConfirmOpen(false)}
                className="px-4 py-2 rounded-full bg-[#FAF8FF] border border-[#DFD2FF] text-xs sm:text-sm font-bold text-[#171936] hover:bg-[#F1ECFF] transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setLogoutConfirmOpen(false);
                  logout();
                  navigate('/login');
                }}
                className="px-5 py-2 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-bold transition shadow-sm"
              >
                Yes, Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
