import { useCallback, useEffect, useRef, useState } from 'react';
import {
  applyQuizCompletion,
  awardDailyReviewCoins,
  clearFailedReviewWord,
  completePathStage,
  createInitialPlayerState,
  HeroProfile,
  JokerPowerId,
  loadPlayerState,
  PlayerState,
  PowerId,
  purchaseShopItem,
  rechargeShopItem,
  recordCorrectItemAnswers,
  recordFailedReviewWord,
  recordInsufficientHeartsStage,
  recordWritingLetterError,
  resetPlayerProgress,
  savePlayerState,
  setWritingReviewRound,
  spendEnergy,
  toggleEquipShopItem,
  updateHeroProfile,
  usePower,
} from './game/engine';
import { consumeJoker } from './game/jokers';
import { TopHudBar } from './components/layout/TopHudBar';
import { AppTab, BottomTabBar } from './components/layout/BottomTabBar';
import { CaveWelcomeScreen } from './components/screens/CaveWelcomeScreen';
import { OnboardingScreen } from './components/screens/OnboardingScreen';
import { AccueilScreen } from './components/screens/AccueilScreen';
import { ApprendreScreen, LearnSubTab } from './components/screens/ApprendreScreen';
import { AventureScreen } from './components/screens/AventureScreen';
import { MonHerosScreen } from './components/screens/MonHerosScreen';
import { CelebrationOverlay, CelebrationState } from './components/ui/CelebrationToast';
import { DesertAmbientBg } from './components/art/DesertAmbientBg';
import { CloudSyncModal } from './components/ui/CloudSyncModal';
import { getAppBodyState, shouldShowCaveEntranceOnBoot } from './game/caveGate';
import { getProgressSyncFingerprint } from './game/cloudSyncLogic';
import { resolveMusicTrack } from './utils/musicLogic';
import { musicManager } from './utils/musicManager';
import {
  CloudAuthUser,
  CloudSyncStatus,
  formatFirebaseError,
  isCloudSyncConfigured,
  saveRemoteProgress,
  signOutCloud,
  subscribeCloudAuth,
  syncLocalWithCloudOnSignIn,
} from './services/firebaseSync';

export default function App() {
  const [state, setState] = useState<PlayerState>(() => {
    const loaded = loadPlayerState();
    if (
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('autostart') === '1' &&
      !loaded.hasOnboarded
    ) {
      return createInitialPlayerState({
        hasOnboarded: true,
        hero: { name: 'Yasmine', avatarId: 'layla', robeColorId: 'indigo' },
      });
    }
    return loaded;
  });

  const [showCaveEntrance, setShowCaveEntrance] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return shouldShowCaveEntranceOnBoot(window.location.search);
  });
  const [caveOpening, setCaveOpening] = useState(false);

  const [activeTab, setActiveTab] = useState<AppTab>('accueil');
  const [learnInitialSubTab, setLearnInitialSubTab] = useState<LearnSubTab>('lecons');
  const [learnInitialChapter, setLearnInitialChapter] = useState<'prologue' | 'aladin_1'>(
    'prologue'
  );
  const [celebration, setCelebration] = useState<CelebrationState | null>(null);
  const [cloudUser, setCloudUser] = useState<CloudAuthUser | null>(null);
  const [cloudSyncStatus, setCloudSyncStatus] = useState<CloudSyncStatus>(() =>
    isCloudSyncConfigured() ? 'signed_out' : 'unconfigured'
  );
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);
  const [cloudSyncError, setCloudSyncError] = useState<string | null>(null);
  const [showCloudModal, setShowCloudModal] = useState(false);
  const [isLaunchAuthPrompt, setIsLaunchAuthPrompt] = useState(false);
  const [authReady, setAuthReady] = useState(() => !isCloudSyncConfigured());
  const [authPromptDismissed, setAuthPromptDismissed] = useState(false);

  const stateRef = useRef<PlayerState>(state);
  const lastSyncedFingerprintRef = useRef<string | null>(null);
  const cloudReadyForAutoSaveRef = useRef<boolean>(false);

  useEffect(() => {
    stateRef.current = state;
    savePlayerState(state);
  }, [state]);

  useEffect(() => {
    document.body.dataset.state = getAppBodyState({
      showCaveEntrance,
      hasOnboarded: state.hasOnboarded,
    });
  }, [showCaveEntrance, state.hasOnboarded]);

  useEffect(() => {
    const track = resolveMusicTrack({
      showCaveEntrance,
      hasOnboarded: state.hasOnboarded,
      activeTab,
    });
    musicManager.setTrack(track);
  }, [showCaveEntrance, state.hasOnboarded, activeTab]);

  const triggerCelebration = (
    kind: CelebrationState['kind'],
    title: string,
    subtitle?: string
  ) => {
    const id = Date.now();
    setCelebration({ id, kind, title, subtitle });
    window.setTimeout(() => {
      setCelebration((curr) => (curr?.id === id ? null : curr));
    }, 3200);
  };

  // Subscribe to Firebase Auth and merge local + Firestore state immediately on sign-in.
  useEffect(() => {
    if (!isCloudSyncConfigured()) {
      setCloudSyncStatus('unconfigured');
      return;
    }

    let cancelled = false;
    const unsubscribe = subscribeCloudAuth((user) => {
      if (cancelled) return;
      setAuthReady(true);
      setCloudUser(user);
      setCloudSyncError(null);

      if (!user) {
        cloudReadyForAutoSaveRef.current = false;
        lastSyncedFingerprintRef.current = null;
        setLastSyncedAt(null);
        setCloudSyncStatus('signed_out');
        return;
      }

      setIsLaunchAuthPrompt(false);
      setShowCloudModal(false);
      setCloudSyncStatus('syncing');
      cloudReadyForAutoSaveRef.current = false;
      void syncLocalWithCloudOnSignIn(user.uid, stateRef.current)
        .then(({ mergedState, hadRemote, syncedAt }) => {
          if (cancelled) return;
          lastSyncedFingerprintRef.current = getProgressSyncFingerprint(mergedState);
          cloudReadyForAutoSaveRef.current = true;
          setState(mergedState);
          savePlayerState(mergedState);
          setLastSyncedAt(syncedAt);
          setCloudSyncStatus('synced');
          triggerCelebration(
            'both',
            'Progression synchronisée !',
            hadRemote
              ? 'Ta sauvegarde locale et celle du cloud ont été fusionnées.'
              : 'Ta progression est maintenant sauvegardée dans le cloud.'
          );
        })
        .catch((err) => {
          if (cancelled) return;
          cloudReadyForAutoSaveRef.current = false;
          setCloudSyncStatus('error');
          setCloudSyncError(formatFirebaseError(err));
        });
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  // Present a welcoming Firebase Auth modal once on launch when signed out.
  useEffect(() => {
    if (
      authReady &&
      !cloudUser &&
      isCloudSyncConfigured() &&
      !showCaveEntrance &&
      !authPromptDismissed
    ) {
      setIsLaunchAuthPrompt(true);
      setShowCloudModal(true);
    }
  }, [authReady, cloudUser, showCaveEntrance, authPromptDismissed]);

  // Auto-save important progression changes to Firestore (debounced, skipping no-op writes).
  useEffect(() => {
    if (!cloudUser || !cloudReadyForAutoSaveRef.current || !isCloudSyncConfigured()) return;
    const fingerprint = getProgressSyncFingerprint(state);
    if (fingerprint === lastSyncedFingerprintRef.current) return;

    const timer = window.setTimeout(() => {
      setCloudSyncStatus('syncing');
      setCloudSyncError(null);
      void saveRemoteProgress(cloudUser.uid, stateRef.current)
        .then((syncedAt) => {
          lastSyncedFingerprintRef.current = getProgressSyncFingerprint(stateRef.current);
          setLastSyncedAt(syncedAt);
          setCloudSyncStatus('synced');
        })
        .catch((err) => {
          setCloudSyncStatus('error');
          setCloudSyncError(formatFirebaseError(err));
        });
    }, 1200);

    return () => window.clearTimeout(timer);
  }, [state, cloudUser]);

  const handleManualCloudSync = useCallback(async () => {
    if (!cloudUser || !isCloudSyncConfigured()) return;
    setCloudSyncStatus('syncing');
    setCloudSyncError(null);
    try {
      const { mergedState, syncedAt } = await syncLocalWithCloudOnSignIn(
        cloudUser.uid,
        stateRef.current
      );
      lastSyncedFingerprintRef.current = getProgressSyncFingerprint(mergedState);
      cloudReadyForAutoSaveRef.current = true;
      setState(mergedState);
      savePlayerState(mergedState);
      setLastSyncedAt(syncedAt);
      setCloudSyncStatus('synced');
    } catch (err) {
      setCloudSyncStatus('error');
      setCloudSyncError(formatFirebaseError(err));
    }
  }, [cloudUser]);

  const handleSignOutCloud = useCallback(async () => {
    try {
      await signOutCloud();
      setCloudSyncStatus('signed_out');
      setLastSyncedAt(null);
      triggerCelebration('coins', 'Déconnecté', 'Ta partie reste enregistrée sur cet appareil.');
    } catch (err) {
      setCloudSyncError(formatFirebaseError(err));
    }
  }, []);

  const handleCloseCloudModal = useCallback(() => {
    setShowCloudModal(false);
    if (isLaunchAuthPrompt) {
      setAuthPromptDismissed(true);
      setIsLaunchAuthPrompt(false);
    }
  }, [isLaunchAuthPrompt]);

  const handleOpenCloudSync = useCallback(() => {
    setIsLaunchAuthPrompt(false);
    setShowCloudModal(true);
  }, []);

  const handleOnboardingComplete = (hero: HeroProfile) => {
    setState((prev) => ({
      ...prev,
      hasOnboarded: true,
      hero,
    }));
    setActiveTab('accueil');
    triggerCelebration('both', `Bienvenue, ${hero.name} !`, 'Les Mille et une nuits s’ouvrent à toi.');
  };

  const handleContinueStory = () => {
    const prologueDone = state.completedQuizzes.includes('prologue_quiz');
    const aladinStoryDone = state.completedChapters.includes('aladin_1');
    const aladinQuizDone = state.completedQuizzes.includes('aladin_1_quiz');
    if (!prologueDone) {
      setLearnInitialSubTab('lecons');
      setLearnInitialChapter('prologue');
      setActiveTab('apprendre');
      return;
    }
    if (aladinStoryDone && !aladinQuizDone) {
      setLearnInitialSubTab('lecons');
      setLearnInitialChapter('aladin_1');
      setActiveTab('apprendre');
      return;
    }
    setActiveTab('aventure');
  };

  const handleGoToLearn = (chapter: 'prologue' | 'aladin_1' = 'prologue') => {
    setLearnInitialSubTab('lecons');
    setLearnInitialChapter(chapter);
    setActiveTab('apprendre');
  };

  const handleToggleReadingHints = () => {
    setState((prev) => ({
      ...prev,
      showReadingHints: !prev.showReadingHints,
    }));
  };

  const handleMarkTraced = (letterId: string) => {
    setState((prev) => {
      if (prev.tracedLetters.includes(letterId)) return prev;
      return {
        ...prev,
        tracedLetters: [...prev.tracedLetters, letterId],
      };
    });
  };

  const handleCreditMastery = (itemIds: string[]) => {
    setState((prev) => recordCorrectItemAnswers(prev, itemIds));
  };

  const handleCompletePathStage = (stageId: string, itemIds: string[]) => {
    setState((prev) => completePathStage(prev, stageId, itemIds));
  };

  const handleFailPathStage = (stageId: string) => {
    setState((prev) => recordInsufficientHeartsStage(prev, stageId));
  };

  const handleUsePower = (powerId: PowerId): boolean => {
    const res = usePower(state, powerId);
    if (!res.ok) return false;
    setState((prev) => usePower(prev, powerId).nextState);
    return true;
  };

  const handleCompleteQuiz = (quizId: 'prologue_quiz' | 'aladin_1_quiz') => {
    setState((prev) => {
      const res = applyQuizCompletion(prev, quizId);
      const powerLabel =
        res.unlockedPower === 'eye'
          ? 'Pouvoir débloqué : Œil du lecteur !'
          : res.unlockedPower === 'tongue'
          ? "Pouvoir débloqué : Langue d'or !"
          : 'Pouvoirs rechargés à 3/3 !';
      triggerCelebration(
        'both',
        `+${res.coinsAwarded} pièces d'or & +3 énergie`,
        powerLabel
      );
      return res.nextState;
    });
  };

  const handleSpendEnergy = (amount = 1): boolean => {
    const res = spendEnergy(state, amount);
    if (!res.ok) return false;
    setState((prev) => spendEnergy(prev, amount).nextState);
    return true;
  };

  const handleConsumeJoker = (jokerId: JokerPowerId): boolean => {
    const res = consumeJoker(stateRef.current, jokerId);
    if (!res.ok) return false;
    setState((prev) => consumeJoker(prev, jokerId).nextState);
    return true;
  };

  const handleRechargeShopItem = (itemId: string, price?: number) => {
    setState((prev) => {
      const res = rechargeShopItem(prev, itemId, price);
      if (res.ok) {
        triggerCelebration('coins', 'Aide rechargée !', 'Charges remises à 3/3.');
      }
      return res.nextState;
    });
  };

  const handleResetProgress = () => {
    const fresh = resetPlayerProgress();
    cloudReadyForAutoSaveRef.current = false;
    setState(fresh);
    savePlayerState(fresh);
    triggerCelebration('coins', 'Partie réinitialisée', 'Bon voyage depuis 0 % !');
  };

  const handleRewardCoins = (amount: number, reason: string) => {
    setState((prev) => ({
      ...prev,
      coins: prev.coins + amount,
    }));
    triggerCelebration('coins', `+${amount} pièces d'or`, reason);
  };

  const handleRewardReviewCoin = (amount: number, reason: string) => {
    const res = awardDailyReviewCoins(state, amount);
    setState((prev) => awardDailyReviewCoins(prev, amount).nextState);
    if (res.awarded > 0) {
      triggerCelebration('coins', `+${res.awarded} pièce d'or`, reason);
    }
    return { awarded: res.awarded, dailyEarned: res.dailyEarned };
  };

  const handleRecordWritingLetterError = (letterId: string) => {
    setState((prev) => recordWritingLetterError(prev, letterId));
  };

  const handleSetWritingReviewRound = (round: number) => {
    setState((prev) => setWritingReviewRound(prev, round));
  };

  const handleRecordFailedReviewWord = (wordId: string) => {
    setState((prev) => recordFailedReviewWord(prev, wordId));
  };

  const handleClearFailedReviewWord = (wordId: string) => {
    setState((prev) => clearFailedReviewWord(prev, wordId));
  };

  const handleCompleteChapter = (chapterId: string) => {
    setState((prev) => {
      if (prev.completedChapters.includes(chapterId)) return prev;
      return {
        ...prev,
        completedChapters: [...prev.completedChapters, chapterId],
      };
    });
  };

  const handlePurchaseShopItem = (itemId: string, price: number) => {
    setState((prev) => {
      const res = purchaseShopItem(prev, itemId, price);
      if (res.ok) {
        triggerCelebration('coins', 'Objet acquis et équipé !', 'Regarde ton nouveau portrait.');
      }
      return res.nextState;
    });
  };

  const handleToggleEquip = (itemId: string) => {
    setState((prev) => toggleEquipShopItem(prev, itemId));
  };

  const handleUpdateHeroProfile = (updates: { avatarId?: string; name?: string }) => {
    setState((prev) => updateHeroProfile(prev, updates));
  };

  const caveGateOverlay = showCaveEntrance ? (
    <CaveWelcomeScreen
      onOpeningStart={() => setCaveOpening(true)}
      onEntered={() => {
        setShowCaveEntrance(false);
        setCaveOpening(false);
      }}
    />
  ) : null;

  const shouldRenderAppContent = !showCaveEntrance || caveOpening;

  return (
    <div className="relative min-h-screen bg-[#060919] text-[#F8F4E8]">
      {shouldRenderAppContent &&
        (!state.hasOnboarded ? (
          <>
            <CelebrationOverlay celebration={celebration} />
            <OnboardingScreen onComplete={handleOnboardingComplete} />
          </>
        ) : (
          <div className="pb-24">
            <DesertAmbientBg variant={activeTab === 'accueil' ? 'home' : 'subtle'} />
            <TopHudBar
              state={state}
              onOpenCloudSync={handleOpenCloudSync}
              cloudSyncStatus={cloudSyncStatus}
              cloudUserEmail={cloudUser?.email ?? null}
            />
            <CelebrationOverlay celebration={celebration} />

            <main className="relative z-10 mx-auto w-full max-w-4xl px-3.5 sm:px-6 pt-4 sm:pt-6">
              {activeTab === 'accueil' && (
                <AccueilScreen
                  state={state}
                  onContinueStory={handleContinueStory}
                  onGoLearn={() => handleGoToLearn('prologue')}
                  onGoAdventure={() => setActiveTab('aventure')}
                />
              )}

              {activeTab === 'apprendre' && (
                <ApprendreScreen
                  key={`${learnInitialSubTab}-${learnInitialChapter}`}
                  state={state}
                  initialSubTab={learnInitialSubTab}
                  onToggleReadingHints={handleToggleReadingHints}
                  onMarkTraced={handleMarkTraced}
                  onCreditMastery={handleCreditMastery}
                  onCompletePathStage={handleCompletePathStage}
                  onFailPathStage={handleFailPathStage}
                  onRewardCoins={handleRewardCoins}
                  onRewardReviewCoin={handleRewardReviewCoin}
                  onUsePower={handleUsePower}
                  onConsumeJoker={handleConsumeJoker}
                  onRecordWritingLetterError={handleRecordWritingLetterError}
                  onSetWritingReviewRound={handleSetWritingReviewRound}
                  onRecordFailedReviewWord={handleRecordFailedReviewWord}
                  onClearFailedReviewWord={handleClearFailedReviewWord}
                  onCompleteQuiz={handleCompleteQuiz}
                  onStageRewardCelebration={(title, subtitle) =>
                    triggerCelebration('coins', title, subtitle)
                  }
                />
              )}

              {activeTab === 'aventure' && (
                <AventureScreen
                  state={state}
                  onSpendEnergy={handleSpendEnergy}
                  onRewardCoins={handleRewardCoins}
                  onCompleteChapter={handleCompleteChapter}
                  onUsePower={handleUsePower}
                  onConsumeJoker={handleConsumeJoker}
                  onToggleReadingHints={handleToggleReadingHints}
                  onGoToLearn={(ch) => handleGoToLearn(ch ?? 'prologue')}
                />
              )}

              {activeTab === 'heros' && (
                <MonHerosScreen
                  state={state}
                  onPurchaseItem={handlePurchaseShopItem}
                  onRechargeItem={handleRechargeShopItem}
                  onToggleEquip={handleToggleEquip}
                  onUpdateHeroProfile={handleUpdateHeroProfile}
                  onToggleReadingHints={handleToggleReadingHints}
                  onResetProgress={handleResetProgress}
                  onOpenCloudSync={handleOpenCloudSync}
                  onSignOut={handleSignOutCloud}
                  cloudUser={cloudUser}
                  cloudSyncStatus={cloudSyncStatus}
                />
              )}
            </main>

            <BottomTabBar activeTab={activeTab} onSelectTab={setActiveTab} />
          </div>
        ))}
      <CloudSyncModal
        isOpen={showCloudModal && !showCaveEntrance}
        onClose={handleCloseCloudModal}
        state={state}
        user={cloudUser}
        syncStatus={cloudSyncStatus}
        lastSyncedAt={lastSyncedAt}
        syncError={cloudSyncError}
        onManualSync={handleManualCloudSync}
        isLaunchPrompt={isLaunchAuthPrompt}
      />
      {caveGateOverlay}
    </div>
  );
}
