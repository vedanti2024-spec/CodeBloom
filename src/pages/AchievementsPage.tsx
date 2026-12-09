import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, Lock, Sparkles } from 'lucide-react';
import { apiRequest, ApiError } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { AchievementShieldIcon } from '@/components/Illustrations';
import { CodeBloomMascot, MascotSvg, type MascotOutfit } from '@/components/Mascot';

interface AchievementRow {
  id: string;
  slug: string;
  title: string;
  description: string;
  color: string;
  category?: string;
  xp_bonus: number;
  reward_avatar_frame: string | null;
  unlocked_at: string | null;
}

interface MascotRow {
  id: string;
  slug: string;
  name: string;
  title: string;
  description: string;
  outfit_key: string;
  image_url: string;
  unlock_criteria: string;
  xp_required: number;
  unlocked: boolean;
}

export const AchievementsPage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const [achievements, setAchievements] = useState<AchievementRow[]>([]);
  const [mascots, setMascots] = useState<MascotRow[]>([]);
  const [activeMascot, setActiveMascot] = useState('default');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusMsg, setStatusMsg] = useState('');
  const [errMsg, setErrMsg] = useState('');

  const loadData = async () => {
    const [aRes, mRes] = await Promise.all([
      apiRequest<{ achievements: AchievementRow[] }>('/achievements'),
      apiRequest<{ activeMascot: string; mascots: MascotRow[] }>('/mascots'),
    ]);
    setAchievements(aRes.achievements);
    setMascots(mRes.mascots);
    setActiveMascot(mRes.activeMascot || 'default');
  };

  useEffect(() => {
    void loadData();
  }, []);

  const handleEquipMascot = async (slug: string) => {
    setStatusMsg('');
    setErrMsg('');
    try {
      const res = await apiRequest<{ name: string; activeMascot: string }>('/mascots/select', {
        method: 'POST',
        body: JSON.stringify({ slug }),
      });
      setActiveMascot(res.activeMascot);
      await refreshUser();
      setStatusMsg(`Equipped mascot companion: ${res.name}! Check your sidebar.`);
    } catch (e) {
      setErrMsg(e instanceof ApiError ? e.message : 'Unable to equip mascot.');
    }
  };

  const handleEquipFrame = async (frame: string) => {
    setStatusMsg('');
    setErrMsg('');
    try {
      await apiRequest('/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify({ avatarFrame: frame }),
      });
      await refreshUser();
      setStatusMsg(`Equipped "${frame}" avatar frame!`);
    } catch (e) {
      setErrMsg(e instanceof ApiError ? e.message : 'Unable to equip frame.');
    }
  };

  const unlockedCount = achievements.filter((a) => a.unlocked_at).length;
  const visibleAch =
    categoryFilter === 'all'
      ? achievements
      : achievements.filter((a) => (a.category || 'learning') === categoryFilter);

  return (
    <div className="space-y-6">
      <div className="bloom-hero-gradient rounded-3xl border border-[#E5DBFF] shadow-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#FFF6DC] border border-[#F5DDA0] text-amber-500 flex items-center justify-center shadow-sm">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-[#171936]">
              Achievements &amp; Mascot Rewards
            </h1>
            <p className="text-xs text-[#524E78] font-medium">
              Unlocked {unlockedCount} of {achievements.length} badges. Earn XP, projects, and streaks to unlock new CodeBloom Mascot outfits!
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-4 py-2 rounded-full bg-white/90 border border-[#DFD2FF] text-[#6540D7] text-xs font-bold capitalize">
            Companion: {activeMascot}
          </span>
          <span className="px-4 py-2 rounded-full bg-[#E2F6EA] border border-[#BCE8CC] text-emerald-700 text-xs font-bold capitalize">
            Frame: {user?.avatar_frame || 'sprout'}
          </span>
        </div>
      </div>

      {statusMsg && <div className="p-3.5 rounded-2xl bg-[#EEFBF3] border border-[#CBEFD8] text-emerald-800 text-xs font-semibold">{statusMsg}</div>}
      {errMsg && <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">{errMsg}</div>}

      {/* Mascot Collection */}
      <div className="bloom-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-[#171936]">
              Mascot Collection &amp; Outfits
            </h2>
            <p className="text-xs text-[#5B5E7B]">
              Unlock special outfits for your official CodeBloom companion and equip them across your sidebar and profile.
            </p>
          </div>
          <CodeBloomMascot expression="celebrating" size="xs" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {mascots.map((m) => {
            const isEquipped = activeMascot === m.slug;
            return (
              <div
                key={m.id}
                className={`p-4 rounded-2xl border flex flex-col justify-between transition ${
                  isEquipped
                    ? 'bg-[#F5F0FF] border-[#7555D9] shadow-card'
                    : m.unlocked
                      ? 'bg-[#FAF8FF] border-[#E5DBFF]'
                      : 'bg-[#FAF8FF]/60 border-[#EDE6FF] opacity-75'
                }`}
              >
                <div className="text-center space-y-2.5">
                  <div className="relative inline-flex items-center justify-center p-2">
                    <MascotSvg
                      expression={m.unlocked ? 'happy' : 'sleeping'}
                      outfit={(m.outfit_key as MascotOutfit) || 'default'}
                      className={`w-28 h-32 mx-auto ${!m.unlocked ? 'opacity-45 grayscale' : 'mascot-float'}`}
                    />
                    {!m.unlocked && (
                      <span className="absolute top-1 right-1 p-1.5 rounded-full bg-white border border-[#EDE6FF] text-[#8D89A9] shadow-sm">
                        <Lock className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>
                  <div>
                    <div className="font-extrabold text-sm text-[#171936]">{m.name}</div>
                    <div className="text-[11px] font-bold text-[#6540D7]">{m.title}</div>
                  </div>
                  <p className="text-xs text-[#4A4969] leading-relaxed">{m.description}</p>
                  <div className="text-[11px] px-2.5 py-1 rounded-lg bg-[#FFF3DC] text-amber-800 font-semibold">
                    {m.unlock_criteria}
                  </div>
                </div>

                <div className="mt-4">
                  <button
                    disabled={!m.unlocked || isEquipped}
                    onClick={() => handleEquipMascot(m.slug)}
                    className={`w-full py-2 rounded-full text-xs font-bold transition ${
                      isEquipped
                        ? 'bg-[#E2F6EA] border border-[#BCE8CC] text-emerald-700 cursor-default'
                        : m.unlocked
                          ? 'bloom-btn-primary'
                          : 'bg-[#F3F1FA] border border-[#EDE6FF] text-[#8D89A9] cursor-not-allowed'
                    }`}
                  >
                    {isEquipped ? 'Equipped Companion' : m.unlocked ? 'Equip Mascot' : 'Locked'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Category Filter for Badges */}
      <div className="flex flex-wrap gap-2">
        {['all', 'learning', 'coding', 'debugging', 'projects', 'assessments', 'libraries', 'streak', 'mascot', 'friends'].map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold capitalize transition ${
              categoryFilter === cat
                ? 'bg-gradient-to-r from-[#8B65F8] to-[#6540D7] text-white shadow-sm'
                : 'bg-white border border-[#E5DBFF] text-[#5B5E7B] hover:border-[#8B65F8] hover:text-[#171936]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Badge Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {visibleAch.map((ach) => {
          const unlocked = Boolean(ach.unlocked_at);
          const isEquipped = unlocked && user?.avatar_frame === ach.reward_avatar_frame;
          return (
            <div
              key={ach.id}
              className={`bloom-card p-5 flex flex-col justify-between transition ${
                unlocked ? 'border-[#E5DBFF]' : 'opacity-75 bg-white/75'
              }`}
            >
              <div>
                <div className="flex items-start justify-between">
                  <AchievementShieldIcon color={ach.color} unlocked={unlocked} />
                  {unlocked ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E2F6EA] text-emerald-700 text-[11px] font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Unlocked
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FAF8FF] border border-[#EDE6FF] text-[#8D89A9] text-[11px] font-bold">
                      <Lock className="w-3 h-3" /> Locked
                    </span>
                  )}
                </div>
                <h3 className="font-extrabold text-[#171936] text-base mt-3">{ach.title}</h3>
                <p className="text-xs text-[#5B5E7B] mt-1 leading-relaxed">{ach.description}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#F2ECFF] flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#6540D7]">+{ach.xp_bonus} XP</span>
                {ach.reward_avatar_frame && (
                  <button
                    disabled={!unlocked}
                    onClick={() => handleEquipFrame(ach.reward_avatar_frame!)}
                    className={`px-3 py-1 rounded-full text-[11px] font-bold inline-flex items-center gap-1 transition ${
                      isEquipped
                        ? 'bg-[#E2F6EA] text-emerald-700'
                        : unlocked
                          ? 'bg-[#EDE5FF] text-[#5B3CC4] hover:bg-[#DFD2FF]'
                          : 'bg-[#F3F1FA] text-[#8D89A9] cursor-not-allowed'
                    }`}
                  >
                    <Sparkles className="w-3 h-3" />
                    {isEquipped ? 'Equipped Frame' : unlocked ? `Equip ${ach.reward_avatar_frame}` : 'Frame Locked'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
