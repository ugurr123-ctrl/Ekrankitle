import React, { useState } from 'react';
import { Lock, Moon, Plus, RotateCcw, Shield, Unlock } from 'lucide-react';
import { AppState, CharacterId, EarnRatio, LockedApp, OutfitId, VaultRules, WorldId } from '../types/app';
import { CHARACTERS, OUTFITS, WORLDS, formatCompactMinutes, getCharacterName } from '../data/defaults';
import { WorldScene } from './WorldScene';
import { MascotCompanion } from './MascotCompanion';

interface RulesSettingsProps {
  state: AppState;
  onToggleAppLock: (appId: string) => void;
  onAddCustomApp: (name: string, category: string) => void;
  onTestAppShield: (app: LockedApp) => void;
  onUpdateDailyLimit: (limitMin: number) => void;
  onUpdateRules: (patch: Partial<VaultRules>) => void;
  onChangeCharacter: (characterId: CharacterId) => void;
  onChangeWorld: (worldId: WorldId) => void;
  onChangeOutfit: (outfitId: OutfitId) => void;
  onReplayOnboarding: () => void;
}

const RATIOS: { id: EarnRatio; label: string; desc: string }[] = [
  { id: 'balanced', label: '1:1 Dengeli', desc: '1 dk görev = 1 dk pil' },
  { id: 'strict', label: '2:1 Sıkı', desc: '2 dk görev = 1 dk pil' },
  { id: 'relaxed', label: '1:1.5 Rahat', desc: '1 dk görev = 1.5 dk pil' },
];

export function RulesSettings({
  state,
  onToggleAppLock,
  onAddCustomApp,
  onTestAppShield,
  onUpdateDailyLimit,
  onUpdateRules,
  onChangeCharacter,
  onChangeWorld,
  onChangeOutfit,
  onReplayOnboarding,
}: RulesSettingsProps) {
  const [customAppName, setCustomAppName] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customAppName.trim();
    if (!trimmed) return;
    onAddCustomApp(trimmed, 'Sosyal Medya');
    setCustomAppName('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#17202E] tracking-tight">
          Kurallar
        </h1>
        <p className="text-sm text-slate-500 mt-1 font-medium">
          Mola planındaki uygulamalarını, günlük limitini ve {getCharacterName(state.characterId)} dostunun
          dünyasını yönet.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Locked Apps Manager */}
        <section className="lg:col-span-6 p-4 sm:p-6 rounded-[28px] bg-white shadow-[0_8px_24px_rgba(23,32,46,0.06)] border border-slate-100 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-xl font-extrabold text-[#17202E]">
              Mola planındaki uygulamalar
            </h2>
            <span className="text-xs font-bold text-[#22B84A] tabular-nums whitespace-nowrap shrink-0">
              {state.lockedApps.filter((a) => a.locked).length} seçili
            </span>
          </div>

          <form onSubmit={handleAdd} className="flex gap-2">
            <input
              type="text"
              value={customAppName}
              onChange={(e) => setCustomAppName(e.target.value)}
              placeholder="Uygulama ekle (örn. Pinterest, Kick)"
              maxLength={28}
              className="min-w-0 flex-1 h-11 px-3.5 sm:px-4 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#22B84A]"
            />
            <button
              type="submit"
              className="h-11 px-4 rounded-2xl bg-[#1C2634] text-white font-display font-bold text-xs inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              Ekle
            </button>
          </form>

          <div className="divide-y divide-slate-100">
            {state.lockedApps.map((app) => (
              <div
                key={app.id}
                className="py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-2.5 sm:gap-3"
              >
                <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
                  <span
                    className="w-10 h-10 rounded-xl text-white font-display font-extrabold text-xs flex items-center justify-center shrink-0"
                    style={{ backgroundColor: app.brandColor }}
                  >
                    {app.shortCode}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-sm text-[#17202E] truncate">{app.name}</p>
                    <p className="text-xs text-slate-400 truncate">{app.category}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                  {app.locked && (
                    <button
                      type="button"
                      onClick={() => onTestAppShield(app)}
                      className="h-9 px-2.5 sm:px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-600 cursor-pointer whitespace-nowrap"
                    >
                      Test et
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onToggleAppLock(app.id)}
                    className={`h-9 px-2.5 sm:px-3.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                      app.locked
                        ? 'bg-emerald-50 text-[#18963A]'
                        : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    {app.locked ? (
                      <Lock className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <Unlock className="w-3.5 h-3.5 shrink-0" />
                    )}
                    {app.locked ? 'Planda' : 'Plan dışında'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Right: Character, World & Outfit Customizer + Limits */}
        <div className="lg:col-span-6 space-y-6">
          {/* Character, World & Outfit Live Customizer */}
          <section className="p-4 sm:p-6 rounded-[28px] bg-white shadow-[0_8px_24px_rgba(23,32,46,0.06)] border border-slate-100 space-y-4">
            <h2 className="font-display text-xl font-extrabold text-[#17202E]">
              Karakter, Dünya &amp; Kombin
            </h2>

            <WorldScene
              characterId={state.characterId}
              worldId={state.worldId}
              outfitId={state.outfitId}
              mood="happy"
              compact
              mascotSize={132}
            />

            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-500">
                Karakter ·{' '}
                <span className="text-[#17202E]">
                  {CHARACTERS.find((c) => c.id === state.characterId)?.name} (
                  {CHARACTERS.find((c) => c.id === state.characterId)?.role})
                </span>
              </p>
              <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                {CHARACTERS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onChangeCharacter(c.id)}
                    aria-label={c.name}
                    className={`min-w-0 p-1 sm:p-1.5 rounded-2xl bg-[#F8FAFC] flex flex-col items-center justify-center gap-0.5 overflow-hidden border-[3px] transition-all cursor-pointer ${
                      state.characterId === c.id
                        ? 'border-[#F45D86] bg-rose-50'
                        : 'border-slate-100 hover:border-slate-200'
                    }`}
                  >
                    <div className="w-9 h-9 sm:w-11 sm:h-11 flex items-center justify-center">
                      <MascotCompanion
                        characterId={c.id}
                        outfit={state.outfitId}
                        fluid
                        animate={false}
                      />
                    </div>
                    <span className="text-[10px] sm:text-[11px] font-bold text-[#17202E] truncate max-w-full">
                      {c.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-500">
                Dünya ·{' '}
                <span className="text-[#17202E]">
                  {WORLDS.find((w) => w.id === state.worldId)?.name}
                </span>
              </p>
              <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
                {WORLDS.map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => onChangeWorld(w.id)}
                    aria-label={w.name}
                    className={`aspect-square w-full rounded-xl sm:rounded-2xl border-[3px] transition-all cursor-pointer ${
                      state.worldId === w.id
                        ? 'border-[#F45D86]'
                        : 'border-slate-100 hover:border-slate-300'
                    }`}
                    style={{
                      background: `linear-gradient(180deg, ${w.skyTop} 0%, ${w.skyBottom} 60%, ${w.islandTop} 60%, ${w.islandTop} 100%)`,
                    }}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-500">
                Kombin ·{' '}
                <span className="text-[#17202E]">
                  {OUTFITS.find((o) => o.id === state.outfitId)?.name}
                </span>
              </p>
              <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
                {OUTFITS.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => onChangeOutfit(o.id)}
                    aria-label={o.name}
                    className={`aspect-square w-full p-0.5 sm:p-1 rounded-xl sm:rounded-2xl bg-[#F8FAFC] flex items-center justify-center overflow-hidden border-[3px] transition-all cursor-pointer ${
                      state.outfitId === o.id
                        ? 'border-[#F45D86] bg-rose-50'
                        : 'border-slate-100 hover:border-slate-200'
                    }`}
                  >
                    <MascotCompanion
                      characterId={state.characterId}
                      outfit={o.id}
                      fluid
                      animate={false}
                    />
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Limits & Night Lock Card */}
          <section className="p-4 sm:p-6 rounded-[28px] bg-white shadow-[0_8px_24px_rgba(23,32,46,0.06)] border border-slate-100 space-y-5">
            <h2 className="font-display text-xl font-extrabold text-[#17202E]">
              Limit &amp; Koruma
            </h2>

            <div className="space-y-2">
              <div className="flex justify-between gap-2 text-sm font-bold">
                <span className="text-slate-600">Günlük mola sınırı</span>
                <span className="text-[#22B84A] tabular-nums whitespace-nowrap shrink-0">
                  {formatCompactMinutes(state.profile.dailyLimitMin)}
                </span>
              </div>
              <input
                type="range"
                min={15}
                max={180}
                step={15}
                disabled={state.rules.strictMode}
                value={state.profile.dailyLimitMin}
                onChange={(e) => onUpdateDailyLimit(Number(e.target.value))}
                className="w-full fun-slider disabled:opacity-45 disabled:cursor-not-allowed"
              />
              {state.rules.strictMode && (
                <p className="text-[11px] font-semibold text-[#F45D86]">
                  Katı mod açık olduğu için günlük limit değiştirilemez.
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {RATIOS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => onUpdateRules({ earnRatio: r.id })}
                  className={`p-3 rounded-2xl border-2 text-left transition-colors cursor-pointer ${
                    state.rules.earnRatio === r.id
                      ? 'border-[#22B84A] bg-emerald-50/70'
                      : 'border-slate-100 bg-slate-50 hover:border-slate-200'
                  }`}
                >
                  <p className="font-display font-bold text-xs text-[#17202E]">{r.label}</p>
                  <p className="text-[11px] font-semibold text-slate-500 mt-0.5">{r.desc}</p>
                </button>
              ))}
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <Moon className="w-4 h-4 text-indigo-500 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#17202E]">Gece kilidi</p>
                      <p className="text-xs text-slate-400 font-mono">
                        {state.rules.nightLockStart} – {state.rules.nightLockEnd}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={state.rules.nightLockEnabled}
                    aria-label="Gece kilidi"
                    onClick={() =>
                      onUpdateRules({ nightLockEnabled: !state.rules.nightLockEnabled })
                    }
                    className={`w-12 h-7 rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
                      state.rules.nightLockEnabled ? 'bg-[#22B84A]' : 'bg-slate-200'
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                        state.rules.nightLockEnabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {state.rules.nightLockEnabled && (
                  <div className="grid grid-cols-2 gap-2.5 pl-6">
                    <label className="block space-y-1">
                      <span className="text-[11px] font-bold text-slate-400">Başlangıç</span>
                      <input
                        type="time"
                        value={state.rules.nightLockStart}
                        onChange={(e) => onUpdateRules({ nightLockStart: e.target.value })}
                        className="w-full h-9 px-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono font-bold text-[#17202E]"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-[11px] font-bold text-slate-400">Bitiş</span>
                      <input
                        type="time"
                        value={state.rules.nightLockEnd}
                        onChange={(e) => onUpdateRules({ nightLockEnd: e.target.value })}
                        className="w-full h-9 px-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono font-bold text-[#17202E]"
                      />
                    </label>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <Shield className="w-4 h-4 text-[#F45D86] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#17202E]">Katı mod</p>
                    <p className="text-xs text-slate-400">Günlük limit değişikliği kilitlenir</p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={state.rules.strictMode}
                  aria-label="Katı mod"
                  onClick={() => onUpdateRules({ strictMode: !state.rules.strictMode })}
                  className={`w-12 h-7 rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
                    state.rules.strictMode ? 'bg-[#F45D86]' : 'bg-slate-200'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                      state.rules.strictMode ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            {state.profile.signatureDataUrl && (
              <div className="p-4 rounded-2xl bg-[#FFF9EC] border border-[#EADCC0] space-y-2">
                <div className="flex justify-between gap-2 text-[11px] font-bold text-amber-900/60">
                  <span>İMZALI SÖZÜN</span>
                  <span>{state.profile.pledgeDate}</span>
                </div>
                <img
                  src={state.profile.signatureDataUrl}
                  alt="İmzan"
                  className="max-h-16 mx-auto object-contain"
                />
              </div>
            )}

            <button
              type="button"
              onClick={onReplayOnboarding}
              className="w-full h-11 rounded-2xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-600 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              Kurulumu yeniden aç
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
