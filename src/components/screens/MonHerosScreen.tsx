import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  ChevronRight,
  Cloud,
  Eye,
  Lock,
  LogOut,
  Music,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { CloudAuthUser, CloudSyncStatus } from '../../services/firebaseSync';
import { SHOP_ITEMS } from '../../data/content';
import { getWonderChestArtifacts } from '../../game/artifacts';
import {
  computeRank,
  getShopItemCharges,
  MAX_POWER_USES,
  PlayerState,
  RANK_THRESHOLDS,
  RankName,
  RECHARGE_POWER_PRICE,
} from '../../game/engine';
import { SHOP_ITEM_POWER_LABELS } from '../../game/jokers';
import {
  loadSoundSettings,
  playSoundEffect,
  saveSoundSettings,
  SoundSettings,
  subscribeSoundSettings,
  syncAmbientMusic,
} from '../../utils/soundSettings';
import { speakArabic } from '../../utils/speech';
import { SpeakerIcon } from '../ui/SpeakerIcon';
import { ShopItemIcon } from '../art/CharacterPortraits';
import { GameIcon, HeroPortrait, RankMedallion } from '../art/GameAssets';
import { AvatarPickerModal } from '../ui/AvatarPickerModal';
import { PWAInstallControl } from '../ui/PWAInstallControl';

type HeroSubModal = 'treasure' | 'shop' | 'settings' | null;

interface MonHerosScreenProps {
  state: PlayerState;
  onPurchaseItem: (itemId: string, price: number) => void;
  onRechargeItem?: (itemId: string, price?: number) => void;
  onToggleEquip: (itemId: string) => void;
  onUpdateHeroProfile?: (updates: { avatarId?: string; name?: string }) => void;
  onToggleReadingHints?: () => void;
  onResetProgress?: () => void;
  onOpenCloudSync?: () => void;
  onSignOut?: () => void | Promise<void>;
  cloudUser?: CloudAuthUser | null;
  cloudSyncStatus?: CloudSyncStatus;
}

const SHORT_RANK_LABELS: Record<RankName, string> = {
  Voyageur: 'Voyageur',
  'Apprenti magicien': 'Apprenti',
  Marchand: 'Marchand',
  Vizir: 'Vizir',
  Sultan: 'Sultan',
};

export const MonHerosScreen: React.FC<MonHerosScreenProps> = ({
  state,
  onPurchaseItem,
  onRechargeItem,
  onToggleEquip,
  onUpdateHeroProfile,
  onToggleReadingHints,
  onResetProgress,
  onOpenCloudSync,
  onSignOut,
  cloudUser,
  cloudSyncStatus = 'unconfigured',
}) => {
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const [activeModal, setActiveModal] = useState<HeroSubModal>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const resetConfirmRef = useRef<HTMLDivElement | null>(null);
  const [soundSettings, setSoundSettings] = useState<SoundSettings>(() => loadSoundSettings());

  const rankInfo = computeRank(state);
  const wonderChestItems = useMemo(() => getWonderChestArtifacts(state), [state]);
  const unlockedChestCount = wonderChestItems.filter((item) => item.unlocked).length;

  useEffect(() => {
    return subscribeSoundSettings((next) => {
      setSoundSettings(next);
    });
  }, []);

  useEffect(() => {
    if (!activeModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveModal(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeModal]);

  useEffect(() => {
    setConfirmingReset(false);
  }, [activeModal]);

  useEffect(() => {
    if (confirmingReset) {
      resetConfirmRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [confirmingReset]);

  const updateSoundSettings = (patch: Partial<SoundSettings>) => {
    const next: SoundSettings = { ...soundSettings, ...patch };
    setSoundSettings(next);
    saveSoundSettings(next);
    if ('musicEnabled' in patch || 'volume' in patch) {
      syncAmbientMusic(next);
    }
    if (patch.sfxEnabled === true) {
      playSoundEffect('tap', next);
    }
  };

  const renderModalShell = (
    id: Exclude<HeroSubModal, null>,
    title: string,
    headerRight: React.ReactNode,
    body: React.ReactNode
  ) => {
    const modal = (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={`modal-title-${id}`}
        data-testid={`heros-modal-${id}`}
        className="fixed inset-0 z-[85] flex items-center justify-center bg-[#040612]/88 backdrop-blur-sm p-2.5 sm:p-5"
        onClick={() => setActiveModal(null)}
      >
        <div
          className="relative flex flex-col w-full max-w-2xl max-h-[88dvh] rounded-3xl arabesque-panel border-2 border-[#F5C542]/55 overflow-hidden shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="shrink-0 flex items-center justify-between gap-3 border-b border-[#F5C542]/25 bg-[#090D24]/92 px-4 py-3 sm:px-5">
            <h2
              id={`modal-title-${id}`}
              className="font-display text-base sm:text-lg font-normal text-[#FDE68A] truncate"
            >
              {title}
            </h2>
            <div className="flex items-center gap-2 shrink-0">
              {headerRight}
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                aria-label={`Fermer ${title}`}
                className="h-9 w-9 rounded-xl border border-white/15 bg-white/5 text-[#D6CEBA] hover:text-white hover:border-[#F5C542]/50 inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">{body}</div>
        </div>
      </div>
    );

    return typeof document !== 'undefined' ? createPortal(modal, document.body) : modal;
  };

  return (
    <div className="mx-auto max-w-xl space-y-4">
      {/* 1. Petite carte compacte en haut : Portrait + Nom + Rang + Bouton « Changer » */}
      <section
        data-testid="hero-compact-card"
        className="arabesque-panel rounded-3xl p-4 sm:p-5"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <HeroPortrait
              avatarId={state.hero.avatarId}
              className="w-14 h-14 sm:w-16 sm:h-16 border-2 shrink-0"
            />
            <div className="min-w-0 space-y-1">
              <h1 className="font-display text-lg sm:text-xl font-bold text-[#FDE68A] truncate leading-tight">
                {state.hero.name}
              </h1>
              <div className="flex items-center gap-1.5 min-w-0">
                <RankMedallion rank={rankInfo.rank} className="w-5 h-5 shrink-0" />
                <span className="text-xs sm:text-sm font-bold text-[#2DD4BF] truncate">
                  {rankInfo.rank}
                </span>
                <span className="text-xs text-[#D6CEBA] tabular-nums shrink-0">
                  · {rankInfo.currentScore}%
                </span>
              </div>
            </div>
          </div>

          {onUpdateHeroProfile && (
            <button
              type="button"
              data-testid="hero-change-btn"
              onClick={() => setShowAvatarPicker(true)}
              aria-expanded={showAvatarPicker}
              className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#F5C542]/45 bg-[#090D24]/90 text-xs sm:text-sm font-bold text-[#FDE68A] inline-flex items-center gap-1.5 hover:border-[#F5C542] cursor-pointer whitespace-nowrap shrink-0"
            >
              <Users className="w-4 h-4 shrink-0" />
              <span>Changer</span>
            </button>
          )}
        </div>

        {(onOpenCloudSync || cloudUser) && (
          <div className="mt-3 pt-3 border-t border-[#F5C542]/15 space-y-2">
            {cloudUser ? (
              <div
                data-testid="profile-account-card"
                className="rounded-xl border border-[#10B981]/40 bg-[#071F1D]/85 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0F2C3D] border border-[#2DD4BF]/40 text-[#2DD4BF]">
                    <Cloud className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-[#F8F4E8] truncate">
                      {cloudUser.displayName || cloudUser.email || 'Compte Layali'}
                    </p>
                    {cloudUser.email && cloudUser.displayName && (
                      <p className="text-[11px] text-[#99F6E4] truncate">{cloudUser.email}</p>
                    )}
                    <p
                      className={`text-[10px] font-bold mt-0.5 ${
                        cloudSyncStatus === 'synced'
                          ? 'text-[#34D399]'
                          : cloudSyncStatus === 'syncing'
                          ? 'text-[#FDE68A]'
                          : 'text-[#FDBA74]'
                      }`}
                    >
                      {cloudSyncStatus === 'syncing'
                        ? 'Synchronisation en cours…'
                        : cloudSyncStatus === 'error'
                        ? 'Synchronisation en attente'
                        : 'Sauvegardé automatiquement dans le cloud'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {onOpenCloudSync && (
                    <button
                      type="button"
                      data-testid="profile-cloud-sync-btn"
                      onClick={onOpenCloudSync}
                      className="min-h-[36px] px-3 py-1.5 rounded-xl border border-[#2DD4BF]/40 bg-[#0F2C3D]/80 text-[11px] font-bold text-[#CCFBF1] hover:border-[#2DD4BF] cursor-pointer whitespace-nowrap"
                    >
                      Sync
                    </button>
                  )}
                  {onSignOut && (
                    <button
                      type="button"
                      data-testid="profile-signout-btn"
                      onClick={() => void onSignOut()}
                      className="min-h-[36px] px-3 py-1.5 rounded-xl border border-[#FB923C]/45 bg-[#2A1510]/85 text-[11px] font-bold text-[#FFEDD5] hover:border-[#FB923C] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <LogOut className="w-3.5 h-3.5 shrink-0" />
                      <span>Se déconnecter</span>
                    </button>
                  )}
                </div>
              </div>
            ) : (
              onOpenCloudSync && (
                <button
                  type="button"
                  data-testid="profile-cloud-sync-btn"
                  onClick={onOpenCloudSync}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#F5C542]/45 bg-[#12163D]/90 hover:border-[#F5C542] hover:bg-[#1B2050] transition flex items-center justify-between gap-2 text-left cursor-pointer"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <Cloud className="w-4 h-4 text-[#F5C542] shrink-0" />
                    <span className="text-xs font-extrabold text-[#FDE68A] truncate">
                      Se connecter / Créer un compte
                    </span>
                  </span>
                  <span className="text-[11px] font-bold text-[#99F6E4] shrink-0">
                    Google · Email
                  </span>
                </button>
              )
            )}
            <PWAInstallControl variant="card" />
          </div>
        )}
      </section>

      {onUpdateHeroProfile && (
        <AvatarPickerModal
          isOpen={showAvatarPicker}
          initialAvatarId={state.hero.avatarId}
          initialName={state.hero.name}
          requireName
          onConfirm={({ avatarId, name }) => {
            onUpdateHeroProfile({ avatarId, name });
            setShowAvatarPicker(false);
          }}
          onClose={() => setShowAvatarPicker(false)}
        />
      )}

      {/* 2. Les 3 gros boutons clairs qui ouvrent chacun une fenêtre propre */}
      <nav aria-label="Sections du profil du héros" className="space-y-3">
        <button
          type="button"
          data-testid="open-treasure-btn"
          onClick={() => setActiveModal('treasure')}
          className="w-full min-h-[82px] arabesque-panel rounded-3xl p-4 border-2 border-[#F5C542]/35 hover:border-[#F5C542] transition flex items-center justify-between gap-3 text-left cursor-pointer group"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-2xl bg-[#090D24]/85 border border-[#F5C542]/40">
              <GameIcon name="lamp" className="w-9 h-9" />
            </div>
            <div className="min-w-0">
              <span className="font-display text-base sm:text-lg font-bold text-[#FDE68A] block leading-tight">
                Mon Trésor
              </span>
              <span className="text-xs sm:text-sm text-[#D6CEBA] block mt-0.5 truncate">
                Artéfacts obtenus et à débloquer ({unlockedChestCount}/{wonderChestItems.length})
              </span>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-[#F5C542] shrink-0 group-hover:translate-x-0.5 transition-transform" />
        </button>

        <button
          type="button"
          data-testid="open-shop-btn"
          onClick={() => setActiveModal('shop')}
          className="w-full min-h-[82px] arabesque-panel rounded-3xl p-4 border-2 border-[#F5C542]/35 hover:border-[#F5C542] transition flex items-center justify-between gap-3 text-left cursor-pointer group"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-2xl bg-[#090D24]/85 border border-[#F5C542]/40">
              <GameIcon name="coin" className="w-9 h-9" />
            </div>
            <div className="min-w-0">
              <span className="font-display text-base sm:text-lg font-bold text-[#FDE68A] block leading-tight">
                Boutique du Bazar
              </span>
              <span className="text-xs sm:text-sm text-[#2DD4BF] font-bold block mt-0.5 tabular-nums">
                {state.coins} pièces d&apos;or · Objets &amp; tenues
              </span>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-[#F5C542] shrink-0 group-hover:translate-x-0.5 transition-transform" />
        </button>

        <button
          type="button"
          data-testid="open-settings-btn"
          onClick={() => setActiveModal('settings')}
          className="w-full min-h-[82px] arabesque-panel rounded-3xl p-4 border-2 border-[#2DD4BF]/35 hover:border-[#2DD4BF] transition flex items-center justify-between gap-3 text-left cursor-pointer group"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-2xl bg-[#0F2C3D]/85 border border-[#2DD4BF]/45 text-[#2DD4BF]">
              <SlidersHorizontal className="w-6 h-6 sm:w-7 sm:h-7" />
            </div>
            <div className="min-w-0">
              <span className="font-display text-base sm:text-lg font-bold text-[#FDE68A] block leading-tight">
                Réglages &amp; Son
              </span>
              <span className="text-xs sm:text-sm text-[#D6CEBA] block mt-0.5 truncate">
                Musique ({soundSettings.musicEnabled ? 'Activée' : 'Coupée'}) · Effets (
                {soundSettings.sfxEnabled ? 'Activés' : 'Coupés'})
              </span>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-[#2DD4BF] shrink-0 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </nav>

      {/* FENÊTRE 1 : MON TRÉSOR (Artéfacts obtenus et à débloquer + Rangs & Pouvoirs) */}
      {activeModal === 'treasure' &&
        renderModalShell(
          'treasure',
          'Mon Trésor',
          <span className="text-xs font-extrabold text-[#2DD4BF] tabular-nums">
            {unlockedChestCount}/{wonderChestItems.length} obtenus
          </span>,
          <>
            {/* Progression des rangs */}
            <div className="rounded-2xl bg-[#090D24]/85 border border-[#F5C542]/25 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <RankMedallion rank={rankInfo.rank} className="w-8 h-8 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[11px] text-[#B8B2C8]">
                      Rang actuel
                      {rankInfo.nextRank
                        ? ` · Prochain : ${rankInfo.nextRank} (${rankInfo.nextThreshold}%)`
                        : ''}
                    </p>
                    <p className="font-display text-sm font-bold text-[#F5C542] truncate">
                      {rankInfo.rank}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-extrabold text-[#2DD4BF] tabular-nums">
                  {rankInfo.currentScore}%
                </span>
              </div>

              <div
                role="progressbar"
                aria-label="Progression des rangs"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={rankInfo.currentScore}
                className="h-2 w-full rounded-full bg-[#050816] border border-white/10 overflow-hidden"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#2DD4BF] via-[#F5C542] to-[#FB923C]"
                  style={{ width: `${Math.max(4, rankInfo.currentScore)}%` }}
                />
              </div>

              <div className="grid grid-cols-5 gap-1.5">
                {RANK_THRESHOLDS.map((r) => {
                  const isCurrent = r.rank === rankInfo.rank;
                  const isReached = rankInfo.currentScore >= r.minScore;
                  return (
                    <div
                      key={r.rank}
                      className={`flex flex-col items-center rounded-xl px-1 py-1.5 border text-center ${
                        isCurrent
                          ? 'border-[#F5C542] bg-[#F5C542]/15 text-[#FDE68A]'
                          : isReached
                          ? 'border-[#2DD4BF]/40 bg-[#0F2C3D]/55 text-[#99F6E4]'
                          : 'border-white/10 bg-[#070B1E]/70 text-[#8E89A6]'
                      }`}
                    >
                      <RankMedallion
                        rank={r.rank}
                        className={`w-6 h-6 ${!isReached ? 'opacity-50 grayscale' : ''}`}
                      />
                      <span className="mt-1 text-[9.5px] font-bold leading-tight truncate max-w-full">
                        {SHORT_RANK_LABELS[r.rank]}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Pouvoirs magiques */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl border border-[#2DD4BF]/35 bg-[#0A1D2C] p-3 space-y-1">
                <div className="flex items-center justify-between gap-1.5">
                  <GameIcon name="eye" className="w-6 h-6" />
                  <span className="text-[11px] font-extrabold text-[#2DD4BF] tabular-nums">
                    {state.powers.eye.unlocked
                      ? `${state.powers.eye.uses}/${state.powers.eye.maxUses}`
                      : 'Verrouillé'}
                  </span>
                </div>
                <h3 className="text-xs sm:text-sm font-extrabold text-[#CCFBF1]">Œil du lecteur</h3>
                <p className="text-[11px] text-[#B8D8D8] leading-snug">
                  Révèle la lecture en alphabet latin.
                </p>
              </div>

              <div className="rounded-2xl border border-[#F5C542]/35 bg-[#22190B] p-3 space-y-1">
                <div className="flex items-center justify-between gap-1.5">
                  <GameIcon name="tongue" className="w-6 h-6" />
                  <span className="text-[11px] font-extrabold text-[#F5C542] tabular-nums">
                    {state.powers.tongue.unlocked
                      ? `${state.powers.tongue.uses}/${state.powers.tongue.maxUses}`
                      : 'Verrouillé'}
                  </span>
                </div>
                <h3 className="text-xs sm:text-sm font-extrabold text-[#FDE68A]">Langue d&apos;or</h3>
                <p className="text-[11px] text-[#E8D9B5] leading-snug">
                  Traduit une phrase arabe en français.
                </p>
              </div>
            </div>

            {/* Coffre aux Merveilles : Artéfacts obtenus et à débloquer */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#F5C542]" />
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#FDE68A]">
                  Artéfacts obtenus et à débloquer
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {wonderChestItems.map((artifact) => (
                  <article
                    key={artifact.id}
                    data-artifact-id={artifact.id}
                    data-unlocked={artifact.unlocked ? 'true' : 'false'}
                    className={`rounded-2xl p-3 border flex items-start gap-3 ${
                      artifact.unlocked
                        ? 'border-[#F5C542]/50 bg-[#12163D]/90'
                        : 'border-white/10 bg-[#090D24]/75'
                    }`}
                  >
                    <div
                      className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border p-1 ${
                        artifact.unlocked
                          ? 'border-[#F5C542]/45 bg-[#1B133B]'
                          : 'border-white/10 bg-[#070B1E]'
                      }`}
                    >
                      <GameIcon
                        name={artifact.iconName}
                        stripBeige={artifact.iconName === 'carpet'}
                        className={`w-8 h-8 ${artifact.unlocked ? '' : 'grayscale opacity-45'}`}
                      />
                      {!artifact.unlocked && (
                        <span
                          aria-hidden="true"
                          className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#090D24] border border-white/25 text-[#B8B2C8]"
                        >
                          <Lock className="w-2.5 h-2.5" />
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <h4
                          className={`text-xs sm:text-sm font-extrabold truncate ${
                            artifact.unlocked ? 'text-[#FDE68A]' : 'text-[#A8A3BC]'
                          }`}
                        >
                          {artifact.name}
                        </h4>
                        <span
                          className={`text-[10px] font-extrabold shrink-0 ${
                            artifact.unlocked ? 'text-[#34D399]' : 'text-[#94A3B8]'
                          }`}
                        >
                          {artifact.unlocked ? '✓ Obtenu' : 'À débloquer'}
                        </span>
                      </div>
                      <p
                        className={`text-[11px] leading-snug ${
                          artifact.unlocked ? 'text-[#E2D9C5]' : 'text-[#94A3B8]'
                        }`}
                      >
                        {artifact.unlocked ? artifact.description : artifact.unlockHint}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </>
        )}

      {/* FENÊTRE 2 : BOUTIQUE DU BAZAR */}
      {activeModal === 'shop' &&
        renderModalShell(
          'shop',
          'Boutique du Bazar',
          <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-[#F5C542] tabular-nums">
            <GameIcon name="coin" className="w-4 h-4" />
            <span>{state.coins} pièces</span>
          </span>,
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {SHOP_ITEMS.map((item) => {
              const owned = state.ownedShopItems.includes(item.id);
              const equipped = state.equippedShopItems.includes(item.id);
              const canAfford = state.coins >= item.price;
              const missingCoins = Math.max(0, item.price - state.coins);
              const charges = getShopItemCharges(state, item.id);
              const powerMeta = SHOP_ITEM_POWER_LABELS[item.id];
              const needsRecharge = owned && charges < MAX_POWER_USES;

              return (
                <article
                  key={item.id}
                  data-testid={`shop-item-${item.id}`}
                  data-owned={owned ? 'true' : 'false'}
                  className="parchment-card rounded-2xl p-3.5 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#2A190E]/10 border border-[#8C5A14]/30 p-1">
                        <ShopItemIcon
                          itemId={item.id}
                          className={`w-8 h-8 ${owned ? '' : 'grayscale-[40%] opacity-85'}`}
                        />
                        {!owned && (
                          <span
                            aria-hidden="true"
                            className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#2A190E] text-[#FDE68A]"
                          >
                            <Lock className="w-2.5 h-2.5" />
                          </span>
                        )}
                      </div>
                      <span className="font-arabic text-base text-[#8C5A14] leading-none pt-0.5" lang="ar">
                        {item.arabicLabel}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-[#2A190E] leading-tight">
                        {item.name}
                      </h3>
                      <p className="text-xs text-[#4A2E1A] leading-snug mt-0.5">
                        {item.description}
                      </p>
                      {powerMeta && (
                        <p className="text-[11px] font-bold text-[#0F766E] leading-snug mt-1">
                          Pouvoir : {powerMeta.badge} — {powerMeta.effect}
                        </p>
                      )}
                    </div>
                  </div>

                  {owned ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-[11px] font-bold text-[#4A2E1A]">
                        <span>Charges d&apos;aide</span>
                        <span className="tabular-nums text-[#0F766E]">
                          {charges}/{MAX_POWER_USES}
                        </span>
                      </div>
                      {needsRecharge && onRechargeItem && (
                        <button
                          type="button"
                          disabled={state.coins < RECHARGE_POWER_PRICE}
                          onClick={() => {
                            playSoundEffect('reward', soundSettings);
                            onRechargeItem(item.id, RECHARGE_POWER_PRICE);
                          }}
                          className="w-full min-h-[38px] px-3 py-1.5 rounded-xl gold-cta text-[11px] font-extrabold inline-flex items-center justify-center gap-1.5 disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <GameIcon name="coin" className="w-3.5 h-3.5" />
                          <span>Recharger ({MAX_POWER_USES}/{MAX_POWER_USES}) · {RECHARGE_POWER_PRICE} pièces</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          playSoundEffect('equip', soundSettings);
                          onToggleEquip(item.id);
                        }}
                        className={`w-full min-h-[40px] px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                          equipped ? 'bg-[#0F766E] text-white' : 'bg-[#2A190E] text-[#FAF0D7]'
                        }`}
                      >
                        {equipped && <Check className="w-3.5 h-3.5" />}
                        <span>{equipped ? 'Équipé' : 'Équiper'}</span>
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => {
                        playSoundEffect('reward', soundSettings);
                        onPurchaseItem(item.id, item.price);
                      }}
                      className="w-full min-h-[42px] px-3 py-2 rounded-xl gold-cta text-xs font-extrabold inline-flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
                    >
                      {canAfford ? (
                        <GameIcon name="coin" className="w-4 h-4" />
                      ) : (
                        <Lock className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {canAfford
                          ? `Acheter · ${item.price} pièces`
                          : `${item.price} pièces (manque ${missingCoins})`}
                      </span>
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        )}

      {/* FENÊTRE 3 : RÉGLAGES & SON (musique / effets / lecture) */}
      {activeModal === 'settings' &&
        renderModalShell(
          'settings',
          'Réglages & Son',
          <ShoppingBag className="w-4 h-4 text-[#2DD4BF] hidden" aria-hidden="true" />,
          <div className="space-y-3">
            {/* Musique d'ambiance */}
            <div className="rounded-2xl bg-[#090D24]/85 border border-[#F5C542]/25 p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#161C48] border border-[#F5C542]/30 text-[#F5C542]">
                  <Music className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#F8F4E8]">Musique d&apos;ambiance</p>
                  <p className="text-xs text-[#B8B2C8]">
                    Musique orientale douce adaptée à chaque écran
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                data-testid="toggle-music-btn"
                aria-checked={soundSettings.musicEnabled}
                onClick={() => updateSoundSettings({ musicEnabled: !soundSettings.musicEnabled })}
                className={`min-h-[40px] min-w-[78px] px-3 rounded-xl font-bold text-xs transition cursor-pointer shrink-0 ${
                  soundSettings.musicEnabled
                    ? 'bg-[#10B981] text-[#052E16]'
                    : 'bg-[#1A2044] text-[#D6CEBA] border border-white/15'
                }`}
              >
                {soundSettings.musicEnabled ? 'Activée' : 'Coupée'}
              </button>
            </div>

            {/* Effets sonores */}
            <div className="rounded-2xl bg-[#090D24]/85 border border-[#F5C542]/25 p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F2C3D] border border-[#2DD4BF]/35 text-[#2DD4BF]">
                  {soundSettings.sfxEnabled ? (
                    <Volume2 className="w-5 h-5" />
                  ) : (
                    <VolumeX className="w-5 h-5" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#F8F4E8]">Effets sonores</p>
                  <p className="text-xs text-[#B8B2C8]">
                    Tintent lors des réussites et achats du bazar
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                data-testid="toggle-sfx-btn"
                aria-checked={soundSettings.sfxEnabled}
                onClick={() => updateSoundSettings({ sfxEnabled: !soundSettings.sfxEnabled })}
                className={`min-h-[40px] min-w-[78px] px-3 rounded-xl font-bold text-xs transition cursor-pointer shrink-0 ${
                  soundSettings.sfxEnabled
                    ? 'bg-[#10B981] text-[#052E16]'
                    : 'bg-[#1A2044] text-[#D6CEBA] border border-white/15'
                }`}
              >
                {soundSettings.sfxEnabled ? 'Activés' : 'Coupés'}
              </button>
            </div>

            {/* Volume général */}
            <div className="rounded-2xl bg-[#090D24]/85 border border-[#F5C542]/25 p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="hero-volume-slider" className="text-sm font-bold text-[#F8F4E8]">
                  Volume des sons &amp; musique
                </label>
                <span className="text-xs font-extrabold text-[#2DD4BF] tabular-nums">
                  {soundSettings.volume}%
                </span>
              </div>
              <input
                id="hero-volume-slider"
                type="range"
                min={0}
                max={100}
                step={5}
                value={soundSettings.volume}
                onChange={(e) => updateSoundSettings({ volume: Number(e.target.value) })}
                className="w-full accent-[#F5C542] cursor-pointer"
              />
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => playSoundEffect('reward', soundSettings)}
                  className="min-h-[40px] px-3.5 py-1.5 rounded-xl border border-[#F5C542]/40 bg-[#12163D] text-xs font-bold text-[#FDE68A] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Tester les effets</span>
                </button>
                <button
                  type="button"
                  onClick={() => speakArabic('مَرْحَبًا', { slow: false })}
                  className="min-h-[40px] px-3.5 py-1.5 rounded-xl border border-[#2DD4BF]/40 bg-[#0F2C3D] text-xs font-bold text-[#CCFBF1] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <SpeakerIcon speechText="مَرْحَبًا" className="w-3.5 h-3.5 shrink-0" />
                  <span>Tester la voix arabe</span>
                </button>
              </div>
            </div>

            {/* Transcription latine */}
            {onToggleReadingHints && (
              <div className="rounded-2xl bg-[#090D24]/85 border border-[#F5C542]/25 p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#161C48] border border-[#F5C542]/30 text-[#FDE68A]">
                    <Eye className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#F8F4E8]">Lecture latine</p>
                    <p className="text-xs text-[#B8B2C8]">
                      Affiche la prononciation sous l&apos;écriture arabe
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={state.showReadingHints}
                  onClick={onToggleReadingHints}
                  className={`min-h-[40px] min-w-[78px] px-3 rounded-xl font-bold text-xs transition cursor-pointer shrink-0 ${
                    state.showReadingHints
                      ? 'bg-[#F5C542] text-[#1F1206]'
                      : 'bg-[#1A2044] text-[#D6CEBA] border border-white/15'
                  }`}
                >
                  {state.showReadingHints ? 'Affichée' : 'Masquée'}
                </button>
              </div>
            )}

            {/* Installer l'application (PWA) */}
            <PWAInstallControl variant="settings" />

            {/* Réinitialiser la partie (discret, confirmation en 2 étapes) */}
            {onResetProgress && (
              <div className="pt-2 border-t border-white/10">
                {!confirmingReset ? (
                  <button
                    type="button"
                    data-testid="reset-progress-btn"
                    onClick={() => setConfirmingReset(true)}
                    className="w-full min-h-[38px] px-3 py-2 rounded-xl text-xs font-semibold text-[#94A3B8] hover:text-[#FCA5A5] hover:bg-[#45141B]/40 transition cursor-pointer"
                  >
                    Réinitialiser ma partie
                  </button>
                ) : (
                  <div
                    ref={resetConfirmRef}
                    role="alertdialog"
                    aria-label="Confirmer la réinitialisation de la partie"
                    className="rounded-2xl border border-[#F87171]/45 bg-[#361119]/85 p-3.5 space-y-2.5 text-center"
                  >
                    <p className="text-xs font-semibold text-[#FECACA]">
                      Tout remettre à zéro (0 %, 0 pièce, 0/11 artefact) ?
                    </p>
                    <div className="flex items-center justify-center gap-2">
                      <button
                        type="button"
                        data-testid="confirm-reset-progress-btn"
                        onClick={() => {
                          onResetProgress();
                          setConfirmingReset(false);
                          setActiveModal(null);
                        }}
                        className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold cursor-pointer"
                      >
                        Confirmer
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmingReset(false)}
                        className="min-h-[38px] px-4 py-1.5 rounded-xl border border-white/20 bg-[#090D24] text-[#E2D9C5] text-xs font-bold cursor-pointer"
                      >
                        Annuler
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
    </div>
  );
};
