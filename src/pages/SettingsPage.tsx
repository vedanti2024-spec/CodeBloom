import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCircle2, KeyRound, LogOut, Mail, Moon, Settings as SettingsIcon, Shield, Sun } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { apiRequest, ApiError } from '@/lib/api';

export const SettingsPage: React.FC = () => {
  const { user, refreshUser, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();

  const [lang, setLang] = useState<'en' | 'hi'>(user?.preferred_language || 'en');
  const [privacyPublic, setPrivacyPublic] = useState(user ? (user as unknown as { privacy_public?: boolean }).privacy_public ?? true : true);
  const [showAchievementsPublic, setShowAchievementsPublic] = useState(
    user ? (user as unknown as { show_achievements_public?: boolean }).show_achievements_public ?? true : true
  );
  const [showStreakPublic, setShowStreakPublic] = useState(
    user ? (user as unknown as { show_streak_public?: boolean }).show_streak_public ?? true : true
  );
  const [notifyStreak, setNotifyStreak] = useState(true);
  const [notifyAchievements, setNotifyAchievements] = useState(true);
  const [notifyCommunity, setNotifyCommunity] = useState(true);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [verifyToken, setVerifyToken] = useState(sessionStorage.getItem('codebloom_dev_verify_token') || '');

  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const savePreferences = async () => {
    setMsg('');
    setErr('');
    try {
      await apiRequest('/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify({
          preferredLanguage: lang,
          themePreference: theme,
          privacyPublic,
          showAchievementsPublic,
          showStreakPublic,
          notifyStreak,
          notifyAchievements,
          notifyCommunity,
        }),
      });
      await refreshUser();
      setMsg('Preferences, privacy, and notification settings saved!');
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'Unable to save settings.');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    setErr('');
    try {
      const res = await apiRequest<{ message: string }>('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setMsg(res.message);
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'Unable to update password.');
    }
  };

  const handleVerifyEmail = async () => {
    setMsg('');
    setErr('');
    try {
      const res = await apiRequest<{ message: string }>('/auth/verify-email', {
        method: 'POST',
        body: JSON.stringify({ token: verifyToken }),
      });
      await refreshUser();
      setMsg(res.message);
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'Verification failed.');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bloom-hero-gradient rounded-3xl border border-[#E5DBFF] shadow-card p-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-white/90 border border-[#DFD2FF] text-[#6540D7] flex items-center justify-center shadow-sm">
            <SettingsIcon className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-[#171936]">Account &amp; App Settings</h1>
            <p className="text-xs text-[#524E78] font-medium">Manage theme, privacy controls, notifications, and password security.</p>
          </div>
        </div>
        <button
          onClick={() => {
            logout();
            navigate('/login');
          }}
          className="px-4 py-2 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-rose-100 transition"
        >
          <LogOut className="w-3.5 h-3.5" /> Sign Out
        </button>
      </div>

      {msg && <div className="p-3.5 rounded-xl bg-[#EEFBF3] border border-[#CBEFD8] text-emerald-800 text-xs font-semibold">{msg}</div>}
      {err && <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">{err}</div>}

      {/* Appearance, Language, Privacy & Notifications */}
      <div className="bloom-card p-6 space-y-5">
        <h2 className="font-extrabold text-sm text-[#171936] flex items-center gap-2">
          <Shield className="w-4 h-4 text-[#6540D7]" /> Appearance, Privacy &amp; Notifications
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-bold text-[#5B5E7B] mb-1.5">Theme Mode</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`py-2 px-3 rounded-xl border font-bold inline-flex items-center justify-center gap-1.5 transition ${
                  theme === 'light'
                    ? 'bg-gradient-to-r from-[#8B65F8] to-[#6540D7] border-transparent text-white shadow-sm'
                    : 'bg-[#FAF8FF] border-[#EDE6FF] text-[#5B5E7B] hover:text-[#171936]'
                }`}
              >
                <Sun className="w-3.5 h-3.5" /> Light Cream
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`py-2 px-3 rounded-xl border font-bold inline-flex items-center justify-center gap-1.5 transition ${
                  theme === 'dark'
                    ? 'bg-gradient-to-r from-[#8B65F8] to-[#6540D7] border-transparent text-white shadow-sm'
                    : 'bg-[#FAF8FF] border-[#EDE6FF] text-[#5B5E7B] hover:text-[#171936]'
                }`}
              >
                <Moon className="w-3.5 h-3.5" /> Dark Mode
              </button>
            </div>
          </div>

          <div>
            <label className="block font-bold text-[#5B5E7B] mb-1.5">Learning Language</label>
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value as 'en' | 'hi')}
              className="w-full px-3.5 py-2 rounded-xl text-xs"
            >
              <option value="en">English</option>
              <option value="hi">हिन्दी (Hindi)</option>
            </select>
          </div>
        </div>

        <div className="space-y-2.5 pt-2 border-t border-[#F0EAFF] text-xs text-[#171936]">
          <div className="font-extrabold text-[#6540D7]">Community Privacy Controls</div>
          <label className="flex items-center justify-between cursor-pointer text-[#4A4969] hover:text-[#171936]">
            <span>Allow fellow students to find my public profile &amp; XP</span>
            <input type="checkbox" checked={privacyPublic} onChange={(e) => setPrivacyPublic(e.target.checked)} />
          </label>
          <label className="flex items-center justify-between cursor-pointer text-[#4A4969] hover:text-[#171936]">
            <span>Show my earned achievements publicly</span>
            <input
              type="checkbox"
              checked={showAchievementsPublic}
              onChange={(e) => setShowAchievementsPublic(e.target.checked)}
            />
          </label>
          <label className="flex items-center justify-between cursor-pointer text-[#4A4969] hover:text-[#171936]">
            <span>Show my daily streak on Community Leaderboard</span>
            <input type="checkbox" checked={showStreakPublic} onChange={(e) => setShowStreakPublic(e.target.checked)} />
          </label>
        </div>

        <div className="space-y-2.5 pt-2 border-t border-[#F0EAFF] text-xs text-[#171936]">
          <div className="font-extrabold text-[#6540D7] flex items-center gap-1.5">
            <Bell className="w-3.5 h-3.5" /> Notification Preferences
          </div>
          <label className="flex items-center justify-between cursor-pointer text-[#4A4969] hover:text-[#171936]">
            <span>Learning streak milestones</span>
            <input type="checkbox" checked={notifyStreak} onChange={(e) => setNotifyStreak(e.target.checked)} />
          </label>
          <label className="flex items-center justify-between cursor-pointer text-[#4A4969] hover:text-[#171936]">
            <span>Badge &amp; mascot unlocks</span>
            <input
              type="checkbox"
              checked={notifyAchievements}
              onChange={(e) => setNotifyAchievements(e.target.checked)}
            />
          </label>
          <label className="flex items-center justify-between cursor-pointer text-[#4A4969] hover:text-[#171936]">
            <span>Community post replies</span>
            <input type="checkbox" checked={notifyCommunity} onChange={(e) => setNotifyCommunity(e.target.checked)} />
          </label>
        </div>

        <button onClick={() => void savePreferences()} className="bloom-btn-primary px-5 py-2.5 text-xs">
          Save Settings
        </button>
      </div>

      {/* Password Update */}
      <form onSubmit={handleChangePassword} className="bloom-card p-6 space-y-3.5">
        <h2 className="font-extrabold text-sm text-[#171936] flex items-center gap-2">
          <KeyRound className="w-4 h-4 text-[#6540D7]" /> Change Password
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Current password"
            className="px-3.5 py-2.5 rounded-xl"
          />
          <input
            type="password"
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New strong password"
            className="px-3.5 py-2.5 rounded-xl"
          />
          <input
            type="password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm new password"
            className="px-3.5 py-2.5 rounded-xl"
          />
        </div>
        <button className="bloom-btn-primary px-5 py-2 text-xs">
          Update Password
        </button>
      </form>

      {/* Email Verification */}
      <div className="bloom-card p-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Mail className="w-4 h-4 text-[#6540D7]" />
            <div>
              <div className="font-extrabold text-sm text-[#171936]">Email Verification ({user?.email})</div>
              <div className="text-xs text-[#5B5E7B]">
                {user?.email_verified ? 'Verified account email.' : 'Paste your verification token below to verify.'}
              </div>
            </div>
          </div>
          {user?.email_verified && (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#E2F6EA] text-emerald-700 text-xs font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" /> Verified
            </span>
          )}
        </div>
        {!user?.email_verified && (
          <div className="mt-3 flex gap-2">
            <input
              type="text"
              value={verifyToken}
              onChange={(e) => setVerifyToken(e.target.value)}
              placeholder="Verification token"
              className="flex-1 px-3.5 py-2 rounded-xl text-xs font-mono"
            />
            <button onClick={() => void handleVerifyEmail()} className="px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold transition">
              Verify
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
