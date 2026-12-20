import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertCircle,
  CheckCircle2,
  Cloud,
  CloudOff,
  Loader2,
  LogOut,
  Mail,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { getProgressSummaryCounts } from '../../game/cloudSyncLogic';
import type { PlayerState } from '../../game/engine';
import {
  CloudAuthUser,
  CloudSyncStatus,
  formatFirebaseError,
  isCloudSyncConfigured,
  sendPasswordResetCloud,
  signInWithEmailCloud,
  signInWithGoogleCloud,
  signOutCloud,
  signUpWithEmailCloud,
} from '../../services/firebaseSync';

interface CloudSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  state: PlayerState;
  user: CloudAuthUser | null;
  syncStatus: CloudSyncStatus;
  lastSyncedAt: number | null;
  syncError: string | null;
  onManualSync: () => Promise<void>;
  isLaunchPrompt?: boolean;
}

type AuthMode = 'login' | 'signup';

function formatSyncTime(timestamp: number | null): string {
  if (!timestamp) return 'Pas encore synchronisé';
  try {
    return new Intl.DateTimeFormat('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: 'short',
    }).format(new Date(timestamp));
  } catch {
    return 'Synchronisé récemment';
  }
}

export const CloudSyncModal: React.FC<CloudSyncModalProps> = ({
  isOpen,
  onClose,
  state,
  user,
  syncStatus,
  lastSyncedAt,
  syncError,
  onManualSync,
  isLaunchPrompt = false,
}) => {
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const configured = isCloudSyncConfigured();
  const summary = getProgressSummaryCounts(state);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setFormError(null);
    setInfoMessage(null);
    setSubmitting(true);
    try {
      await signInWithGoogleCloud();
      setInfoMessage('Connexion réussie ! Fusion de ta progression en cours…');
    } catch (err) {
      setFormError(formatFirebaseError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setInfoMessage(null);

    if (!email.trim() || !password) {
      setFormError('Renseigne ton adresse email et ton mot de passe.');
      return;
    }
    if (authMode === 'signup' && password.length < 6) {
      setFormError('Le mot de passe doit contenir au moins 6 caractères.');
      return;
    }

    setSubmitting(true);
    try {
      if (authMode === 'login') {
        await signInWithEmailCloud(email, password);
        setInfoMessage('Connexion réussie ! Synchronisation en cours…');
      } else {
        await signUpWithEmailCloud(email, password);
        setInfoMessage('Compte créé ! Sauvegarde de ta progression en cours…');
      }
      setPassword('');
    } catch (err) {
      setFormError(formatFirebaseError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async () => {
    setFormError(null);
    setInfoMessage(null);
    if (!email.trim()) {
      setFormError('Saisis ton adresse email ci-dessus pour recevoir le lien de réinitialisation.');
      return;
    }
    setSubmitting(true);
    try {
      await sendPasswordResetCloud(email);
      setInfoMessage('Email de réinitialisation envoyé ! Vérifie ta boîte de réception.');
    } catch (err) {
      setFormError(formatFirebaseError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    setFormError(null);
    setInfoMessage(null);
    setSubmitting(true);
    try {
      await signOutCloud();
      setInfoMessage('Déconnecté. Ta progression reste sauvegardée sur cet appareil.');
    } catch (err) {
      setFormError(formatFirebaseError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const modal = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cloud-sync-modal-title"
      data-testid="cloud-sync-modal"
      className="fixed inset-0 z-[90] flex items-center justify-center bg-[#040612]/88 backdrop-blur-sm p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="relative flex flex-col w-full max-w-lg max-h-[90dvh] rounded-3xl arabesque-panel border-2 border-[#2DD4BF]/50 overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between gap-3 border-b border-[#F5C542]/25 bg-[#090D24]/95 px-4 py-3.5 sm:px-5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0F2C3D] border border-[#2DD4BF]/45 text-[#2DD4BF]">
              <Cloud className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="cloud-sync-modal-title"
                className="font-display text-sm sm:text-base font-bold text-[#FDE68A] leading-tight"
              >
                {isLaunchPrompt && !user ? (
                  <span>Bienvenue sur Layali</span>
                ) : (
                  <>
                    <span className="sm:hidden">Sauvegarde Cloud</span>
                    <span className="hidden sm:inline">Sauvegarde &amp; Synchronisation</span>
                  </>
                )}
              </h2>
              <p className="text-[11px] text-[#B8B2C8] truncate">
                {user
                  ? 'Synchronisation cloud active'
                  : isLaunchPrompt
                  ? 'Ta progression sur tous tes appareils'
                  : 'Sauvegarde locale immédiate active'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la fenêtre de connexion"
            className="h-9 w-9 rounded-xl border border-white/15 bg-white/5 text-[#D6CEBA] hover:text-white hover:border-[#F5C542]/50 inline-flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5">
          {/* Progress Snapshot (compact during launch when signed out) */}
          {(!isLaunchPrompt || user || summary.stars > 0) && (
            <div className="rounded-2xl bg-[#090D24]/85 border border-[#F5C542]/25 p-3 space-y-2">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#FDE68A] flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#2DD4BF]" />
                <span>Progression sauvegardée automatiquement</span>
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                <div className="rounded-xl bg-[#12163D]/90 border border-white/10 px-2 py-1.5">
                  <p className="text-sm font-extrabold text-[#FDE68A] tabular-nums">
                    {summary.alphabetStagesDone}/25
                  </p>
                  <p className="text-[10px] text-[#B8B2C8] leading-tight">Étapes alphabet</p>
                </div>
                <div className="rounded-xl bg-[#12163D]/90 border border-white/10 px-2 py-1.5">
                  <p className="text-sm font-extrabold text-[#2DD4BF] tabular-nums">
                    {summary.chaptersDone}/7
                  </p>
                  <p className="text-[10px] text-[#B8B2C8] leading-tight">Chapitres</p>
                </div>
                <div className="rounded-xl bg-[#12163D]/90 border border-white/10 px-2 py-1.5">
                  <p className="text-sm font-extrabold text-[#FDE68A] tabular-nums">
                    {summary.artifactsCollected}
                  </p>
                  <p className="text-[10px] text-[#B8B2C8] leading-tight">Artefacts</p>
                </div>
                <div className="rounded-xl bg-[#12163D]/90 border border-white/10 px-2 py-1.5">
                  <p className="text-sm font-extrabold text-[#FBBF24] tabular-nums inline-flex items-center justify-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    {summary.stars}
                  </p>
                  <p className="text-[10px] text-[#B8B2C8] leading-tight">Étoiles</p>
                </div>
              </div>
            </div>
          )}

          {/* Alerts */}
          {(formError || syncError) && (
            <div
              role="alert"
              className="rounded-2xl border border-[#FB923C]/50 bg-[#3B1D14]/90 px-3.5 py-2.5 text-xs font-semibold text-[#FFEDD5] flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 text-[#FB923C] shrink-0 mt-0.5" />
              <span>{formError || syncError}</span>
            </div>
          )}

          {infoMessage && (
            <div
              role="status"
              className="rounded-2xl border border-[#10B981]/50 bg-[#064E3B]/85 px-3.5 py-2.5 text-xs font-semibold text-[#D1FAE5] flex items-start gap-2"
            >
              <CheckCircle2 className="w-4 h-4 text-[#34D399] shrink-0 mt-0.5" />
              <span>{infoMessage}</span>
            </div>
          )}

          {/* Case 1: Firebase not yet configured */}
          {!configured && (
            <div
              data-testid="cloud-unconfigured-notice"
              className="rounded-2xl border border-[#2DD4BF]/40 bg-[#0C2131]/90 p-4 space-y-2.5"
            >
              <div className="flex items-center gap-2 text-sm font-bold text-[#99F6E4]">
                <CloudOff className="w-4 h-4 shrink-0" />
                <span>Mode local actif (clé Firebase à renseigner)</span>
              </div>
              <p className="text-xs text-[#E2E8F0] leading-relaxed">
                Tu peux jouer librement dès maintenant : toutes tes lettres, harakat, chapitres du
                conte, artefacts et étoiles sont sauvegardés immédiatement sur cet appareil (
                <code className="text-[#FDE68A]">localStorage</code>).
              </p>
              <p className="text-xs text-[#B8B2C8] leading-relaxed">
                Pour activer la connexion Google / Email et la synchronisation multi-appareils,
                colle tes clés de projet dans{' '}
                <code className="text-[#99F6E4]">src/firebaseConfig.js</code> puis publie{' '}
                <code className="text-[#99F6E4]">firestore.rules</code> dans la console Firebase.
              </p>
            </div>
          )}

          {/* Case 2: Signed In */}
          {configured && user && (
            <div className="space-y-3" data-testid="cloud-signed-in-panel">
              <div className="rounded-2xl bg-[#090D24]/90 border border-[#10B981]/40 p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#34D399]">
                    Compte connecté
                  </p>
                  <p className="text-sm font-bold text-[#F8F4E8] truncate mt-0.5">
                    {user.displayName || user.email || 'Joueur Layali'}
                  </p>
                  {user.email && user.displayName && (
                    <p className="text-xs text-[#B8B2C8] truncate">{user.email}</p>
                  )}
                  <p className="text-[11px] text-[#99F6E4] mt-1.5 flex items-center gap-1.5">
                    {syncStatus === 'syncing' ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Synchronisation avec Firestore…</span>
                      </>
                    ) : syncStatus === 'error' ? (
                      <>
                        <AlertCircle className="w-3.5 h-3.5 text-[#FB923C]" />
                        <span className="text-[#FDBA74]">Synchronisation en attente</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#34D399]" />
                        <span>Dernière sauvegarde : {formatSyncTime(lastSyncedAt)}</span>
                      </>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() => void onManualSync()}
                  disabled={syncStatus === 'syncing' || submitting}
                  className="flex-1 min-h-[46px] px-4 py-2.5 rounded-2xl gold-cta font-display font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw
                    className={`w-4 h-4 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`}
                  />
                  <span>Synchroniser maintenant</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleSignOut()}
                  disabled={submitting}
                  className="min-h-[46px] px-4 py-2.5 rounded-2xl border border-white/20 bg-[#141A3B] text-xs sm:text-sm font-bold text-[#E2D9C5] hover:border-[#FB923C]/60 hover:text-white inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Déconnexion</span>
                </button>
              </div>
            </div>
          )}

          {/* Case 3: Configured & Signed Out */}
          {configured && !user && (
            <div className="space-y-4" data-testid="cloud-auth-panel">
              <p className="text-xs text-[#D6CEBA] leading-relaxed text-center">
                Connecte ton compte pour fusionner automatiquement ta progression locale avec le
                cloud et la retrouver sur tous tes appareils.
              </p>

              <button
                type="button"
                data-testid="cloud-google-signin-btn"
                onClick={() => void handleGoogleSignIn()}
                disabled={submitting}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-2xl bg-[#FFFDF7] border-2 border-[#F5C542]/75 text-[#190D14] font-extrabold text-sm hover:bg-[#FEF3C7] transition inline-flex items-center justify-center gap-2.5 shadow cursor-pointer disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4 text-[#D97706]" />
                )}
                <span>Continuer avec Google</span>
              </button>

              <div className="flex items-center gap-3 text-[11px] text-[#9CA3AF]">
                <span className="h-px flex-1 bg-white/15" />
                <span>ou par email</span>
                <span className="h-px flex-1 bg-white/15" />
              </div>

              <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-[#090D24] p-1 border border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setFormError(null);
                  }}
                  className={`min-h-[38px] rounded-xl text-xs font-bold transition cursor-pointer ${
                    authMode === 'login'
                      ? 'bg-[#F5C542] text-[#1F1206]'
                      : 'text-[#D6CEBA] hover:text-white'
                  }`}
                >
                  Se connecter
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('signup');
                    setFormError(null);
                  }}
                  className={`min-h-[38px] rounded-xl text-xs font-bold transition cursor-pointer ${
                    authMode === 'signup'
                      ? 'bg-[#F5C542] text-[#1F1206]'
                      : 'text-[#D6CEBA] hover:text-white'
                  }`}
                >
                  Créer un compte
                </button>
              </div>

              <form onSubmit={(e) => void handleEmailSubmit(e)} className="space-y-3">
                <div className="space-y-1">
                  <label htmlFor="cloud-email-input" className="text-xs font-bold text-[#E2D9C5]">
                    Adresse email
                  </label>
                  <input
                    id="cloud-email-input"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="toi@exemple.com"
                    className="w-full min-h-[44px] rounded-xl border border-[#F5C542]/30 bg-[#090D24] px-3.5 text-sm text-[#F8F4E8] placeholder:text-[#6B7280] focus:outline-none focus:border-[#2DD4BF]"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="cloud-password-input" className="text-xs font-bold text-[#E2D9C5]">
                    Mot de passe
                  </label>
                  <input
                    id="cloud-password-input"
                    type="password"
                    autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 caractères"
                    className="w-full min-h-[44px] rounded-xl border border-[#F5C542]/30 bg-[#090D24] px-3.5 text-sm text-[#F8F4E8] placeholder:text-[#6B7280] focus:outline-none focus:border-[#2DD4BF]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl gold-cta font-display font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Mail className="w-4 h-4" />
                  )}
                  <span className="whitespace-nowrap">
                    {authMode === 'login' ? 'Se connecter' : 'Créer mon compte'}
                  </span>
                </button>
              </form>

              {authMode === 'login' && (
                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => void handleResetPassword()}
                    disabled={submitting}
                    className="text-xs font-semibold text-[#99F6E4] hover:underline cursor-pointer"
                  >
                    Mot de passe oublié ?
                  </button>
                </div>
              )}

              {isLaunchPrompt && (
                <div className="pt-1 border-t border-white/10 text-center">
                  <button
                    type="button"
                    data-testid="cloud-skip-launch-btn"
                    onClick={onClose}
                    className="min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-semibold text-[#B8B2C8] hover:text-[#FDE68A] transition cursor-pointer"
                  >
                    Continuer plus tard en mode local
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modal, document.body) : modal;
};
