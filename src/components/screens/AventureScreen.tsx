import React, { useEffect, useMemo, useState } from 'react';
import {
  Compass,
  BookOpen,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  RotateCcw,
  AlertCircle,
  X,
  Lock,
  CheckCircle2,
  KeyRound,
} from 'lucide-react';
import { SpeakerIcon } from '../ui/SpeakerIcon';
import { JokerPowerBar } from '../ui/JokerPowerBar';
import { JokerPowerId, PlayerState, PowerId } from '../../game/engine';
import {
  applyChapter2MotherChoice,
  applyChapter2NameChoice,
  applyChapter3ExitChoice,
  applyChapter3WhereChoice,
  applyChapter4ExitChoice,
  applyChapter4FoodChoice,
  applyChapter5PalaceChoice,
  applyChapter5PrincessChoice,
  applyChapter6SorcererChoice,
  applyChapter6WhereChoice,
  applyChapter7LampOrderChoice,
  applyChapter7ReturnChoice,
  applySellerChoice,
  applyStrangerChoice,
  buildChapter2Panels,
  canAdvanceChapter2Page,
  canAdvanceChapter3Page,
  canAdvanceChapter4Page,
  canAdvanceChapter5Page,
  canAdvanceChapter6Page,
  canAdvanceChapter7Page,
  canAdvanceCurrentPage,
  CHAPTER_1_PAGES,
  CHAPTER_1_PANELS,
  CHAPTER_2_FAMILY_KEYWORD,
  CHAPTER_2_ID,
  CHAPTER_2_PAGES,
  CHAPTER_2_REWARD_COINS,
  CHAPTER_3_ID,
  CHAPTER_3_LAMP_REWARD,
  CHAPTER_3_PAGES,
  CHAPTER_3_PANELS,
  CHAPTER_3_REWARD_COINS,
  CHAPTER_4_ID,
  CHAPTER_4_PAGES,
  CHAPTER_4_PANELS,
  CHAPTER_4_REWARD_COINS,
  CHAPTER_5_ID,
  CHAPTER_5_PAGES,
  CHAPTER_5_PANELS,
  CHAPTER_5_REWARD_COINS,
  CHAPTER_5_ROYAL_SEAL_REWARD,
  CHAPTER_6_ID,
  CHAPTER_6_PAGES,
  CHAPTER_6_PANELS,
  CHAPTER_6_REWARD_COINS,
  CHAPTER_7_ID,
  CHAPTER_7_PAGES,
  CHAPTER_7_PANELS,
  CHAPTER_7_REWARD_COINS,
  CHAPTER_7_TROPHY_REWARD,
  Chapter2ReaderState,
  Chapter3ReaderState,
  Chapter4ReaderState,
  Chapter5ReaderState,
  Chapter6ReaderState,
  Chapter7ReaderState,
  ChapterId,
  ComicBubble,
  ComicReaderState,
  createInitialChapter2State,
  createInitialChapter3State,
  createInitialChapter4State,
  createInitialChapter5State,
  createInitialChapter6State,
  createInitialChapter7State,
  createInitialComicState,
  isChapter2Unlocked,
  isChapter3Unlocked,
  isChapter4Unlocked,
  isChapter5Unlocked,
  isChapter6Unlocked,
  isChapter7Unlocked,
  revealNextChapter2Panel,
  revealNextChapter3Panel,
  revealNextChapter4Panel,
  revealNextChapter5Panel,
  revealNextChapter6Panel,
  revealNextChapter7Panel,
  revealNextPanel,
} from '../../game/comic';
import { ILLUSTRATIONS } from '../../data/illustrations';
import { ComicPanelArtwork } from '../art/ComicPanels';
import { ChapterPrepScreen } from './ChapterPrepScreen';
import { MarketBackdrop } from '../art/MarketBackdrop';
import { SheherazadePortrait } from '../art/CharacterPortraits';
import { GameIcon, HeroFullBody, HeroPortrait } from '../art/GameAssets';
import { getArabicSpeechStatus, speakArabic, SpeechStatus } from '../../utils/speech';

interface AventureScreenProps {
  state: PlayerState;
  onSpendEnergy: (amount?: number) => boolean;
  onRewardCoins: (amount: number, reason: string) => void;
  onCompleteChapter: (chapterId: string) => void;
  onUsePower: (powerId: PowerId) => boolean;
  onConsumeJoker?: (jokerId: JokerPowerId) => boolean;
  onToggleReadingHints: () => void;
  onGoToLearn: (chapter?: 'prologue' | 'aladin_1') => void;
}

export const AventureScreen: React.FC<AventureScreenProps> = ({
  state,
  onSpendEnergy,
  onRewardCoins,
  onCompleteChapter,
  onConsumeJoker,
  onToggleReadingHints,
  onGoToLearn,
}) => {
  const [activeChapter, setActiveChapter] = useState<ChapterId | null>(null);
  const [prepChapter, setPrepChapter] = useState<ChapterId | null>(null);
  const [comic, setComic] = useState<ComicReaderState>(() => createInitialComicState());
  const [comic2, setComic2] = useState<Chapter2ReaderState>(() =>
    createInitialChapter2State(state.completedChapters.includes(CHAPTER_2_ID))
  );
  const [comic3, setComic3] = useState<Chapter3ReaderState>(() =>
    createInitialChapter3State(state.completedChapters.includes(CHAPTER_3_ID))
  );
  const [comic4, setComic4] = useState<Chapter4ReaderState>(() =>
    createInitialChapter4State(state.completedChapters.includes(CHAPTER_4_ID))
  );
  const [comic5, setComic5] = useState<Chapter5ReaderState>(() =>
    createInitialChapter5State(state.completedChapters.includes(CHAPTER_5_ID))
  );
  const [comic6, setComic6] = useState<Chapter6ReaderState>(() =>
    createInitialChapter6State(state.completedChapters.includes(CHAPTER_6_ID))
  );
  const [comic7, setComic7] = useState<Chapter7ReaderState>(() =>
    createInitialChapter7State(state.completedChapters.includes(CHAPTER_7_ID))
  );
  const [showZeroEnergy, setShowZeroEnergy] = useState(false);
  const [openTranslations, setOpenTranslations] = useState<Record<string, boolean>>({});
  const [langueDorActive, setLangueDorActive] = useState(false);
  const [speechStatus, setSpeechStatus] = useState<SpeechStatus>(() => getArabicSpeechStatus());
  const [audioFailed, setAudioFailed] = useState(false);
  const [audioWarningDismissed, setAudioWarningDismissed] = useState(false);

  const chapter2Panels = useMemo(() => buildChapter2Panels(state.hero.name), [state.hero.name]);
  const ch2Unlocked = isChapter2Unlocked(state);
  const ch2AlreadyDone = state.completedChapters.includes(CHAPTER_2_ID);
  const ch3Unlocked = isChapter3Unlocked(state);
  const ch3AlreadyDone = state.completedChapters.includes(CHAPTER_3_ID);
  const ch4Unlocked = isChapter4Unlocked(state);
  const ch4AlreadyDone = state.completedChapters.includes(CHAPTER_4_ID);
  const ch5Unlocked = isChapter5Unlocked(state);
  const ch5AlreadyDone = state.completedChapters.includes(CHAPTER_5_ID);
  const ch6Unlocked = isChapter6Unlocked(state);
  const ch6AlreadyDone = state.completedChapters.includes(CHAPTER_6_ID);
  const ch7Unlocked = isChapter7Unlocked(state);
  const ch7AlreadyDone = state.completedChapters.includes(CHAPTER_7_ID);

  const handleStoryJoker = (jokerId: JokerPowerId) => {
    if (jokerId === 'reading') {
      if (!state.showReadingHints) {
        onConsumeJoker?.('reading');
        onToggleReadingHints();
      }
      return;
    }
    if (jokerId === 'translation') {
      if (!langueDorActive) {
        onConsumeJoker?.('translation');
      }
      setLangueDorActive((v) => !v);
    }
  };

  const handlePlaySpeech = (e: React.MouseEvent, text: string) => {
    e.stopPropagation();
    const st = speakArabic(text, {
      onStatus: (s) => {
        setSpeechStatus(s);
        if (s.failed) {
          setAudioFailed(true);
        } else if (s.failed === false) {
          setAudioFailed(false);
        }
      },
    });
    setSpeechStatus(st);
    if (st.failed) {
      setAudioFailed(true);
    } else if (st.failed === false) {
      setAudioFailed(false);
    }
  };

  const toggleBubbleTranslation = (e: React.MouseEvent, bubbleId: string) => {
    e.stopPropagation();
    setOpenTranslations((prev) => ({ ...prev, [bubbleId]: !prev[bubbleId] }));
  };

  const handleStartComic = () => {
    setPrepChapter('aladin_1');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartComic2 = () => {
    if (!ch2Unlocked) return;
    setPrepChapter('aladin_2');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartComic3 = () => {
    if (!ch3Unlocked) return;
    setPrepChapter('aladin_3');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartComic4 = () => {
    if (!ch4Unlocked) return;
    setPrepChapter('aladin_4');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartComic5 = () => {
    if (!ch5Unlocked) return;
    setPrepChapter('aladin_5');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartComic6 = () => {
    if (!ch6Unlocked) return;
    setPrepChapter('aladin_6');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartComic7 = () => {
    if (!ch7Unlocked) return;
    setPrepChapter('aladin_7');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEnterStoryAfterPrep = (chapterId: ChapterId) => {
    if (!onSpendEnergy(1)) {
      setPrepChapter(null);
      setShowZeroEnergy(true);
      return;
    }
    setOpenTranslations({});
    setLangueDorActive(false);
    setPrepChapter(null);
    if (chapterId === 'aladin_1') {
      setComic(createInitialComicState());
      setActiveChapter('aladin_1');
    } else if (chapterId === 'aladin_2') {
      setComic2(createInitialChapter2State(state.completedChapters.includes(CHAPTER_2_ID)));
      setActiveChapter('aladin_2');
    } else if (chapterId === 'aladin_3') {
      setComic3(createInitialChapter3State(state.completedChapters.includes(CHAPTER_3_ID)));
      setActiveChapter('aladin_3');
    } else if (chapterId === 'aladin_4') {
      setComic4(createInitialChapter4State(state.completedChapters.includes(CHAPTER_4_ID)));
      setActiveChapter('aladin_4');
    } else if (chapterId === 'aladin_5') {
      setComic5(createInitialChapter5State(state.completedChapters.includes(CHAPTER_5_ID)));
      setActiveChapter('aladin_5');
    } else if (chapterId === 'aladin_6') {
      setComic6(createInitialChapter6State(state.completedChapters.includes(CHAPTER_6_ID)));
      setActiveChapter('aladin_6');
    } else {
      setComic7(createInitialChapter7State(state.completedChapters.includes(CHAPTER_7_ID)));
      setActiveChapter('aladin_7');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRevealNextCh2 = () => {
    const res = revealNextChapter2Panel(comic2);
    setComic2(res.nextState);
    if (res.awardCoins > 0) {
      onRewardCoins(res.awardCoins, "Mission des dunes — Chapitre 2 terminé");
    }
    if (res.justCompleted) {
      onCompleteChapter(CHAPTER_2_ID);
    }
  };

  const handleRevealNextCh3 = () => {
    const res = revealNextChapter3Panel(comic3);
    setComic3(res.nextState);
    if (res.awardCoins > 0) {
      onRewardCoins(res.awardCoins, "La lampe mystérieuse — Chapitre 3 terminé");
    }
    if (res.justCompleted) {
      onCompleteChapter(CHAPTER_3_ID);
    }
  };

  const handleRevealNextCh4 = () => {
    const res = revealNextChapter4Panel(comic4);
    setComic4(res.nextState);
    if (res.awardCoins > 0) {
      onRewardCoins(res.awardCoins, "Le génie de la lampe — Chapitre 4 terminé");
    }
    if (res.justCompleted) {
      onCompleteChapter(CHAPTER_4_ID);
    }
  };

  const handleRevealNextCh5 = () => {
    const res = revealNextChapter5Panel(comic5);
    setComic5(res.nextState);
    if (res.awardCoins > 0) {
      onRewardCoins(res.awardCoins, "La princesse — Chapitre 5 terminé");
    }
    if (res.justCompleted) {
      onCompleteChapter(CHAPTER_5_ID);
    }
  };

  const handleRevealNextCh6 = () => {
    const res = revealNextChapter6Panel(comic6);
    setComic6(res.nextState);
    if (res.awardCoins > 0) {
      onRewardCoins(res.awardCoins, "Le piège — Chapitre 6 terminé");
    }
    if (res.justCompleted) {
      onCompleteChapter(CHAPTER_6_ID);
    }
  };

  const handleRevealNextCh7 = () => {
    const res = revealNextChapter7Panel(comic7);
    setComic7(res.nextState);
    if (res.awardCoins > 0) {
      onRewardCoins(res.awardCoins, "Le retour — Fin du Conte de la Lampe Merveilleuse");
    }
    if (res.justCompleted) {
      onCompleteChapter(CHAPTER_7_ID);
    }
  };

  const handleGoNextPage = () => {
    const nextIdx = comic.currentPage + 1;
    if (nextIdx >= CHAPTER_1_PAGES.length) return;

    if (!comic.unlockedPages.includes(nextIdx)) {
      if (!onSpendEnergy(1)) {
        setShowZeroEnergy(true);
        return;
      }
      setComic((prev) => ({
        ...prev,
        currentPage: nextIdx,
        unlockedPages: [...prev.unlockedPages, nextIdx],
      }));
    } else {
      setComic((prev) => ({ ...prev, currentPage: nextIdx }));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoPrevPage = () => {
    if (comic.currentPage <= 0) return;
    setComic((prev) => ({ ...prev, currentPage: prev.currentPage - 1 }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoNextPageCh2 = () => {
    const nextIdx = comic2.currentPage + 1;
    if (nextIdx >= CHAPTER_2_PAGES.length) return;

    if (!comic2.unlockedPages.includes(nextIdx)) {
      if (!onSpendEnergy(1)) {
        setShowZeroEnergy(true);
        return;
      }
      setComic2((prev) => ({
        ...prev,
        currentPage: nextIdx,
        unlockedPages: [...prev.unlockedPages, nextIdx],
      }));
    } else {
      setComic2((prev) => ({ ...prev, currentPage: nextIdx }));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoPrevPageCh2 = () => {
    if (comic2.currentPage <= 0) return;
    setComic2((prev) => ({ ...prev, currentPage: prev.currentPage - 1 }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoNextPageCh3 = () => {
    const nextIdx = comic3.currentPage + 1;
    if (nextIdx >= CHAPTER_3_PAGES.length) return;

    if (!comic3.unlockedPages.includes(nextIdx)) {
      if (!onSpendEnergy(1)) {
        setShowZeroEnergy(true);
        return;
      }
      setComic3((prev) => ({
        ...prev,
        currentPage: nextIdx,
        unlockedPages: [...prev.unlockedPages, nextIdx],
      }));
    } else {
      setComic3((prev) => ({ ...prev, currentPage: nextIdx }));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoPrevPageCh3 = () => {
    if (comic3.currentPage <= 0) return;
    setComic3((prev) => ({ ...prev, currentPage: prev.currentPage - 1 }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoNextPageCh4 = () => {
    const nextIdx = comic4.currentPage + 1;
    if (nextIdx >= CHAPTER_4_PAGES.length) return;

    if (!comic4.unlockedPages.includes(nextIdx)) {
      if (!onSpendEnergy(1)) {
        setShowZeroEnergy(true);
        return;
      }
      setComic4((prev) => ({
        ...prev,
        currentPage: nextIdx,
        unlockedPages: [...prev.unlockedPages, nextIdx],
      }));
    } else {
      setComic4((prev) => ({ ...prev, currentPage: nextIdx }));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoPrevPageCh4 = () => {
    if (comic4.currentPage <= 0) return;
    setComic4((prev) => ({ ...prev, currentPage: prev.currentPage - 1 }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoNextPageCh5 = () => {
    const nextIdx = comic5.currentPage + 1;
    if (nextIdx >= CHAPTER_5_PAGES.length) return;

    if (!comic5.unlockedPages.includes(nextIdx)) {
      if (!onSpendEnergy(1)) {
        setShowZeroEnergy(true);
        return;
      }
      setComic5((prev) => ({
        ...prev,
        currentPage: nextIdx,
        unlockedPages: [...prev.unlockedPages, nextIdx],
      }));
    } else {
      setComic5((prev) => ({ ...prev, currentPage: nextIdx }));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoPrevPageCh5 = () => {
    if (comic5.currentPage <= 0) return;
    setComic5((prev) => ({ ...prev, currentPage: prev.currentPage - 1 }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoNextPageCh6 = () => {
    const nextIdx = comic6.currentPage + 1;
    if (nextIdx >= CHAPTER_6_PAGES.length) return;

    if (!comic6.unlockedPages.includes(nextIdx)) {
      if (!onSpendEnergy(1)) {
        setShowZeroEnergy(true);
        return;
      }
      setComic6((prev) => ({
        ...prev,
        currentPage: nextIdx,
        unlockedPages: [...prev.unlockedPages, nextIdx],
      }));
    } else {
      setComic6((prev) => ({ ...prev, currentPage: nextIdx }));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoPrevPageCh6 = () => {
    if (comic6.currentPage <= 0) return;
    setComic6((prev) => ({ ...prev, currentPage: prev.currentPage - 1 }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoNextPageCh7 = () => {
    const nextIdx = comic7.currentPage + 1;
    if (nextIdx >= CHAPTER_7_PAGES.length) return;

    if (!comic7.unlockedPages.includes(nextIdx)) {
      if (!onSpendEnergy(1)) {
        setShowZeroEnergy(true);
        return;
      }
      setComic7((prev) => ({
        ...prev,
        currentPage: nextIdx,
        unlockedPages: [...prev.unlockedPages, nextIdx],
      }));
    } else {
      setComic7((prev) => ({ ...prev, currentPage: nextIdx }));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoPrevPageCh7 = () => {
    if (comic7.currentPage <= 0) return;
    setComic7((prev) => ({ ...prev, currentPage: prev.currentPage - 1 }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Notify chapter 1 completed when Panel 9 appears
  useEffect(() => {
    if (comic.chapterCompleted) {
      onCompleteChapter('aladin_1');
    }
  }, [comic.chapterCompleted, onCompleteChapter]);

  // Zero Energy Screen (no simulated ads — earn energy through Apprendre exercises)
  if (showZeroEnergy || (activeChapter === null && prepChapter === null && state.energy === 0)) {
    return (
      <div
        data-testid="zero-energy-screen"
        className="arabesque-panel rounded-3xl p-6 text-center space-y-5"
      >
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FB923C]/15 border border-[#FB923C]/40 p-2">
          <GameIcon name="flame" className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#FDE68A]">
            Plus d&apos;énergie pour tourner la page
          </h2>
          <p className="text-sm text-[#D6CEBA] max-w-md mx-auto leading-relaxed">
            Chaque nouvelle page de conte utilise 1 flamme d&apos;énergie. Termine ou révise un
            exercice dans l&apos;onglet « Apprendre » pour regagner immédiatement de l&apos;énergie
            (+1 flamme par étape, +3 par quiz) et débloquer la suite du conte !
          </p>
        </div>
        <div className="flex flex-col sm:flex-row justify-center gap-3">
          <button
            type="button"
            data-testid="zero-energy-go-learn-btn"
            onClick={() => onGoToLearn('prologue')}
            className="min-h-[48px] px-6 py-3 rounded-2xl gold-cta font-display font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            <span>Réviser dans « Apprendre »</span>
          </button>
        </div>
      </div>
    );
  }

  // Chapter Keywords & Express Quiz Gate
  if (prepChapter !== null) {
    return (
      <ChapterPrepScreen
        chapterId={prepChapter}
        onPlaySpeech={handlePlaySpeech}
        onEnterStory={() => handleEnterStoryAfterPrep(prepChapter)}
        onBack={() => setPrepChapter(null)}
      />
    );
  }

  // Adventure Cover / Hub
  if (activeChapter === null) {
    const chapterDone = state.completedChapters.includes('aladin_1');
    return (
      <div className="space-y-5">
        <div
          data-testid="aventure-sheherazade-welcome"
          className="parchment-card rounded-3xl p-5 flex items-start gap-3.5"
        >
          <SheherazadePortrait className="w-14 h-14 shrink-0" />
          <div className="space-y-1">
            <p className="text-xs font-extrabold text-[#8C5A14]">Astuce de lecture</p>
            <p className="text-sm text-[#2A190E]">
              Touche l&apos;écran ou le bouton <strong>Suite</strong> pour faire apparaître la case suivante. Touche n&apos;importe quelle bulle arabe pour révéler sa traduction française !
            </p>
          </div>
        </div>

        {/* Chapitre 1 */}
        <MarketBackdrop>
          <div className="p-5 sm:p-8 min-h-[260px] flex items-end justify-between gap-4">
            <div className="space-y-3 max-w-xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#FDE68A]">
                  Chapitre 1 · 3 pages (9 cases)
                </span>
                {chapterDone && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#6EE7B7]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Terminé
                  </span>
                )}
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white drop-shadow">
                Le Conte de la Lampe Merveilleuse — Chapitre 1 : Le marché de l’oasis
              </h1>
              <p className="text-sm text-[#FAF0D7] leading-relaxed">
                Lis l&apos;aventure façon webtoon vertical, écoute les dialogues arabes dans les bulles et réponds aux marchands de l&apos;oasis.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleStartComic}
                  className="min-h-[48px] w-full sm:w-auto px-6 py-3 rounded-2xl gold-cta font-display font-bold text-sm inline-flex flex-col sm:flex-row items-center justify-center gap-x-2 gap-y-0.5 text-center leading-tight cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2 whitespace-nowrap">
                    <Compass className="w-4 h-4 shrink-0" />
                    <span>{chapterDone ? 'Relire le chapitre 1' : 'Lire la BD'}</span>
                  </span>
                  <span className="text-[11px] font-extrabold opacity-80 whitespace-nowrap">
                    (-1 énergie / page)
                  </span>
                </button>
              </div>
            </div>

            <div className="hidden sm:flex shrink-0 items-end pointer-events-none">
              <HeroFullBody avatarId={state.hero.avatarId} className="h-48 w-auto" />
            </div>
          </div>
        </MarketBackdrop>

        {/* Chapitre 2 : L'étranger */}
        <section
          data-testid="chapter-2-card"
          className="relative overflow-hidden rounded-3xl border-2 border-[#F5C542]/45 shadow-[0_18px_40px_rgba(3,6,20,0.65)] bg-[#0A0F29]"
        >
          <img
            src={ILLUSTRATIONS.ch2Cover}
            alt="L'étranger au turban bleu contemple les dunes depuis l'oasis"
            className={`absolute inset-0 h-full w-full object-cover object-[50%_26%] transition duration-300 ${
              ch2Unlocked ? 'opacity-100' : 'opacity-45 grayscale-[35%]'
            }`}
          />
          <div
            aria-hidden="true"
            className={`absolute inset-0 ${
              ch2Unlocked
                ? 'bg-gradient-to-r from-[#070B1E]/95 via-[#070B1E]/82 to-[#070B1E]/40 sm:via-[#070B1E]/65 sm:to-[#070B1E]/10'
                : 'bg-gradient-to-r from-[#070B1E]/95 via-[#070B1E]/85 to-[#070B1E]/55'
            }`}
          />

          <div className="relative p-5 sm:p-8 min-h-[230px] flex flex-col justify-end space-y-3 max-w-xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#FDE68A]">
                Chapitre 2 · 3 pages (9 cases)
              </span>
              {ch2AlreadyDone ? (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#6EE7B7]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Terminé
                </span>
              ) : !ch2Unlocked ? (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#FDBA74]">
                  <Lock className="w-3.5 h-3.5" />
                  Verrouillé
                </span>
              ) : null}
            </div>

            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white drop-shadow">
              L’étranger{' '}
              <span className="font-arabic text-[#FDE68A] font-normal ml-1" lang="ar">
                (الْغَرِيبُ)
              </span>
            </h2>

            {ch2Unlocked ? (
              <>
                <p className="text-sm text-[#FAF0D7] leading-relaxed">
                  Près du puits de l&apos;oasis, l&apos;étranger au turban bleu te parle de ta famille et t&apos;invite vers les dunes pour une mission.
                </p>
                {ch2AlreadyDone && (
                  <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6EE7B7]">
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>
                      Mot-clé débloqué :{' '}
                      <span className="font-arabic text-sm" lang="ar">
                        {CHAPTER_2_FAMILY_KEYWORD.arabic}
                      </span>{' '}
                      ({CHAPTER_2_FAMILY_KEYWORD.french})
                    </span>
                  </p>
                )}
                <div className="pt-1">
                  <button
                    type="button"
                    data-testid="start-chapter-2"
                    onClick={handleStartComic2}
                    className="min-h-[48px] w-full sm:w-auto px-6 py-3 rounded-2xl gold-cta font-display font-bold text-sm inline-flex flex-col sm:flex-row items-center justify-center gap-x-2 gap-y-0.5 text-center leading-tight cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2 whitespace-nowrap">
                      <Compass className="w-4 h-4 shrink-0" />
                      <span>{ch2AlreadyDone ? 'Relire le chapitre 2' : 'Lire le chapitre 2'}</span>
                    </span>
                    <span className="text-[11px] font-extrabold opacity-80 whitespace-nowrap">
                      (-1 énergie / page)
                    </span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="text-sm text-[#E2D9C5] leading-relaxed">
                  Valide l&apos;<strong>Étape 1 de l&apos;alphabet (Oasis : ا ب ت ث ج ح)</strong> dans l&apos;onglet Apprendre pour débloquer automatiquement ce chapitre.
                </p>
                <div className="pt-1">
                  <button
                    type="button"
                    data-testid="ch2-go-learn"
                    onClick={() => onGoToLearn('prologue')}
                    className="min-h-[46px] px-5 py-2.5 rounded-2xl border border-[#2DD4BF]/55 bg-[#0F2C3D]/90 text-[#CCFBF1] font-bold text-sm inline-flex items-center gap-2 cursor-pointer hover:bg-[#134E4A]"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Aller à l&apos;Étape 1 (Oasis)</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </section>

        {/* Chapitre 3 : La grotte */}
        <section
          data-testid="chapter-3-card"
          className="relative overflow-hidden rounded-3xl border-2 border-[#F5C542]/45 shadow-[0_18px_40px_rgba(3,6,20,0.65)] bg-[#0A0F29]"
        >
          <img
            src={ILLUSTRATIONS.ch3Cover}
            alt="L'étranger ouvre l'entrée secrète d'une grotte mystérieuse au cœur des dunes"
            className={`absolute inset-0 h-full w-full object-cover object-[50%_18%] transition duration-300 ${
              ch3Unlocked ? 'opacity-100' : 'opacity-45 grayscale-[35%]'
            }`}
          />
          <div
            aria-hidden="true"
            className={`absolute inset-0 ${
              ch3Unlocked
                ? 'bg-gradient-to-r from-[#070B1E]/95 via-[#070B1E]/82 to-[#070B1E]/40 sm:via-[#070B1E]/65 sm:to-[#070B1E]/10'
                : 'bg-gradient-to-r from-[#070B1E]/95 via-[#070B1E]/85 to-[#070B1E]/55'
            }`}
          />

          <div className="relative p-5 sm:p-8 min-h-[230px] flex flex-col justify-end space-y-3 max-w-xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#FDE68A]">
                Chapitre 3 · 3 pages (9 cases)
              </span>
              {ch3AlreadyDone ? (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#6EE7B7]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Terminé
                </span>
              ) : !ch3Unlocked ? (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#FDBA74]">
                  <Lock className="w-3.5 h-3.5" />
                  Verrouillé
                </span>
              ) : null}
            </div>

            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white drop-shadow">
              La grotte{' '}
              <span className="font-arabic text-[#FDE68A] font-normal ml-1" lang="ar">
                (الْكَهْفُ)
              </span>
            </h2>

            {ch3Unlocked ? (
              <>
                <p className="text-sm text-[#FAF0D7] leading-relaxed">
                  Au cœur des dunes, l&apos;étranger ouvre une grotte secrète remplie d&apos;or et te guide jusqu&apos;à une vieille lampe.
                </p>
                {ch3AlreadyDone && (
                  <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6EE7B7]">
                    <GameIcon name="lamp" className="w-4 h-4 shrink-0" />
                    <span>
                      Objet débloqué : {CHAPTER_3_LAMP_REWARD.title} (
                      <span className="font-arabic text-sm" lang="ar">
                        {CHAPTER_3_LAMP_REWARD.arabic}
                      </span>
                      )
                    </span>
                  </p>
                )}
                <div className="pt-1">
                  <button
                    type="button"
                    data-testid="start-chapter-3"
                    onClick={handleStartComic3}
                    className="min-h-[48px] w-full sm:w-auto px-6 py-3 rounded-2xl gold-cta font-display font-bold text-sm inline-flex flex-col sm:flex-row items-center justify-center gap-x-2 gap-y-0.5 text-center leading-tight cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2 whitespace-nowrap">
                      <Compass className="w-4 h-4 shrink-0" />
                      <span>{ch3AlreadyDone ? 'Relire le chapitre 3' : 'Lire le chapitre 3'}</span>
                    </span>
                    <span className="text-[11px] font-extrabold opacity-80 whitespace-nowrap">
                      (-1 énergie / page)
                    </span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="text-sm text-[#E2D9C5] leading-relaxed">
                  Valide l&apos;<strong>Étape 2 de l&apos;alphabet (Dunes : خ د ذ ر ز س)</strong> dans l&apos;onglet Apprendre pour débloquer automatiquement ce chapitre.
                </p>
                <div className="pt-1">
                  <button
                    type="button"
                    data-testid="ch3-go-learn"
                    onClick={() => onGoToLearn('prologue')}
                    className="min-h-[46px] px-5 py-2.5 rounded-2xl border border-[#2DD4BF]/55 bg-[#0F2C3D]/90 text-[#CCFBF1] font-bold text-sm inline-flex items-center gap-2 cursor-pointer hover:bg-[#134E4A]"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Aller à l&apos;Étape 2 (Dunes)</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </section>

        {/* Chapitre 4 : Le génie de la lampe */}
        <section
          data-testid="chapter-4-card"
          className="relative overflow-hidden rounded-3xl border-2 border-[#F5C542]/45 shadow-[0_18px_40px_rgba(3,6,20,0.65)] bg-[#0A0F29]"
        >
          <img
            src={ILLUSTRATIONS.ch4Cover}
            alt="Le génie bleu surgit de la lampe magique dans un tourbillon de fumée turquoise et dorée"
            className={`absolute inset-0 h-full w-full object-cover object-[50%_18%] transition duration-300 ${
              ch4Unlocked ? 'opacity-100' : 'opacity-45 grayscale-[35%]'
            }`}
          />
          <div
            aria-hidden="true"
            className={`absolute inset-0 ${
              ch4Unlocked
                ? 'bg-gradient-to-r from-[#070B1E]/95 via-[#070B1E]/82 to-[#070B1E]/40 sm:via-[#070B1E]/65 sm:to-[#070B1E]/10'
                : 'bg-gradient-to-r from-[#070B1E]/95 via-[#070B1E]/85 to-[#070B1E]/55'
            }`}
          />

          <div className="relative p-5 sm:p-8 min-h-[230px] flex flex-col justify-end space-y-3 max-w-xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#FDE68A]">
                Chapitre 4 · 3 pages (9 cases)
              </span>
              {ch4AlreadyDone ? (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#6EE7B7]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Terminé
                </span>
              ) : !ch4Unlocked ? (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#FDBA74]">
                  <Lock className="w-3.5 h-3.5" />
                  Verrouillé
                </span>
              ) : null}
            </div>

            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white drop-shadow leading-tight">
              Le génie de la lampe
              <span
                className="font-arabic text-[#FDE68A] font-normal block mt-1 whitespace-nowrap text-left"
                lang="ar"
              >
                (جِنِّيُّ الْمِصْبَاحِ)
              </span>
            </h2>

            {ch4Unlocked ? (
              <>
                <p className="text-sm text-[#FAF0D7] leading-relaxed">
                  En frottant la vieille lampe dans le noir, un génie jaillit et t&apos;accorde trois vœux pour sortir libre sous les étoiles.
                </p>
                {ch4AlreadyDone && (
                  <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6EE7B7]">
                    <GameIcon name="coin" className="w-4 h-4 shrink-0" />
                    <span>Récompense obtenue : +{CHAPTER_4_REWARD_COINS} pièces d&apos;or</span>
                  </p>
                )}
                <div className="pt-1">
                  <button
                    type="button"
                    data-testid="start-chapter-4"
                    onClick={handleStartComic4}
                    className="min-h-[48px] w-full sm:w-auto px-6 py-3 rounded-2xl gold-cta font-display font-bold text-sm inline-flex flex-col sm:flex-row items-center justify-center gap-x-2 gap-y-0.5 text-center leading-tight cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2 whitespace-nowrap">
                      <Compass className="w-4 h-4 shrink-0" />
                      <span>{ch4AlreadyDone ? 'Relire le chapitre 4' : 'Lire le chapitre 4'}</span>
                    </span>
                    <span className="text-[11px] font-extrabold opacity-80 whitespace-nowrap">
                      (-1 énergie / page)
                    </span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="text-sm text-[#E2D9C5] leading-relaxed">
                  Valide l&apos;<strong>Étape 3 de l&apos;alphabet (Caverne : ش ص ض ط ظ ع)</strong> dans l&apos;onglet Apprendre pour débloquer automatiquement ce chapitre.
                </p>
                <div className="pt-1">
                  <button
                    type="button"
                    data-testid="ch4-go-learn"
                    onClick={() => onGoToLearn('prologue')}
                    className="min-h-[46px] px-5 py-2.5 rounded-2xl border border-[#2DD4BF]/55 bg-[#0F2C3D]/90 text-[#CCFBF1] font-bold text-sm inline-flex items-center gap-2 cursor-pointer hover:bg-[#134E4A]"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Aller à l&apos;Étape 3 (Caverne)</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </section>

        {/* Chapitre 5 : La princesse */}
        <section
          data-testid="chapter-5-card"
          className="relative overflow-hidden rounded-3xl border-2 border-[#F5C542]/45 shadow-[0_18px_40px_rgba(3,6,20,0.65)] bg-[#0A0F29]"
        >
          <img
            src={ILLUSTRATIONS.ch5Cover}
            alt="La princesse sourit depuis son balcon royal au coucher du soleil"
            className={`absolute inset-0 h-full w-full object-cover object-[50%_18%] transition duration-300 ${
              ch5Unlocked ? 'opacity-100' : 'opacity-45 grayscale-[35%]'
            }`}
          />
          <div
            aria-hidden="true"
            className={`absolute inset-0 ${
              ch5Unlocked
                ? 'bg-gradient-to-r from-[#070B1E]/95 via-[#070B1E]/82 to-[#070B1E]/40 sm:via-[#070B1E]/65 sm:to-[#070B1E]/10'
                : 'bg-gradient-to-r from-[#070B1E]/95 via-[#070B1E]/85 to-[#070B1E]/55'
            }`}
          />

          <div className="relative p-5 sm:p-8 min-h-[230px] flex flex-col justify-end space-y-3 max-w-xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#FDE68A]">
                Chapitre 5 · 3 pages (9 cases)
              </span>
              {ch5AlreadyDone ? (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#6EE7B7]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Terminé
                </span>
              ) : !ch5Unlocked ? (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#FDBA74]">
                  <Lock className="w-3.5 h-3.5" />
                  Verrouillé
                </span>
              ) : null}
            </div>

            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white drop-shadow leading-tight">
              La princesse
              <span
                className="font-arabic text-[#FDE68A] font-normal block mt-1 whitespace-nowrap text-left"
                lang="ar"
              >
                (الْأَمِيرَةُ)
              </span>
            </h2>

            {ch5Unlocked ? (
              <>
                <p className="text-sm text-[#FAF0D7] leading-relaxed">
                  De retour en ville avec tes trésors, tu aperçois la fille du Sultan sur son balcon et fais surgir un palais d&apos;or en une seule nuit.
                </p>
                {ch5AlreadyDone && (
                  <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6EE7B7]">
                    <GameIcon name="rank_sultan" className="w-4 h-4 shrink-0" />
                    <span>
                      Récompenses : +{CHAPTER_5_REWARD_COINS} pièces d&apos;or &amp; Sceau Royal (
                      <span className="font-arabic" lang="ar">
                        {CHAPTER_5_ROYAL_SEAL_REWARD.arabic}
                      </span>
                      )
                    </span>
                  </p>
                )}
                <div className="pt-1">
                  <button
                    type="button"
                    data-testid="start-chapter-5"
                    onClick={handleStartComic5}
                    className="min-h-[48px] w-full sm:w-auto px-6 py-3 rounded-2xl gold-cta font-display font-bold text-sm inline-flex flex-col sm:flex-row items-center justify-center gap-x-2 gap-y-0.5 text-center leading-tight cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2 whitespace-nowrap">
                      <Compass className="w-4 h-4 shrink-0" />
                      <span>{ch5AlreadyDone ? 'Relire le chapitre 5' : 'Lire le chapitre 5'}</span>
                    </span>
                    <span className="text-[11px] font-extrabold opacity-80 whitespace-nowrap">
                      (-1 énergie / page)
                    </span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="text-sm text-[#E2D9C5] leading-relaxed">
                  Valide l&apos;<strong>Étape 4 de l&apos;alphabet (Palais : غ ف ق ك ل م)</strong> dans l&apos;onglet Apprendre pour débloquer automatiquement ce chapitre.
                </p>
                <div className="pt-1">
                  <button
                    type="button"
                    data-testid="ch5-go-learn"
                    onClick={() => onGoToLearn('prologue')}
                    className="min-h-[46px] px-5 py-2.5 rounded-2xl border border-[#2DD4BF]/55 bg-[#0F2C3D]/90 text-[#CCFBF1] font-bold text-sm inline-flex items-center gap-2 cursor-pointer hover:bg-[#134E4A]"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Aller à l&apos;Étape 4 (Palais)</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </section>

        {/* Chapitre 6 : Le piège */}
        <section
          data-testid="chapter-6-card"
          className="relative overflow-hidden rounded-3xl border-2 border-[#F5C542]/45 shadow-[0_18px_40px_rgba(3,6,20,0.65)] bg-[#0A0F29]"
        >
          <img
            src={ILLUSTRATIONS.ch6Cover}
            alt="Un tourbillon magique emporte le palais royal dans la nuit du désert"
            className={`absolute inset-0 h-full w-full object-cover object-[68%_35%] transition duration-300 ${
              ch6Unlocked ? 'opacity-100' : 'opacity-45 grayscale-[35%]'
            }`}
          />
          <div
            aria-hidden="true"
            className={`absolute inset-0 ${
              ch6Unlocked
                ? 'bg-gradient-to-r from-[#070B1E]/95 via-[#070B1E]/82 to-[#070B1E]/38 sm:via-[#070B1E]/65 sm:to-[#070B1E]/10'
                : 'bg-gradient-to-r from-[#070B1E]/95 via-[#070B1E]/85 to-[#070B1E]/55'
            }`}
          />

          <div className="relative p-5 sm:p-8 min-h-[230px] flex flex-col justify-end space-y-3 max-w-xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#FDE68A]">
                Chapitre 6 · 3 pages (9 cases)
              </span>
              {ch6AlreadyDone ? (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#6EE7B7]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Terminé
                </span>
              ) : !ch6Unlocked ? (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#FDBA74]">
                  <Lock className="w-3.5 h-3.5" />
                  Verrouillé
                </span>
              ) : null}
            </div>

            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white drop-shadow leading-tight">
              Le piège
              <span
                className="font-arabic text-[#FDE68A] font-normal block mt-1 whitespace-nowrap text-left"
                lang="ar"
              >
                (الْفَخُّ)
              </span>
            </h2>

            {ch6Unlocked ? (
              <>
                <p className="text-sm text-[#FAF0D7] leading-relaxed">
                  Le magicien revient déguisé en marchand de lampes neuves pour voler la vieille lampe et enlever ton palais dans un tourbillon !
                </p>
                {ch6AlreadyDone && (
                  <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6EE7B7]">
                    <GameIcon name="coin" className="w-4 h-4 shrink-0" />
                    <span>Récompense obtenue : +{CHAPTER_6_REWARD_COINS} pièces d&apos;or</span>
                  </p>
                )}
                <div className="pt-1">
                  <button
                    type="button"
                    data-testid="start-chapter-6"
                    onClick={handleStartComic6}
                    className="min-h-[48px] w-full sm:w-auto px-6 py-3 rounded-2xl gold-cta font-display font-bold text-sm inline-flex flex-col sm:flex-row items-center justify-center gap-x-2 gap-y-0.5 text-center leading-tight cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2 whitespace-nowrap">
                      <Compass className="w-4 h-4 shrink-0" />
                      <span>{ch6AlreadyDone ? 'Relire le chapitre 6' : 'Lire le chapitre 6'}</span>
                    </span>
                    <span className="text-[11px] font-extrabold opacity-80 whitespace-nowrap">
                      (-1 énergie / page)
                    </span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="text-sm text-[#E2D9C5] leading-relaxed">
                  Valide l&apos;<strong>Étape 5 (Palais 2) · Niveau 3 (Accent Kasra : ن هـ و ي)</strong> dans l&apos;onglet Apprendre pour débloquer automatiquement ce chapitre.
                </p>
                <div className="pt-1">
                  <button
                    type="button"
                    data-testid="ch6-go-learn"
                    onClick={() => onGoToLearn('prologue')}
                    className="min-h-[46px] px-5 py-2.5 rounded-2xl border border-[#2DD4BF]/55 bg-[#0F2C3D]/90 text-[#CCFBF1] font-bold text-sm inline-flex items-center gap-2 cursor-pointer hover:bg-[#134E4A]"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Aller à l&apos;Étape 5 (Palais 2)</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </section>

        {/* Chapitre 7 : Le retour */}
        <section
          data-testid="chapter-7-card"
          className="relative overflow-hidden rounded-3xl border-2 border-[#F5C542]/55 shadow-[0_18px_40px_rgba(3,6,20,0.65)] bg-[#0A0F29]"
        >
          <img
            src={ILLUSTRATIONS.ch7Cover}
            alt="Le palais royal célèbre son retour dans l'oasis illuminée au lever du soleil"
            className={`absolute inset-0 h-full w-full object-cover object-center transition duration-300 ${
              ch7Unlocked ? 'opacity-100' : 'opacity-45 grayscale-[35%]'
            }`}
          />
          <div
            aria-hidden="true"
            className={`absolute inset-0 ${
              ch7Unlocked
                ? 'bg-gradient-to-r from-[#070B1E]/95 via-[#070B1E]/82 to-[#070B1E]/38 sm:via-[#070B1E]/65 sm:to-[#070B1E]/10'
                : 'bg-gradient-to-r from-[#070B1E]/95 via-[#070B1E]/85 to-[#070B1E]/55'
            }`}
          />

          <div className="relative p-5 sm:p-8 min-h-[230px] flex flex-col justify-end space-y-3 max-w-xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#FDE68A]">
                Chapitre 7 · Final · 3 pages (9 cases)
              </span>
              {ch7AlreadyDone ? (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#6EE7B7]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Terminé
                </span>
              ) : !ch7Unlocked ? (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#FDBA74]">
                  <Lock className="w-3.5 h-3.5" />
                  Verrouillé
                </span>
              ) : null}
            </div>

            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white drop-shadow leading-tight">
              Le retour
              <span
                className="font-arabic text-[#FDE68A] font-normal block mt-1 whitespace-nowrap text-left"
                lang="ar"
              >
                (الْعَوْدَةُ)
              </span>
            </h2>

            {ch7Unlocked ? (
              <>
                <p className="text-sm text-[#FAF0D7] leading-relaxed">
                  Retrouve le palais caché dans les montagnes, récupère la lampe et ramène tout le monde à l&apos;oasis pour le grand final du conte !
                </p>
                {ch7AlreadyDone && (
                  <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6EE7B7]">
                    <GameIcon name="rank_sultan" className="w-4 h-4 shrink-0" />
                    <span>
                      Récompenses : +{CHAPTER_7_REWARD_COINS} pièces d&apos;or &amp; Trophée Suprême (
                      <span className="font-arabic" lang="ar">
                        {CHAPTER_7_TROPHY_REWARD.arabic}
                      </span>
                      )
                    </span>
                  </p>
                )}
                <div className="pt-1">
                  <button
                    type="button"
                    data-testid="start-chapter-7"
                    onClick={handleStartComic7}
                    className="min-h-[48px] w-full sm:w-auto px-6 py-3 rounded-2xl gold-cta font-display font-bold text-sm inline-flex flex-col sm:flex-row items-center justify-center gap-x-2 gap-y-0.5 text-center leading-tight cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2 whitespace-nowrap">
                      <Compass className="w-4 h-4 shrink-0" />
                      <span>{ch7AlreadyDone ? 'Relire le chapitre 7' : 'Lire le grand final'}</span>
                    </span>
                    <span className="text-[11px] font-extrabold opacity-80 whitespace-nowrap">
                      (-1 énergie / page)
                    </span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="text-sm text-[#E2D9C5] leading-relaxed">
                  Valide toute l&apos;<strong>Étape 5 de l&apos;alphabet (Palais 2 : ن هـ و ي)</strong> dans l&apos;onglet Apprendre pour débloquer le grand final !
                </p>
                <div className="pt-1">
                  <button
                    type="button"
                    data-testid="ch7-go-learn"
                    onClick={() => onGoToLearn('prologue')}
                    className="min-h-[46px] px-5 py-2.5 rounded-2xl border border-[#2DD4BF]/55 bg-[#0F2C3D]/90 text-[#CCFBF1] font-bold text-sm inline-flex items-center gap-2 cursor-pointer hover:bg-[#134E4A]"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Aller à l&apos;Étape 5 (Palais 2)</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </section>
      </div>
    );
  }

  const renderArabicBubble = (bubble: ComicBubble) => {
    const showFrench = langueDorActive || Boolean(openTranslations[bubble.id]);
    const isThought = bubble.kind === 'thought';
    const alignRight =
      bubble.tailDirection === 'right' || bubble.tailDirection === 'bottom-right';

    return (
      <div
        className={`animate-comic-bubble relative max-w-[85%] sm:max-w-[72%] ${
          alignRight ? 'ml-auto' : 'mr-auto'
        }`}
      >
        <div
          className={`relative px-4 py-2.5 text-[#190D14] shadow-xl transition ${
            isThought
              ? 'rounded-[28px] bg-[#FAF7EE] border-2 border-dashed border-[#190D14]'
              : 'rounded-2xl bg-[#FFFDF7] border-2 border-[#190D14]'
          }`}
        >
          <button
            type="button"
            onClick={(e) => toggleBubbleTranslation(e, bubble.id)}
            aria-expanded={showFrench}
            aria-label={`Bulle arabe : ${bubble.transliteration}. Toucher pour ${
              showFrench ? 'masquer' : 'afficher'
            } la traduction française`}
            className="w-full text-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] rounded-xl"
          >
            <p className="font-arabic text-2xl sm:text-3xl leading-snug text-center" lang="ar">
              {bubble.arabic}
            </p>
            {state.showReadingHints && (
              <p className="mt-1 text-[11px] font-extrabold text-[#6E4514]">
                {bubble.transliteration}
              </p>
            )}
            {showFrench ? (
              <p className="mt-1.5 border-t border-[#190D14]/15 pt-1 text-center text-xs font-bold text-[#0F766E]">
                « {bubble.french} »
              </p>
            ) : (
              <p className="mt-0.5 text-center text-[10px] font-semibold text-[#7A6A58]">
                Toucher la bulle pour traduire
              </p>
            )}
          </button>

          <div className="mt-1.5 flex items-center justify-center">
            <button
              type="button"
              onClick={(e) => handlePlaySpeech(e, bubble.speechText)}
              aria-label={`Écouter ${bubble.transliteration}`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#190D14] text-[#F5C542] hover:bg-[#331B28] cursor-pointer shrink-0"
            >
              <SpeakerIcon speechText={bubble.speechText} className="w-4 h-4" />
            </button>
          </div>

          {/* Bubble Tail pointing UP toward the speaker in the illustration */}
          {!isThought ? (
            <svg
              aria-hidden="true"
              viewBox="0 0 20 14"
              className={`absolute -top-3 h-3.5 w-5 ${
                alignRight ? 'right-8 scale-x-[-1]' : 'left-8'
              }`}
            >
              <path d="M2 14 L10 1 L18 14 Z" fill="#FFFDF7" stroke="#190D14" strokeWidth="2.4" />
              <line x1="2" y1="14" x2="18" y2="14" stroke="#FFFDF7" strokeWidth="3.5" />
            </svg>
          ) : (
            <div
              aria-hidden="true"
              className={`absolute -top-4 flex flex-col items-center gap-0.5 ${
                alignRight ? 'right-10' : 'left-10'
              }`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#FAF7EE] border border-[#190D14]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#FAF7EE] border-2 border-[#190D14]" />
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderReaderToolbar = (
    pageTitle: string,
    revealedCount: number,
    pagePanelCount: number,
    currentPageIndex: number,
    totalPages: number
  ) => (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#0D1234] border border-[#F5C542]/25 px-3.5 py-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setActiveChapter(null)}
            aria-label="Retour à la couverture"
            className="h-8 w-8 shrink-0 rounded-xl border border-[#F5C542]/30 bg-[#141842] text-[#FDE68A] inline-flex items-center justify-center hover:bg-[#1D2258] cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-[#2DD4BF] truncate">{pageTitle}</p>
            <p className="text-xs font-extrabold text-[#FDE68A] tabular-nums">
              Cases {revealedCount}/{pagePanelCount} · Page {currentPageIndex + 1}/{totalPages}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <JokerPowerBar
            state={state}
            availableIds={['reading', 'translation']}
            activeIds={{
              reading: state.showReadingHints,
              translation: langueDorActive,
            }}
            onUseJoker={handleStoryJoker}
            compact
          />
          <button
            type="button"
            onClick={onToggleReadingHints}
            aria-label={state.showReadingHints ? 'Cacher la lecture latine' : 'Afficher la lecture latine'}
            className="min-h-[36px] px-2.5 rounded-xl border border-white/15 bg-[#141842] text-xs font-bold text-[#D6CEBA] inline-flex items-center gap-1 cursor-pointer"
          >
            {state.showReadingHints ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">
              {state.showReadingHints ? 'Cacher latin' : 'Voir latin'}
            </span>
          </button>
        </div>
      </div>

      {audioFailed && !audioWarningDismissed && (
        <div
          role="status"
          className="rounded-xl border border-[#FB923C]/40 bg-[#381C11]/85 px-3 py-1.5 text-[11px] text-[#FFEDD5] flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle className="w-3.5 h-3.5 text-[#FB923C] shrink-0" />
            <p>
              {speechStatus.errorMessage ||
                'Lecture audio indisponible. Touche une bulle pour lire la traduction.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAudioWarningDismissed(true)}
            aria-label="Masquer le message audio"
            className="h-6 w-6 shrink-0 rounded-lg text-[#FFEDD5]/80 hover:text-white hover:bg-white/10 inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </>
  );

  // ============================================================================
  // Chapter 2 Interactive Comic Reader
  // ============================================================================
  if (activeChapter === 'aladin_2') {
    const pageDef = CHAPTER_2_PAGES[comic2.currentPage];
    const revealedCount = comic2.revealedCountByPage[comic2.currentPage] ?? 1;
    const visiblePanelIds = pageDef.panelIds.slice(0, revealedCount);
    const advanceStatus = canAdvanceChapter2Page(comic2);

    const renderCh2Panel = (panelId: string) => {
      const def = chapter2Panels[panelId];

      // Choice panels (Case 3 & Case 7)
      if (def.choices && def.choicePrompt) {
        const selectedChoice = panelId === 'c2_p3' ? comic2.nameChoice : comic2.motherChoice;
        const chosenOption = def.choices.find((c) => c.id === selectedChoice);
        const isCorrectPicked = Boolean(chosenOption?.isCorrect);

        return (
          <div className="bg-[#120E28]">
            <ComicPanelArtwork
              panelId={panelId}
              hero={state.hero}
              equippedItems={state.equippedShopItems}
            />
            <div className="p-3.5 sm:p-4 space-y-3 border-t border-[#F5C542]/35 bg-gradient-to-b from-[#13102B] to-[#0B0D22]">
              <div className="flex items-center gap-3.5 rounded-2xl bg-[#090D24]/75 border border-[#F5C542]/25 p-2.5 sm:p-3">
                <HeroPortrait
                  avatarId={state.hero.avatarId}
                  className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 border-2 border-[#F5C542]/80 shadow-[0_0_16px_rgba(245,197,66,0.28)]"
                />
                <div className="flex-1 min-w-0 space-y-1">
                  <p
                    data-testid={`choice-hero-name-${panelId}`}
                    className="text-sm sm:text-base font-extrabold text-[#2DD4BF] truncate"
                  >
                    {state.hero.name}
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-[#FDE68A] leading-snug">
                    {def.choicePrompt}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                {def.choices.map((ch) => {
                  const isChosen = selectedChoice === ch.id;
                  const isRightChosen = isChosen && ch.isCorrect;
                  const isWrongChosen = isChosen && !ch.isCorrect;

                  return (
                    <button
                      key={ch.id}
                      type="button"
                      data-testid={`ch2-choice-${panelId}-${ch.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (panelId === 'c2_p3') {
                          setComic2((prev) => applyChapter2NameChoice(prev, ch.id));
                        } else {
                          setComic2((prev) => applyChapter2MotherChoice(prev, ch.id));
                        }
                      }}
                      className={`min-h-[68px] w-full rounded-2xl border-2 px-4 py-3 text-center transition cursor-pointer shadow-md active:scale-[0.99] ${
                        isRightChosen
                          ? 'bg-[#D1FAE5] border-[#059669] text-[#064E3B]'
                          : isWrongChosen
                          ? 'bg-[#FEE2E2] border-[#DC2626] text-[#7F1D1D]'
                          : 'bg-[#FFFDF7] border-[#190D14] text-[#190D14] hover:bg-[#FEF3C7]'
                      }`}
                    >
                      <span
                        className="font-arabic text-2xl sm:text-3xl block leading-normal"
                        lang="ar"
                        dir="rtl"
                      >
                        {ch.arabic}
                      </span>
                      {state.showReadingHints && (
                        <span className="block text-xs font-bold opacity-80 mt-0.5">
                          {ch.id}) {ch.transliteration}
                        </span>
                      )}
                      {isChosen && (
                        <span className="block text-xs font-extrabold mt-1">
                          « {ch.french} »
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {chosenOption && !isCorrectPicked && chosenOption.retryHint && (
                <div
                  role="status"
                  className="rounded-xl border border-[#FB923C]/50 bg-[#3B1D14]/90 px-3.5 py-2.5 text-xs font-semibold text-[#FFEDD5] text-center"
                >
                  {chosenOption.retryHint}
                </div>
              )}

              {chosenOption && isCorrectPicked && (
                <div
                  role="status"
                  className="rounded-xl border border-[#10B981]/50 bg-[#064E3B]/85 px-3.5 py-2.5 text-xs font-bold text-[#D1FAE5] flex items-center justify-center gap-2.5"
                >
                  <span>Bravo ! « {chosenOption.french} »</span>
                  <button
                    type="button"
                    onClick={(e) => handlePlaySpeech(e, chosenOption.speechText)}
                    aria-label={`Écouter ${chosenOption.transliteration}`}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#190D14] text-[#F5C542] cursor-pointer shrink-0"
                  >
                    <SpeakerIcon speechText={chosenOption.speechText} className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      }

      // Case 9 Finale & Reward
      if (panelId === 'c2_p9') {
        return (
          <div className="relative">
            {def.narration && (
              <div className="p-2.5 sm:p-3 bg-[#100B22]/95 border-b border-[#F5C542]/35">
                <div className="parchment-card rounded-xl px-3.5 py-2 border border-[#9A6C22]/75 flex items-center gap-2.5">
                  <SheherazadePortrait className="w-9 h-9 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#8C5A14]">
                      Shéhérazade · Fin & Récompense
                    </p>
                    <p className="text-xs sm:text-sm font-bold text-[#2A190E] leading-snug">
                      {def.narration}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <ComicPanelArtwork
              panelId={panelId}
              hero={state.hero}
              equippedItems={state.equippedShopItems}
            />

            <div className="px-3 pb-4 pt-4 bg-[#120D24]/95 border-t border-[#F5C542]/25 space-y-3.5">
              {def.bubble && renderArabicBubble(def.bubble)}

              <div
                data-testid="ch2-reward-card"
                className="rounded-2xl border-2 border-[#F5C542]/65 bg-gradient-to-br from-[#1C163B] to-[#0D1A32] p-4 space-y-3 text-center shadow-lg"
              >
                <div className="flex flex-wrap items-center justify-center gap-2 text-sm font-extrabold text-[#FDE68A]">
                  <GameIcon name="coin" className="w-6 h-6" />
                  <span>
                    +{CHAPTER_2_REWARD_COINS} pièces d&apos;or{' '}
                    {ch2AlreadyDone && !comic2.chapterCompleted ? '(déjà récupérées)' : 'gagnées !'}
                  </span>
                </div>

                <div className="rounded-xl border border-[#2DD4BF]/40 bg-[#0A2530]/80 px-3.5 py-2.5 flex items-center justify-between gap-3">
                  <div className="text-left min-w-0">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#5EEAD4] inline-flex items-center gap-1">
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>{CHAPTER_2_FAMILY_KEYWORD.title}</span>
                    </p>
                    <p className="font-arabic text-2xl text-[#FFF7E2] leading-snug mt-0.5" lang="ar">
                      {CHAPTER_2_FAMILY_KEYWORD.arabic}
                    </p>
                    <p className="text-xs font-bold text-[#CCFBF1]">
                      {CHAPTER_2_FAMILY_KEYWORD.transliteration} — {CHAPTER_2_FAMILY_KEYWORD.french}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => handlePlaySpeech(e, 'أَبِي وَ أُمِّي')}
                    aria-label="Écouter le mot-clé de la famille"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#190D14] text-[#F5C542] hover:bg-[#331B28] cursor-pointer shrink-0 border border-[#F5C542]/45"
                  >
                    <SpeakerIcon speechText="أَبِي وَ أُمِّي" className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      }

      // Standard Panels (Cases 1, 2, 4, 5, 6, 8)
      return (
        <div className="relative">
          {def.narration && (
            <div className="p-2.5 sm:p-3 bg-[#100B22]/95 border-b border-[#F5C542]/35">
              <div className="parchment-card rounded-xl px-3.5 py-2 border border-[#9A6C22]/75 flex items-center gap-2.5">
                <SheherazadePortrait className="w-9 h-9 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#8C5A14]">
                    Shéhérazade
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-[#2A190E] leading-snug">
                    {def.narration}
                  </p>
                </div>
              </div>
            </div>
          )}

          <ComicPanelArtwork
            panelId={panelId}
            hero={state.hero}
            equippedItems={state.equippedShopItems}
          />

          {def.bubble && (
            <div className="px-3 pb-3.5 pt-4 bg-[#120D24]/92 border-t border-[#F5C542]/20">
              {renderArabicBubble(def.bubble)}
            </div>
          )}
        </div>
      );
    };

    return (
      <div className="space-y-4 max-w-xl mx-auto">
        {renderReaderToolbar(
          `Chapitre 2 · ${pageDef.title}`,
          revealedCount,
          pageDef.panelIds.length,
          comic2.currentPage,
          CHAPTER_2_PAGES.length
        )}

        <div
          onClick={() => {
            if (advanceStatus.canRevealNextPanel) {
              handleRevealNextCh2();
            }
          }}
          className="space-y-4 rounded-3xl bg-[#050713] p-2.5 sm:p-3.5 border border-[#F5C542]/15"
        >
          {visiblePanelIds.map((pid) => (
            <article
              key={pid}
              data-testid={`comic-panel-${pid}`}
              className="animate-comic-panel overflow-hidden rounded-2xl border-2 border-[#F5C542]/75 shadow-[0_14px_34px_rgba(3,5,18,0.75)] bg-[#0C0F26]"
            >
              {renderCh2Panel(pid)}
            </article>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
          <button
            type="button"
            disabled={comic2.currentPage === 0}
            onClick={handleGoPrevPageCh2}
            className="min-h-[46px] px-4 py-2 rounded-2xl border border-[#F5C542]/30 bg-[#12163D] text-xs sm:text-sm font-bold text-[#E2D9C5] inline-flex items-center gap-1.5 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Page précédente</span>
          </button>

          {advanceStatus.canRevealNextPanel ? (
            <button
              type="button"
              onClick={handleRevealNextCh2}
              className="min-h-[46px] flex-1 px-6 py-2.5 rounded-2xl gold-cta font-display font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Suite</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : advanceStatus.canGoNextPage ? (
            <button
              type="button"
              onClick={handleGoNextPageCh2}
              className="min-h-[46px] flex-1 px-6 py-2.5 rounded-2xl gold-cta font-display font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>
                Page suivante{' '}
                {comic2.unlockedPages.includes(comic2.currentPage + 1) ? '' : '(-1 énergie)'}
              </span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : advanceStatus.blockedByChoicePanel ? (
            <div className="flex-1 text-center text-xs font-bold text-[#FDE68A] px-3">
              Choisis la bonne réponse en arabe ci-dessus pour continuer !
            </div>
          ) : (
            <div className="flex flex-1 flex-wrap gap-2 justify-end">
              <button
                type="button"
                onClick={() => setActiveChapter(null)}
                className="min-h-[46px] px-5 py-2.5 rounded-2xl gold-cta font-display font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retour aux chapitres</span>
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ============================================================================
  // Chapter 3 Interactive Comic Reader
  // ============================================================================
  if (activeChapter === 'aladin_3') {
    const pageDef = CHAPTER_3_PAGES[comic3.currentPage];
    const revealedCount = comic3.revealedCountByPage[comic3.currentPage] ?? 1;
    const visiblePanelIds = pageDef.panelIds.slice(0, revealedCount);
    const advanceStatus = canAdvanceChapter3Page(comic3);

    const renderCh3Panel = (panelId: string) => {
      const def = CHAPTER_3_PANELS[panelId];

      // Choice panels (Case 3 & Case 7)
      if (def.choices && def.choicePrompt) {
        const selectedChoice = panelId === 'c3_p3' ? comic3.whereChoice : comic3.exitChoice;
        const chosenOption = def.choices.find((c) => c.id === selectedChoice);
        const isCorrectPicked = Boolean(chosenOption?.isCorrect);

        return (
          <div className="bg-[#120E28]">
            <ComicPanelArtwork
              panelId={panelId}
              hero={state.hero}
              equippedItems={state.equippedShopItems}
            />
            <div className="p-3.5 sm:p-4 space-y-3 border-t border-[#F5C542]/35 bg-gradient-to-b from-[#13102B] to-[#0B0D22]">
              <div className="flex items-center gap-3.5 rounded-2xl bg-[#090D24]/75 border border-[#F5C542]/25 p-2.5 sm:p-3">
                <HeroPortrait
                  avatarId={state.hero.avatarId}
                  className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 border-2 border-[#F5C542]/80 shadow-[0_0_16px_rgba(245,197,66,0.28)]"
                />
                <div className="flex-1 min-w-0 space-y-1">
                  <p
                    data-testid={`choice-hero-name-${panelId}`}
                    className="text-sm sm:text-base font-extrabold text-[#2DD4BF] truncate"
                  >
                    {state.hero.name}
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-[#FDE68A] leading-snug">
                    {def.choicePrompt}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                {def.choices.map((ch) => {
                  const isChosen = selectedChoice === ch.id;
                  const isRightChosen = isChosen && ch.isCorrect;
                  const isWrongChosen = isChosen && !ch.isCorrect;

                  return (
                    <button
                      key={ch.id}
                      type="button"
                      data-testid={`ch3-choice-${panelId}-${ch.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (panelId === 'c3_p3') {
                          setComic3((prev) => applyChapter3WhereChoice(prev, ch.id));
                        } else {
                          setComic3((prev) => applyChapter3ExitChoice(prev, ch.id));
                        }
                      }}
                      className={`min-h-[68px] w-full rounded-2xl border-2 px-4 py-3 text-center transition cursor-pointer shadow-md active:scale-[0.99] ${
                        isRightChosen
                          ? 'bg-[#D1FAE5] border-[#059669] text-[#064E3B]'
                          : isWrongChosen
                          ? 'bg-[#FEE2E2] border-[#DC2626] text-[#7F1D1D]'
                          : 'bg-[#FFFDF7] border-[#190D14] text-[#190D14] hover:bg-[#FEF3C7]'
                      }`}
                    >
                      <span
                        className="font-arabic text-2xl sm:text-3xl block leading-normal"
                        lang="ar"
                        dir="rtl"
                      >
                        {ch.arabic}
                      </span>
                      {state.showReadingHints && (
                        <span className="block text-xs font-bold opacity-80 mt-0.5">
                          {ch.id}) {ch.transliteration}
                        </span>
                      )}
                      {isChosen && (
                        <span className="block text-xs font-extrabold mt-1">
                          « {ch.french} »
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {chosenOption && !isCorrectPicked && chosenOption.retryHint && (
                <div
                  role="status"
                  className="rounded-xl border border-[#FB923C]/50 bg-[#3B1D14]/90 px-3.5 py-2.5 text-xs font-semibold text-[#FFEDD5] text-center"
                >
                  {chosenOption.retryHint}
                </div>
              )}

              {chosenOption && isCorrectPicked && (
                <div
                  role="status"
                  className="rounded-xl border border-[#10B981]/50 bg-[#064E3B]/85 px-3.5 py-2.5 text-xs font-bold text-[#D1FAE5] flex items-center justify-center gap-2.5"
                >
                  <span>Bravo ! « {chosenOption.french} »</span>
                  <button
                    type="button"
                    onClick={(e) => handlePlaySpeech(e, chosenOption.speechText)}
                    aria-label={`Écouter ${chosenOption.transliteration}`}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#190D14] text-[#F5C542] cursor-pointer shrink-0"
                  >
                    <SpeakerIcon speechText={chosenOption.speechText} className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      }

      // Case 9 Finale & Reward
      if (panelId === 'c3_p9') {
        return (
          <div className="relative">
            {def.narration && (
              <div className="p-2.5 sm:p-3 bg-[#100B22]/95 border-b border-[#F5C542]/35">
                <div className="parchment-card rounded-xl px-3.5 py-2 border border-[#9A6C22]/75 flex items-center gap-2.5">
                  <SheherazadePortrait className="w-9 h-9 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#8C5A14]">
                      Shéhérazade · Fin & Récompense
                    </p>
                    <p className="text-xs sm:text-sm font-bold text-[#2A190E] leading-snug">
                      {def.narration}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <ComicPanelArtwork
              panelId={panelId}
              hero={state.hero}
              equippedItems={state.equippedShopItems}
            />

            <div className="px-3 pb-4 pt-4 bg-[#120D24]/95 border-t border-[#F5C542]/25 space-y-3.5">
              <div
                data-testid="ch3-reward-card"
                className="rounded-2xl border-2 border-[#F5C542]/65 bg-gradient-to-br from-[#1C163B] to-[#0D1A32] p-4 space-y-3 text-center shadow-lg"
              >
                <div className="flex flex-wrap items-center justify-center gap-2 text-sm font-extrabold text-[#FDE68A]">
                  <GameIcon name="coin" className="w-6 h-6" />
                  <span>
                    +{CHAPTER_3_REWARD_COINS} pièces d&apos;or{' '}
                    {ch3AlreadyDone && !comic3.chapterCompleted ? '(déjà récupérées)' : 'gagnées !'}
                  </span>
                </div>

                <div className="rounded-xl border border-[#F5C542]/40 bg-[#1B1330]/85 px-3.5 py-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0 text-left">
                    <div className="h-12 w-12 rounded-xl bg-[#F5C542]/15 border border-[#F5C542]/45 flex items-center justify-center shrink-0">
                      <GameIcon name="lamp" className="w-8 h-8" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#FDE68A] inline-flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{CHAPTER_3_LAMP_REWARD.title}</span>
                      </p>
                      <p className="font-arabic text-2xl text-[#FFF7E2] leading-snug mt-0.5" lang="ar">
                        {CHAPTER_3_LAMP_REWARD.arabic}
                      </p>
                      <p className="text-xs font-bold text-[#FDE68A]/90">
                        {CHAPTER_3_LAMP_REWARD.transliteration} — {CHAPTER_3_LAMP_REWARD.french}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => handlePlaySpeech(e, CHAPTER_3_LAMP_REWARD.arabic)}
                    aria-label="Écouter la lampe mystérieuse"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#190D14] text-[#F5C542] hover:bg-[#331B28] cursor-pointer shrink-0 border border-[#F5C542]/45"
                  >
                    <SpeakerIcon speechText={CHAPTER_3_LAMP_REWARD.arabic} className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      }

      // Standard Panels (Cases 1, 2, 4, 5, 6, 8)
      return (
        <div className="relative">
          {def.narration && (
            <div className="p-2.5 sm:p-3 bg-[#100B22]/95 border-b border-[#F5C542]/35">
              <div className="parchment-card rounded-xl px-3.5 py-2 border border-[#9A6C22]/75 flex items-center gap-2.5">
                <SheherazadePortrait className="w-9 h-9 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#8C5A14]">
                    Shéhérazade
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-[#2A190E] leading-snug">
                    {def.narration}
                  </p>
                </div>
              </div>
            </div>
          )}

          <ComicPanelArtwork
            panelId={panelId}
            hero={state.hero}
            equippedItems={state.equippedShopItems}
          />

          {def.bubble && (
            <div className="px-3 pb-3.5 pt-4 bg-[#120D24]/92 border-t border-[#F5C542]/20">
              {renderArabicBubble(def.bubble)}
            </div>
          )}
        </div>
      );
    };

    return (
      <div className="space-y-4 max-w-xl mx-auto">
        {renderReaderToolbar(
          `Chapitre 3 · ${pageDef.title}`,
          revealedCount,
          pageDef.panelIds.length,
          comic3.currentPage,
          CHAPTER_3_PAGES.length
        )}

        <div
          onClick={() => {
            if (advanceStatus.canRevealNextPanel) {
              handleRevealNextCh3();
            }
          }}
          className="space-y-4 rounded-3xl bg-[#050713] p-2.5 sm:p-3.5 border border-[#F5C542]/15"
        >
          {visiblePanelIds.map((pid) => (
            <article
              key={pid}
              data-testid={`comic-panel-${pid}`}
              className="animate-comic-panel overflow-hidden rounded-2xl border-2 border-[#F5C542]/75 shadow-[0_14px_34px_rgba(3,5,18,0.75)] bg-[#0C0F26]"
            >
              {renderCh3Panel(pid)}
            </article>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
          <button
            type="button"
            disabled={comic3.currentPage === 0}
            onClick={handleGoPrevPageCh3}
            className="min-h-[46px] px-4 py-2 rounded-2xl border border-[#F5C542]/30 bg-[#12163D] text-xs sm:text-sm font-bold text-[#E2D9C5] inline-flex items-center gap-1.5 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Page précédente</span>
          </button>

          {advanceStatus.canRevealNextPanel ? (
            <button
              type="button"
              onClick={handleRevealNextCh3}
              className="min-h-[46px] flex-1 px-6 py-2.5 rounded-2xl gold-cta font-display font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Suite</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : advanceStatus.canGoNextPage ? (
            <button
              type="button"
              onClick={handleGoNextPageCh3}
              className="min-h-[46px] flex-1 px-6 py-2.5 rounded-2xl gold-cta font-display font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>
                Page suivante{' '}
                {comic3.unlockedPages.includes(comic3.currentPage + 1) ? '' : '(-1 énergie)'}
              </span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : advanceStatus.blockedByChoicePanel ? (
            <div className="flex-1 text-center text-xs font-bold text-[#FDE68A] px-3">
              Choisis la bonne réponse en arabe ci-dessus pour continuer !
            </div>
          ) : (
            <div className="flex flex-1 flex-wrap gap-2 justify-end">
              <button
                type="button"
                onClick={() => setActiveChapter(null)}
                className="min-h-[46px] px-5 py-2.5 rounded-2xl gold-cta font-display font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retour aux chapitres</span>
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ============================================================================
  // Chapter 4 Interactive Comic Reader
  // ============================================================================
  if (activeChapter === 'aladin_4') {
    const pageDef = CHAPTER_4_PAGES[comic4.currentPage];
    const revealedCount = comic4.revealedCountByPage[comic4.currentPage] ?? 1;
    const visiblePanelIds = pageDef.panelIds.slice(0, revealedCount);
    const advanceStatus = canAdvanceChapter4Page(comic4);

    const renderCh4Panel = (panelId: string) => {
      const def = CHAPTER_4_PANELS[panelId];

      // Choice panels (Case 4 & Case 7)
      if (def.choices && def.choicePrompt) {
        const selectedChoice = panelId === 'c4_p4' ? comic4.foodChoice : comic4.exitChoice;
        const chosenOption = def.choices.find((c) => c.id === selectedChoice);
        const isCorrectPicked = Boolean(chosenOption?.isCorrect);

        return (
          <div className="bg-[#120E28]">
            <ComicPanelArtwork
              panelId={panelId}
              hero={state.hero}
              equippedItems={state.equippedShopItems}
            />
            <div className="p-3.5 sm:p-4 space-y-3 border-t border-[#F5C542]/35 bg-gradient-to-b from-[#13102B] to-[#0B0D22]">
              <div className="flex items-center gap-3.5 rounded-2xl bg-[#090D24]/75 border border-[#F5C542]/25 p-2.5 sm:p-3">
                <HeroPortrait
                  avatarId={state.hero.avatarId}
                  className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 border-2 border-[#F5C542]/80 shadow-[0_0_16px_rgba(245,197,66,0.28)]"
                />
                <div className="flex-1 min-w-0 space-y-1">
                  <p
                    data-testid={`choice-hero-name-${panelId}`}
                    className="text-sm sm:text-base font-extrabold text-[#2DD4BF] truncate"
                  >
                    {state.hero.name}
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-[#FDE68A] leading-snug">
                    {def.choicePrompt}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                {def.choices.map((ch) => {
                  const isChosen = selectedChoice === ch.id;
                  const isRightChosen = isChosen && ch.isCorrect;
                  const isWrongChosen = isChosen && !ch.isCorrect;

                  return (
                    <button
                      key={ch.id}
                      type="button"
                      data-testid={`ch4-choice-${panelId}-${ch.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (panelId === 'c4_p4') {
                          setComic4((prev) => applyChapter4FoodChoice(prev, ch.id));
                        } else {
                          setComic4((prev) => applyChapter4ExitChoice(prev, ch.id));
                        }
                      }}
                      className={`min-h-[68px] w-full rounded-2xl border-2 px-4 py-3 text-center transition cursor-pointer shadow-md active:scale-[0.99] ${
                        isRightChosen
                          ? 'bg-[#D1FAE5] border-[#059669] text-[#064E3B]'
                          : isWrongChosen
                          ? 'bg-[#FEE2E2] border-[#DC2626] text-[#7F1D1D]'
                          : 'bg-[#FFFDF7] border-[#190D14] text-[#190D14] hover:bg-[#FEF3C7]'
                      }`}
                    >
                      <span
                        className="font-arabic text-2xl sm:text-3xl block leading-normal"
                        lang="ar"
                        dir="rtl"
                      >
                        {ch.arabic}
                      </span>
                      {state.showReadingHints && (
                        <span className="block text-xs font-bold opacity-80 mt-0.5">
                          {ch.id}) {ch.transliteration}
                        </span>
                      )}
                      {isChosen && (
                        <span className="block text-xs font-extrabold mt-1">
                          « {ch.french} »
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {chosenOption && !isCorrectPicked && chosenOption.retryHint && (
                <div
                  role="status"
                  className="rounded-xl border border-[#FB923C]/50 bg-[#3B1D14]/90 px-3.5 py-2.5 text-xs font-semibold text-[#FFEDD5] text-center"
                >
                  {chosenOption.retryHint}
                </div>
              )}

              {chosenOption && isCorrectPicked && (
                <div
                  role="status"
                  className="rounded-xl border border-[#10B981]/50 bg-[#064E3B]/85 px-3.5 py-2.5 text-xs font-bold text-[#D1FAE5] flex items-center justify-center gap-2.5"
                >
                  <span>Bravo ! « {chosenOption.french} »</span>
                  <button
                    type="button"
                    onClick={(e) => handlePlaySpeech(e, chosenOption.speechText)}
                    aria-label={`Écouter ${chosenOption.transliteration}`}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#190D14] text-[#F5C542] cursor-pointer shrink-0"
                  >
                    <SpeakerIcon speechText={chosenOption.speechText} className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      }

      // Case 9 Finale & Reward
      if (panelId === 'c4_p9') {
        return (
          <div className="relative">
            {def.narration && (
              <div className="p-2.5 sm:p-3 bg-[#100B22]/95 border-b border-[#F5C542]/35">
                <div className="parchment-card rounded-xl px-3.5 py-2 border border-[#9A6C22]/75 flex items-center gap-2.5">
                  <SheherazadePortrait className="w-9 h-9 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#8C5A14]">
                      Shéhérazade · Fin & Récompense
                    </p>
                    <p className="text-xs sm:text-sm font-bold text-[#2A190E] leading-snug">
                      {def.narration}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <ComicPanelArtwork
              panelId={panelId}
              hero={state.hero}
              equippedItems={state.equippedShopItems}
            />

            <div className="px-3 pb-4 pt-4 bg-[#120D24]/95 border-t border-[#F5C542]/25 space-y-3.5">
              <div
                data-testid="ch4-reward-card"
                className="rounded-2xl border-2 border-[#F5C542]/65 bg-gradient-to-br from-[#1C163B] to-[#0D1A32] p-4 space-y-3 text-center shadow-lg"
              >
                <div className="flex flex-wrap items-center justify-center gap-2 text-base font-extrabold text-[#FDE68A]">
                  <GameIcon name="coin" className="w-7 h-7" />
                  <span>
                    +{CHAPTER_4_REWARD_COINS} pièces d&apos;or{' '}
                    {ch4AlreadyDone && !comic4.chapterCompleted ? '(déjà récupérées)' : 'gagnées !'}
                  </span>
                </div>
                <p className="text-xs font-semibold text-[#E2D9C5]">
                  Tu es libre sous les étoiles du désert avec le coffre d&apos;or et la lampe magique !
                </p>
              </div>
            </div>
          </div>
        );
      }

      // Standard Panels (Cases 1, 2, 3, 5, 6, 8)
      return (
        <div className="relative">
          {def.narration && (
            <div className="p-2.5 sm:p-3 bg-[#100B22]/95 border-b border-[#F5C542]/35">
              <div className="parchment-card rounded-xl px-3.5 py-2 border border-[#9A6C22]/75 flex items-center gap-2.5">
                <SheherazadePortrait className="w-9 h-9 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#8C5A14]">
                    Shéhérazade
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-[#2A190E] leading-snug">
                    {def.narration}
                  </p>
                </div>
              </div>
            </div>
          )}

          <ComicPanelArtwork
            panelId={panelId}
            hero={state.hero}
            equippedItems={state.equippedShopItems}
          />

          {def.bubble && (
            <div className="px-3 pb-3.5 pt-4 bg-[#120D24]/92 border-t border-[#F5C542]/20">
              {renderArabicBubble(def.bubble)}
            </div>
          )}
        </div>
      );
    };

    return (
      <div className="space-y-4 max-w-xl mx-auto">
        {renderReaderToolbar(
          `Chapitre 4 · ${pageDef.title}`,
          revealedCount,
          pageDef.panelIds.length,
          comic4.currentPage,
          CHAPTER_4_PAGES.length
        )}

        <div
          onClick={() => {
            if (advanceStatus.canRevealNextPanel) {
              handleRevealNextCh4();
            }
          }}
          className="space-y-4 rounded-3xl bg-[#050713] p-2.5 sm:p-3.5 border border-[#F5C542]/15"
        >
          {visiblePanelIds.map((pid) => (
            <article
              key={pid}
              data-testid={`comic-panel-${pid}`}
              className="animate-comic-panel overflow-hidden rounded-2xl border-2 border-[#F5C542]/75 shadow-[0_14px_34px_rgba(3,5,18,0.75)] bg-[#0C0F26]"
            >
              {renderCh4Panel(pid)}
            </article>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
          <button
            type="button"
            disabled={comic4.currentPage === 0}
            onClick={handleGoPrevPageCh4}
            className="min-h-[46px] px-4 py-2 rounded-2xl border border-[#F5C542]/30 bg-[#12163D] text-xs sm:text-sm font-bold text-[#E2D9C5] inline-flex items-center gap-1.5 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Page précédente</span>
          </button>

          {advanceStatus.canRevealNextPanel ? (
            <button
              type="button"
              onClick={handleRevealNextCh4}
              className="min-h-[46px] flex-1 px-6 py-2.5 rounded-2xl gold-cta font-display font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Suite</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : advanceStatus.canGoNextPage ? (
            <button
              type="button"
              onClick={handleGoNextPageCh4}
              className="min-h-[46px] flex-1 px-6 py-2.5 rounded-2xl gold-cta font-display font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>
                Page suivante{' '}
                {comic4.unlockedPages.includes(comic4.currentPage + 1) ? '' : '(-1 énergie)'}
              </span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : advanceStatus.blockedByChoicePanel ? (
            <div className="flex-1 text-center text-xs font-bold text-[#FDE68A] px-3">
              Choisis la bonne réponse en arabe ci-dessus pour continuer !
            </div>
          ) : (
            <div className="flex flex-1 flex-wrap gap-2 justify-end">
              <button
                type="button"
                onClick={() => setActiveChapter(null)}
                className="min-h-[46px] px-5 py-2.5 rounded-2xl gold-cta font-display font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retour aux chapitres</span>
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ============================================================================
  // Chapter 5 Interactive Comic Reader
  // ============================================================================
  if (activeChapter === 'aladin_5') {
    const pageDef = CHAPTER_5_PAGES[comic5.currentPage];
    const revealedCount = comic5.revealedCountByPage[comic5.currentPage] ?? 1;
    const visiblePanelIds = pageDef.panelIds.slice(0, revealedCount);
    const advanceStatus = canAdvanceChapter5Page(comic5);

    const renderCh5Panel = (panelId: string) => {
      const def = CHAPTER_5_PANELS[panelId];

      // Choice panels (Case 3 & Case 6)
      if (def.choices && def.choicePrompt) {
        const selectedChoice = panelId === 'c5_p3' ? comic5.princessChoice : comic5.palaceChoice;
        const chosenOption = def.choices.find((c) => c.id === selectedChoice);
        const isCorrectPicked = Boolean(chosenOption?.isCorrect);

        return (
          <div className="bg-[#120E28]">
            <ComicPanelArtwork
              panelId={panelId}
              hero={state.hero}
              equippedItems={state.equippedShopItems}
            />
            <div className="p-3.5 sm:p-4 space-y-3 border-t border-[#F5C542]/35 bg-gradient-to-b from-[#13102B] to-[#0B0D22]">
              <div className="flex items-center gap-3.5 rounded-2xl bg-[#090D24]/75 border border-[#F5C542]/25 p-2.5 sm:p-3">
                <HeroPortrait
                  avatarId={state.hero.avatarId}
                  className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 border-2 border-[#F5C542]/80 shadow-[0_0_16px_rgba(245,197,66,0.28)]"
                />
                <div className="flex-1 min-w-0 space-y-1">
                  <p
                    data-testid={`choice-hero-name-${panelId}`}
                    className="text-sm sm:text-base font-extrabold text-[#2DD4BF] truncate"
                  >
                    {state.hero.name}
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-[#FDE68A] leading-snug">
                    {def.choicePrompt}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                {def.choices.map((ch) => {
                  const isChosen = selectedChoice === ch.id;
                  const isRightChosen = isChosen && ch.isCorrect;
                  const isWrongChosen = isChosen && !ch.isCorrect;

                  return (
                    <button
                      key={ch.id}
                      type="button"
                      data-testid={`ch5-choice-${panelId}-${ch.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (panelId === 'c5_p3') {
                          setComic5((prev) => applyChapter5PrincessChoice(prev, ch.id));
                        } else {
                          setComic5((prev) => applyChapter5PalaceChoice(prev, ch.id));
                        }
                      }}
                      className={`min-h-[68px] w-full rounded-2xl border-2 px-4 py-3 text-center transition cursor-pointer shadow-md active:scale-[0.99] ${
                        isRightChosen
                          ? 'bg-[#D1FAE5] border-[#059669] text-[#064E3B]'
                          : isWrongChosen
                          ? 'bg-[#FEE2E2] border-[#DC2626] text-[#7F1D1D]'
                          : 'bg-[#FFFDF7] border-[#190D14] text-[#190D14] hover:bg-[#FEF3C7]'
                      }`}
                    >
                      <span
                        className="font-arabic text-2xl sm:text-3xl block leading-normal"
                        lang="ar"
                        dir="rtl"
                      >
                        {ch.arabic}
                      </span>
                      {state.showReadingHints && (
                        <span className="block text-xs font-bold opacity-80 mt-0.5">
                          {ch.id}) {ch.transliteration}
                        </span>
                      )}
                      {isChosen && (
                        <span className="block text-xs font-extrabold mt-1">
                          « {ch.french} »
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {chosenOption && !isCorrectPicked && chosenOption.retryHint && (
                <div
                  role="status"
                  className="rounded-xl border border-[#FB923C]/50 bg-[#3B1D14]/90 px-3.5 py-2.5 text-xs font-semibold text-[#FFEDD5] text-center"
                >
                  {chosenOption.retryHint}
                </div>
              )}

              {chosenOption && isCorrectPicked && (
                <div
                  role="status"
                  className="rounded-xl border border-[#10B981]/50 bg-[#064E3B]/85 px-3.5 py-2.5 text-xs font-bold text-[#D1FAE5] flex items-center justify-center gap-2.5"
                >
                  <span>Bravo ! « {chosenOption.french} »</span>
                  <button
                    type="button"
                    onClick={(e) => handlePlaySpeech(e, chosenOption.speechText)}
                    aria-label={`Écouter ${chosenOption.transliteration}`}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#190D14] text-[#F5C542] cursor-pointer shrink-0"
                  >
                    <SpeakerIcon speechText={chosenOption.speechText} className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      }

      // Case 9 Finale & Rewards (+25 pièces d'or + Sceau Royal)
      if (panelId === 'c5_p9') {
        return (
          <div className="relative">
            {def.narration && (
              <div className="p-2.5 sm:p-3 bg-[#100B22]/95 border-b border-[#F5C542]/35">
                <div className="parchment-card rounded-xl px-3.5 py-2 border border-[#9A6C22]/75 flex items-center gap-2.5">
                  <SheherazadePortrait className="w-9 h-9 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#8C5A14]">
                      Shéhérazade · Fin & Récompense
                    </p>
                    <p className="text-xs sm:text-sm font-bold text-[#2A190E] leading-snug">
                      {def.narration}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <ComicPanelArtwork
              panelId={panelId}
              hero={state.hero}
              equippedItems={state.equippedShopItems}
            />

            <div className="px-3 pb-4 pt-4 bg-[#120D24]/95 border-t border-[#F5C542]/25 space-y-3.5">
              <div
                data-testid="ch5-reward-card"
                className="rounded-2xl border-2 border-[#F5C542]/65 bg-gradient-to-br from-[#1C163B] to-[#0D1A32] p-4 space-y-3 text-center shadow-lg"
              >
                <div className="flex flex-wrap items-center justify-center gap-2 text-base font-extrabold text-[#FDE68A]">
                  <GameIcon name="coin" className="w-7 h-7" />
                  <span>
                    +{CHAPTER_5_REWARD_COINS} pièces d&apos;or{' '}
                    {ch5AlreadyDone && !comic5.chapterCompleted ? '(déjà récupérées)' : 'gagnées !'}
                  </span>
                </div>

                <div className="rounded-xl border border-[#F5C542]/45 bg-[#0A1026]/85 px-4 py-3 flex items-center justify-center gap-3">
                  <GameIcon name="rank_sultan" className="w-8 h-8 shrink-0" />
                  <div className="text-left min-w-0">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#FDE68A]">
                      {CHAPTER_5_ROYAL_SEAL_REWARD.title}
                    </p>
                    <p
                      className="font-arabic text-xl text-white leading-relaxed mt-1.5 text-left"
                      lang="ar"
                    >
                      {CHAPTER_5_ROYAL_SEAL_REWARD.arabic}
                    </p>
                    <p className="text-xs text-[#E2D9C5]">
                      <span className="font-bold">{CHAPTER_5_ROYAL_SEAL_REWARD.transliteration}</span>{' '}
                      — {CHAPTER_5_ROYAL_SEAL_REWARD.french}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => handlePlaySpeech(e, CHAPTER_5_ROYAL_SEAL_REWARD.arabic)}
                    aria-label={`Écouter ${CHAPTER_5_ROYAL_SEAL_REWARD.transliteration}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#190D14] text-[#F5C542] border border-[#F5C542]/40 cursor-pointer shrink-0 ml-auto"
                  >
                    <SpeakerIcon speechText={CHAPTER_5_ROYAL_SEAL_REWARD.arabic} className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      }

      // Standard Panels (Cases 1, 2, 4, 5, 7, 8)
      return (
        <div className="relative">
          {def.narration && (
            <div className="p-2.5 sm:p-3 bg-[#100B22]/95 border-b border-[#F5C542]/35">
              <div className="parchment-card rounded-xl px-3.5 py-2 border border-[#9A6C22]/75 flex items-center gap-2.5">
                <SheherazadePortrait className="w-9 h-9 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#8C5A14]">
                    Shéhérazade
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-[#2A190E] leading-snug">
                    {def.narration}
                  </p>
                </div>
              </div>
            </div>
          )}

          <ComicPanelArtwork
            panelId={panelId}
            hero={state.hero}
            equippedItems={state.equippedShopItems}
          />

          {def.bubble && (
            <div className="px-3 pb-3.5 pt-4 bg-[#120D24]/92 border-t border-[#F5C542]/20">
              {renderArabicBubble(def.bubble)}
            </div>
          )}
        </div>
      );
    };

    return (
      <div className="space-y-4 max-w-xl mx-auto">
        {renderReaderToolbar(
          `Chapitre 5 · ${pageDef.title}`,
          revealedCount,
          pageDef.panelIds.length,
          comic5.currentPage,
          CHAPTER_5_PAGES.length
        )}

        <div
          onClick={() => {
            if (advanceStatus.canRevealNextPanel) {
              handleRevealNextCh5();
            }
          }}
          className="space-y-4 rounded-3xl bg-[#050713] p-2.5 sm:p-3.5 border border-[#F5C542]/15"
        >
          {visiblePanelIds.map((pid) => (
            <article
              key={pid}
              data-testid={`comic-panel-${pid}`}
              className="animate-comic-panel overflow-hidden rounded-2xl border-2 border-[#F5C542]/75 shadow-[0_14px_34px_rgba(3,5,18,0.75)] bg-[#0C0F26]"
            >
              {renderCh5Panel(pid)}
            </article>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
          <button
            type="button"
            disabled={comic5.currentPage === 0}
            onClick={handleGoPrevPageCh5}
            className="min-h-[46px] px-4 py-2 rounded-2xl border border-[#F5C542]/30 bg-[#12163D] text-xs sm:text-sm font-bold text-[#E2D9C5] inline-flex items-center gap-1.5 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Page précédente</span>
          </button>

          {advanceStatus.canRevealNextPanel ? (
            <button
              type="button"
              onClick={handleRevealNextCh5}
              className="min-h-[46px] flex-1 px-6 py-2.5 rounded-2xl gold-cta font-display font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Suite</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : advanceStatus.canGoNextPage ? (
            <button
              type="button"
              onClick={handleGoNextPageCh5}
              className="min-h-[46px] flex-1 px-6 py-2.5 rounded-2xl gold-cta font-display font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>
                Page suivante{' '}
                {comic5.unlockedPages.includes(comic5.currentPage + 1) ? '' : '(-1 énergie)'}
              </span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : advanceStatus.blockedByChoicePanel ? (
            <div className="flex-1 text-center text-xs font-bold text-[#FDE68A] px-3">
              Choisis la bonne réponse en arabe ci-dessus pour continuer !
            </div>
          ) : (
            <div className="flex flex-1 flex-wrap gap-2 justify-end">
              <button
                type="button"
                onClick={() => setActiveChapter(null)}
                className="min-h-[46px] px-5 py-2.5 rounded-2xl gold-cta font-display font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retour aux chapitres</span>
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ============================================================================
  // Chapter 6 Interactive Comic Reader
  // ============================================================================
  if (activeChapter === 'aladin_6') {
    const pageDef = CHAPTER_6_PAGES[comic6.currentPage];
    const revealedCount = comic6.revealedCountByPage[comic6.currentPage] ?? 1;
    const visiblePanelIds = pageDef.panelIds.slice(0, revealedCount);
    const advanceStatus = canAdvanceChapter6Page(comic6);

    const renderCh6Panel = (panelId: string) => {
      const def = CHAPTER_6_PANELS[panelId];

      // Choice panels (Case 7 & Case 8)
      if (def.choices && def.choicePrompt) {
        const selectedChoice = panelId === 'c6_p7' ? comic6.whereChoice : comic6.sorcererChoice;
        const chosenOption = def.choices.find((c) => c.id === selectedChoice);
        const isCorrectPicked = Boolean(chosenOption?.isCorrect);

        return (
          <div className="bg-[#120E28]">
            <ComicPanelArtwork
              panelId={panelId}
              hero={state.hero}
              equippedItems={state.equippedShopItems}
            />
            <div className="p-3.5 sm:p-4 space-y-3 border-t border-[#F5C542]/35 bg-gradient-to-b from-[#13102B] to-[#0B0D22]">
              <div className="flex items-center gap-3.5 rounded-2xl bg-[#090D24]/75 border border-[#F5C542]/25 p-2.5 sm:p-3">
                <HeroPortrait
                  avatarId={state.hero.avatarId}
                  className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 border-2 border-[#F5C542]/80 shadow-[0_0_16px_rgba(245,197,66,0.28)]"
                />
                <div className="flex-1 min-w-0 space-y-1">
                  <p
                    data-testid={`choice-hero-name-${panelId}`}
                    className="text-sm sm:text-base font-extrabold text-[#2DD4BF] truncate"
                  >
                    {state.hero.name}
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-[#FDE68A] leading-snug">
                    {def.choicePrompt}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                {def.choices.map((ch) => {
                  const isChosen = selectedChoice === ch.id;
                  const isRightChosen = isChosen && ch.isCorrect;
                  const isWrongChosen = isChosen && !ch.isCorrect;

                  return (
                    <button
                      key={ch.id}
                      type="button"
                      data-testid={`ch6-choice-${panelId}-${ch.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (panelId === 'c6_p7') {
                          setComic6((prev) => applyChapter6WhereChoice(prev, ch.id));
                        } else {
                          setComic6((prev) => applyChapter6SorcererChoice(prev, ch.id));
                        }
                      }}
                      className={`min-h-[68px] w-full rounded-2xl border-2 px-4 py-3 text-center transition cursor-pointer shadow-md active:scale-[0.99] ${
                        isRightChosen
                          ? 'bg-[#D1FAE5] border-[#059669] text-[#064E3B]'
                          : isWrongChosen
                          ? 'bg-[#FEE2E2] border-[#DC2626] text-[#7F1D1D]'
                          : 'bg-[#FFFDF7] border-[#190D14] text-[#190D14] hover:bg-[#FEF3C7]'
                      }`}
                    >
                      <span
                        className="font-arabic text-2xl sm:text-3xl block leading-normal"
                        lang="ar"
                        dir="rtl"
                      >
                        {ch.arabic}
                      </span>
                      {state.showReadingHints && (
                        <span className="block text-xs font-bold opacity-80 mt-0.5">
                          {ch.id}) {ch.transliteration}
                        </span>
                      )}
                      {isChosen && (
                        <span className="block text-xs font-extrabold mt-1">
                          « {ch.french} »
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {chosenOption && !isCorrectPicked && chosenOption.retryHint && (
                <div
                  role="status"
                  className="rounded-xl border border-[#FB923C]/50 bg-[#3B1D14]/90 px-3.5 py-2.5 text-xs font-semibold text-[#FFEDD5] text-center"
                >
                  {chosenOption.retryHint}
                </div>
              )}

              {chosenOption && isCorrectPicked && (
                <div
                  role="status"
                  className="rounded-xl border border-[#10B981]/50 bg-[#064E3B]/85 px-3.5 py-2.5 text-xs font-bold text-[#D1FAE5] flex items-center justify-center gap-2.5"
                >
                  <span>Bravo ! « {chosenOption.french} »</span>
                  <button
                    type="button"
                    onClick={(e) => handlePlaySpeech(e, chosenOption.speechText)}
                    aria-label={`Écouter ${chosenOption.transliteration}`}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#190D14] text-[#F5C542] cursor-pointer shrink-0"
                  >
                    <SpeakerIcon speechText={chosenOption.speechText} className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      }

      // Case 9 Finale & Reward (+25 pièces d'or)
      if (panelId === 'c6_p9') {
        return (
          <div className="relative">
            {def.narration && (
              <div className="p-2.5 sm:p-3 bg-[#100B22]/95 border-b border-[#F5C542]/35">
                <div className="parchment-card rounded-xl px-3.5 py-2 border border-[#9A6C22]/75 flex items-center gap-2.5">
                  <SheherazadePortrait className="w-9 h-9 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#8C5A14]">
                      Shéhérazade · Fin & Récompense
                    </p>
                    <p className="text-xs sm:text-sm font-bold text-[#2A190E] leading-snug">
                      {def.narration}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <ComicPanelArtwork
              panelId={panelId}
              hero={state.hero}
              equippedItems={state.equippedShopItems}
            />

            <div className="px-3 pb-4 pt-4 bg-[#120D24]/95 border-t border-[#F5C542]/25 space-y-3.5">
              <div
                data-testid="ch6-reward-card"
                className="rounded-2xl border-2 border-[#F5C542]/65 bg-gradient-to-br from-[#1C163B] to-[#0D1A32] p-4 space-y-2.5 text-center shadow-lg"
              >
                <div className="flex flex-wrap items-center justify-center gap-2 text-base font-extrabold text-[#FDE68A]">
                  <GameIcon name="coin" className="w-7 h-7" />
                  <span>
                    +{CHAPTER_6_REWARD_COINS} pièces d&apos;or{' '}
                    {ch6AlreadyDone && !comic6.chapterCompleted ? '(déjà récupérées)' : 'gagnées !'}
                  </span>
                </div>
                <p className="text-xs font-semibold text-[#E2D9C5]">
                  La piste magique brille sous la lune : en route pour sauver la princesse !
                </p>
              </div>
            </div>
          </div>
        );
      }

      // Standard Panels (Cases 1 to 6)
      return (
        <div className="relative">
          {def.narration && (
            <div className="p-2.5 sm:p-3 bg-[#100B22]/95 border-b border-[#F5C542]/35">
              <div className="parchment-card rounded-xl px-3.5 py-2 border border-[#9A6C22]/75 flex items-center gap-2.5">
                <SheherazadePortrait className="w-9 h-9 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#8C5A14]">
                    Shéhérazade
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-[#2A190E] leading-snug">
                    {def.narration}
                  </p>
                </div>
              </div>
            </div>
          )}

          <ComicPanelArtwork
            panelId={panelId}
            hero={state.hero}
            equippedItems={state.equippedShopItems}
          />

          {def.bubble && (
            <div className="px-3 pb-3.5 pt-4 bg-[#120D24]/92 border-t border-[#F5C542]/20">
              {renderArabicBubble(def.bubble)}
            </div>
          )}
        </div>
      );
    };

    return (
      <div className="space-y-4 max-w-xl mx-auto">
        {renderReaderToolbar(
          `Chapitre 6 · ${pageDef.title}`,
          revealedCount,
          pageDef.panelIds.length,
          comic6.currentPage,
          CHAPTER_6_PAGES.length
        )}

        <div
          onClick={() => {
            if (advanceStatus.canRevealNextPanel) {
              handleRevealNextCh6();
            }
          }}
          className="space-y-4 rounded-3xl bg-[#050713] p-2.5 sm:p-3.5 border border-[#F5C542]/15"
        >
          {visiblePanelIds.map((pid) => (
            <article
              key={pid}
              data-testid={`comic-panel-${pid}`}
              className="animate-comic-panel overflow-hidden rounded-2xl border-2 border-[#F5C542]/75 shadow-[0_14px_34px_rgba(3,5,18,0.75)] bg-[#0C0F26]"
            >
              {renderCh6Panel(pid)}
            </article>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
          <button
            type="button"
            disabled={comic6.currentPage === 0}
            onClick={handleGoPrevPageCh6}
            className="min-h-[46px] px-4 py-2 rounded-2xl border border-[#F5C542]/30 bg-[#12163D] text-xs sm:text-sm font-bold text-[#E2D9C5] inline-flex items-center gap-1.5 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Page précédente</span>
          </button>

          {advanceStatus.canRevealNextPanel ? (
            <button
              type="button"
              onClick={handleRevealNextCh6}
              className="min-h-[46px] flex-1 px-6 py-2.5 rounded-2xl gold-cta font-display font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Suite</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : advanceStatus.canGoNextPage ? (
            <button
              type="button"
              onClick={handleGoNextPageCh6}
              className="min-h-[46px] flex-1 px-6 py-2.5 rounded-2xl gold-cta font-display font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>
                Page suivante{' '}
                {comic6.unlockedPages.includes(comic6.currentPage + 1) ? '' : '(-1 énergie)'}
              </span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : advanceStatus.blockedByChoicePanel ? (
            <div className="flex-1 text-center text-xs font-bold text-[#FDE68A] px-3">
              Choisis la bonne réponse en arabe ci-dessus pour continuer !
            </div>
          ) : (
            <div className="flex flex-1 flex-wrap gap-2 justify-end">
              <button
                type="button"
                onClick={() => setActiveChapter(null)}
                className="min-h-[46px] px-5 py-2.5 rounded-2xl gold-cta font-display font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retour aux chapitres</span>
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ============================================================================
  // Chapter 7 Interactive Comic Reader (Grand Finale)
  // ============================================================================
  if (activeChapter === 'aladin_7') {
    const pageDef = CHAPTER_7_PAGES[comic7.currentPage];
    const revealedCount = comic7.revealedCountByPage[comic7.currentPage] ?? 1;
    const visiblePanelIds = pageDef.panelIds.slice(0, revealedCount);
    const advanceStatus = canAdvanceChapter7Page(comic7);

    const renderCh7Panel = (panelId: string) => {
      const def = CHAPTER_7_PANELS[panelId];

      // Choice panels (Case 3 & Case 6)
      if (def.choices && def.choicePrompt) {
        const selectedChoice = panelId === 'c7_p3' ? comic7.lampOrderChoice : comic7.returnChoice;
        const chosenOption = def.choices.find((c) => c.id === selectedChoice);
        const isCorrectPicked = Boolean(chosenOption?.isCorrect);

        return (
          <div className="bg-[#120E28]">
            <ComicPanelArtwork
              panelId={panelId}
              hero={state.hero}
              equippedItems={state.equippedShopItems}
            />
            <div className="p-3.5 sm:p-4 space-y-3 border-t border-[#F5C542]/35 bg-gradient-to-b from-[#13102B] to-[#0B0D22]">
              <div className="flex items-center gap-3.5 rounded-2xl bg-[#090D24]/75 border border-[#F5C542]/25 p-2.5 sm:p-3">
                <HeroPortrait
                  avatarId={state.hero.avatarId}
                  className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 border-2 border-[#F5C542]/80 shadow-[0_0_16px_rgba(245,197,66,0.28)]"
                />
                <div className="flex-1 min-w-0 space-y-1">
                  <p
                    data-testid={`choice-hero-name-${panelId}`}
                    className="text-sm sm:text-base font-extrabold text-[#2DD4BF] truncate"
                  >
                    {state.hero.name}
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-[#FDE68A] leading-snug">
                    {def.choicePrompt}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                {def.choices.map((ch) => {
                  const isChosen = selectedChoice === ch.id;
                  const isRightChosen = isChosen && ch.isCorrect;
                  const isWrongChosen = isChosen && !ch.isCorrect;

                  return (
                    <button
                      key={ch.id}
                      type="button"
                      data-testid={`ch7-choice-${panelId}-${ch.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (panelId === 'c7_p3') {
                          setComic7((prev) => applyChapter7LampOrderChoice(prev, ch.id));
                        } else {
                          setComic7((prev) => applyChapter7ReturnChoice(prev, ch.id));
                        }
                      }}
                      className={`min-h-[68px] w-full rounded-2xl border-2 px-4 py-3 text-center transition cursor-pointer shadow-md active:scale-[0.99] ${
                        isRightChosen
                          ? 'bg-[#D1FAE5] border-[#059669] text-[#064E3B]'
                          : isWrongChosen
                          ? 'bg-[#FEE2E2] border-[#DC2626] text-[#7F1D1D]'
                          : 'bg-[#FFFDF7] border-[#190D14] text-[#190D14] hover:bg-[#FEF3C7]'
                      }`}
                    >
                      <span
                        className="font-arabic text-2xl sm:text-3xl block leading-normal"
                        lang="ar"
                        dir="rtl"
                      >
                        {ch.arabic}
                      </span>
                      {state.showReadingHints && (
                        <span className="block text-xs font-bold opacity-80 mt-0.5">
                          {ch.id}) {ch.transliteration}
                        </span>
                      )}
                      {isChosen && (
                        <span className="block text-xs font-extrabold mt-1">
                          « {ch.french} »
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {chosenOption && !isCorrectPicked && chosenOption.retryHint && (
                <div
                  role="status"
                  className="rounded-xl border border-[#FB923C]/50 bg-[#3B1D14]/90 px-3.5 py-2.5 text-xs font-semibold text-[#FFEDD5] text-center"
                >
                  {chosenOption.retryHint}
                </div>
              )}

              {chosenOption && isCorrectPicked && (
                <div
                  role="status"
                  className="rounded-xl border border-[#10B981]/50 bg-[#064E3B]/85 px-3.5 py-2.5 text-xs font-bold text-[#D1FAE5] flex items-center justify-center gap-2.5"
                >
                  <span>Bravo ! « {chosenOption.french} »</span>
                  <button
                    type="button"
                    onClick={(e) => handlePlaySpeech(e, chosenOption.speechText)}
                    aria-label={`Écouter ${chosenOption.transliteration}`}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#190D14] text-[#F5C542] cursor-pointer shrink-0"
                  >
                    <SpeakerIcon speechText={chosenOption.speechText} className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      }

      // Case 9 Grand Finale & Rewards (+50 pièces d'or + Trophée Suprême)
      if (panelId === 'c7_p9') {
        const finaleNarration = `Félicitations, ${state.hero.name} ! Tu as achevé le Conte de la Lampe Merveilleuse et maîtrisé les clés de la langue arabe. Tu gagnes +50 pièces d'or et le Trophée Suprême des Mille et Une Nuits !`;
        return (
          <div className="relative">
            <div className="p-2.5 sm:p-3 bg-[#100B22]/95 border-b border-[#F5C542]/35">
              <div className="parchment-card rounded-xl px-3.5 py-2 border border-[#9A6C22]/75 flex items-center gap-2.5">
                <SheherazadePortrait className="w-9 h-9 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#8C5A14]">
                    Shéhérazade · Fin du conte
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-[#2A190E] leading-snug">
                    {finaleNarration}
                  </p>
                </div>
              </div>
            </div>

            <ComicPanelArtwork
              panelId={panelId}
              hero={state.hero}
              equippedItems={state.equippedShopItems}
            />

            <div className="px-3 pb-4 pt-4 bg-[#120D24]/95 border-t border-[#F5C542]/25 space-y-3.5">
              <div
                data-testid="ch7-reward-card"
                className="rounded-2xl border-2 border-[#F5C542]/75 bg-gradient-to-br from-[#231947] to-[#0D1A32] p-4 space-y-3 text-center shadow-xl"
              >
                <div className="flex flex-wrap items-center justify-center gap-2 text-base font-extrabold text-[#FDE68A]">
                  <GameIcon name="coin" className="w-7 h-7" />
                  <span>
                    +{CHAPTER_7_REWARD_COINS} pièces d&apos;or{' '}
                    {ch7AlreadyDone && !comic7.chapterCompleted ? '(déjà récupérées)' : 'gagnées !'}
                  </span>
                </div>

                <div className="rounded-xl border border-[#F5C542]/55 bg-[#0A1026]/90 px-4 py-3 flex items-center justify-center gap-3">
                  <GameIcon name="rank_sultan" className="w-9 h-9 shrink-0" />
                  <div className="text-left min-w-0">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#FDE68A]">
                      {CHAPTER_7_TROPHY_REWARD.title}
                    </p>
                    <p
                      className="font-arabic text-xl text-white leading-relaxed mt-1.5 mb-2 text-left"
                      lang="ar"
                    >
                      {CHAPTER_7_TROPHY_REWARD.arabic}
                    </p>
                    <p className="text-xs text-[#E2D9C5] leading-snug">
                      <span className="font-bold">{CHAPTER_7_TROPHY_REWARD.transliteration}</span>{' '}
                      — {CHAPTER_7_TROPHY_REWARD.french}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => handlePlaySpeech(e, CHAPTER_7_TROPHY_REWARD.arabic)}
                    aria-label={`Écouter ${CHAPTER_7_TROPHY_REWARD.transliteration}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#190D14] text-[#F5C542] border border-[#F5C542]/40 cursor-pointer shrink-0 ml-auto"
                  >
                    <SpeakerIcon speechText={CHAPTER_7_TROPHY_REWARD.arabic} className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      }

      // Standard Panels (Cases 1, 2, 4, 5, 7, 8)
      return (
        <div className="relative">
          {def.narration && (
            <div className="p-2.5 sm:p-3 bg-[#100B22]/95 border-b border-[#F5C542]/35">
              <div className="parchment-card rounded-xl px-3.5 py-2 border border-[#9A6C22]/75 flex items-center gap-2.5">
                <SheherazadePortrait className="w-9 h-9 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#8C5A14]">
                    Shéhérazade
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-[#2A190E] leading-snug">
                    {def.narration}
                  </p>
                </div>
              </div>
            </div>
          )}

          <ComicPanelArtwork
            panelId={panelId}
            hero={state.hero}
            equippedItems={state.equippedShopItems}
          />

          {def.bubble && (
            <div className="px-3 pb-3.5 pt-4 bg-[#120D24]/92 border-t border-[#F5C542]/20">
              {renderArabicBubble(def.bubble)}
            </div>
          )}
        </div>
      );
    };

    return (
      <div className="space-y-4 max-w-xl mx-auto">
        {renderReaderToolbar(
          `Chapitre 7 · ${pageDef.title}`,
          revealedCount,
          pageDef.panelIds.length,
          comic7.currentPage,
          CHAPTER_7_PAGES.length
        )}

        <div
          onClick={() => {
            if (advanceStatus.canRevealNextPanel) {
              handleRevealNextCh7();
            }
          }}
          className="space-y-4 rounded-3xl bg-[#050713] p-2.5 sm:p-3.5 border border-[#F5C542]/15"
        >
          {visiblePanelIds.map((pid) => (
            <article
              key={pid}
              data-testid={`comic-panel-${pid}`}
              className="animate-comic-panel overflow-hidden rounded-2xl border-2 border-[#F5C542]/75 shadow-[0_14px_34px_rgba(3,5,18,0.75)] bg-[#0C0F26]"
            >
              {renderCh7Panel(pid)}
            </article>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
          <button
            type="button"
            disabled={comic7.currentPage === 0}
            onClick={handleGoPrevPageCh7}
            className="min-h-[46px] px-4 py-2 rounded-2xl border border-[#F5C542]/30 bg-[#12163D] text-xs sm:text-sm font-bold text-[#E2D9C5] inline-flex items-center gap-1.5 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Page précédente</span>
          </button>

          {advanceStatus.canRevealNextPanel ? (
            <button
              type="button"
              onClick={handleRevealNextCh7}
              className="min-h-[46px] flex-1 px-6 py-2.5 rounded-2xl gold-cta font-display font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Suite</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : advanceStatus.canGoNextPage ? (
            <button
              type="button"
              onClick={handleGoNextPageCh7}
              className="min-h-[46px] flex-1 px-6 py-2.5 rounded-2xl gold-cta font-display font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>
                Page suivante{' '}
                {comic7.unlockedPages.includes(comic7.currentPage + 1) ? '' : '(-1 énergie)'}
              </span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : advanceStatus.blockedByChoicePanel ? (
            <div className="flex-1 text-center text-xs font-bold text-[#FDE68A] px-3">
              Choisis la bonne réponse en arabe ci-dessus pour continuer !
            </div>
          ) : (
            <div className="flex flex-1 flex-wrap gap-2 justify-end">
              <button
                type="button"
                onClick={() => setActiveChapter(null)}
                className="min-h-[46px] px-5 py-2.5 rounded-2xl gold-cta font-display font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retour aux chapitres</span>
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ============================================================================
  // Chapter 1 Interactive Comic Reader (Unchanged)
  // ============================================================================
  const pageDef = CHAPTER_1_PAGES[comic.currentPage];
  const revealedCount = comic.revealedCountByPage[comic.currentPage] ?? 1;
  const visiblePanelIds = pageDef.panelIds.slice(0, revealedCount);
  const advanceStatus = canAdvanceCurrentPage(comic);

  const renderPanelContent = (panelId: string) => {
    const def = CHAPTER_1_PANELS[panelId];

    // Dynamic Case 5 (Date seller reaction: تَمْرٌ؟ vs retry)
    if (panelId === 'p5') {
      const ok = comic.sellerChoice === 'A';
      const reactionBubble: ComicBubble = ok
        ? {
            id: 'b_p5_ok',
            speaker: 'seller',
            kind: 'speech',
            arabic: 'تَمْرٌ؟',
            transliteration: 'tamroun ?',
            french: 'Une datte ?',
            speechText: 'تَمْرٌ؟',
            tailDirection: 'left',
          }
        : {
            id: 'b_p5_retry',
            speaker: 'seller',
            kind: 'speech',
            arabic: 'السَّلَامُ عَلَيْكُمْ!',
            transliteration: "as-salâmou 'alaykoum !",
            french: 'Que la paix soit sur vous !',
            speechText: 'السَّلَامُ عَلَيْكُمْ',
            tailDirection: 'right',
          };

      return (
        <div className="relative">
          <ComicPanelArtwork
            panelId="p5"
            hero={state.hero}
            equippedItems={state.equippedShopItems}
            sellerChoice={comic.sellerChoice}
          />
          <div className="px-3 pb-3 pt-4 bg-[#160B17]/92 space-y-2 border-t border-[#F5C542]/25">
            <div className="flex items-end gap-2.5">
              {ok && (
                <HeroFullBody
                  avatarId={state.hero.avatarId}
                  className="h-24 sm:h-28 w-auto shrink-0"
                />
              )}
              <div className="flex-1 min-w-0">{renderArabicBubble(reactionBubble)}</div>
            </div>
            <p className="text-xs text-center font-semibold text-[#FDE68A]">
              {ok
                ? 'Le marchand sourit et te tend une datte dorée !'
                : 'Le marchand répète son salut. Choisis la bonne réponse au-dessus !'}
            </p>
          </div>
        </div>
      );
    }

    // Dynamic Case 8 (Reaction after accepting the date with نَعَمْ، شُكْرًا!)
    if (panelId === 'p8') {
      const polite = comic.strangerChoice === 'A';
      return (
        <div className="relative">
          <ComicPanelArtwork
            panelId="p8"
            hero={state.hero}
            equippedItems={state.equippedShopItems}
            strangerChoice={comic.strangerChoice}
          />
          <div className="px-3 pb-3 pt-2 bg-[#120B24]/92 space-y-2 border-t border-[#F5C542]/25">
            {polite ? (
              <div className="flex items-end gap-3">
                <HeroFullBody
                  avatarId={state.hero.avatarId}
                  className="h-24 sm:h-28 w-auto shrink-0"
                />
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="rounded-xl bg-[#FFFDF7] border-2 border-[#190D14] px-3.5 py-2 text-center text-xs font-extrabold text-[#190D14]">
                    « Que la lumière guide tes pas, jeune voyageur. »
                  </div>
                  <p className="inline-flex w-full items-center justify-center gap-1.5 text-xs font-extrabold text-[#F5C542]">
                    <GameIcon name="coin" className="w-5 h-5" />
                    <span>
                      L&apos;étranger, touché par ta politesse, paie la datte et te donne +5 pièces d&apos;or !
                    </span>
                  </p>
                </div>
              </div>
            ) : (
              <div className="rounded-xl bg-[#FFFDF7] border-2 border-[#190D14] px-3.5 py-2.5 text-center text-xs font-bold text-[#190D14]">
                « Le marchand attend une réponse polie pour sa datte (تَمْرٌ؟). Essaie encore ! »
              </div>
            )}
          </div>
        </div>
      );
    }

    // Choice Panels (Case 4 & Case 7)
    if (def.choices && def.choicePrompt) {
      const selectedChoice = panelId === 'p4' ? comic.sellerChoice : comic.strangerChoice;
      const chosenOption = def.choices.find((c) => c.id === selectedChoice) ?? null;
      const isCorrectPicked = Boolean(chosenOption?.isCorrect);

      return (
        <div className="bg-[#120E28]">
          <ComicPanelArtwork
            panelId={panelId}
            hero={state.hero}
            equippedItems={state.equippedShopItems}
          />
          <div className="p-3 sm:p-4 space-y-2 border-t border-[#F5C542]/35 bg-gradient-to-b from-[#13102B] to-[#0B0D22]">
            <div className="flex items-center gap-3 rounded-2xl bg-[#090D24]/75 border border-[#F5C542]/25 p-2 sm:p-2.5">
              <HeroPortrait
                avatarId={state.hero.avatarId}
                className="w-12 h-12 sm:w-16 sm:h-16 shrink-0 border-2 border-[#F5C542]/80 shadow-[0_0_14px_rgba(245,197,66,0.28)]"
              />
              <div className="flex-1 min-w-0 space-y-0.5">
                <p
                  data-testid={`choice-hero-name-${panelId}`}
                  className="text-xs sm:text-base font-extrabold text-[#2DD4BF] truncate"
                >
                  {state.hero.name}
                </p>
                <p className="text-xs sm:text-sm font-bold text-[#FDE68A] leading-snug">
                  {def.choicePrompt}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-2">
              {def.choices.map((ch) => {
                const isChosen = selectedChoice === ch.id;
                const isRightChosen = isChosen && ch.isCorrect;
                const isWrongChosen = isChosen && !ch.isCorrect;

                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (panelId === 'p4') {
                        setComic((prev) => applySellerChoice(prev, ch.id));
                      } else {
                        const res = applyStrangerChoice(comic, ch.id);
                        setComic(res.nextState);
                        if (res.awardCoins > 0) {
                          onRewardCoins(res.awardCoins, "Politesse envers l'étranger");
                        }
                      }
                    }}
                    className={`min-h-[52px] w-full rounded-2xl border-2 px-3.5 py-2 text-center transition cursor-pointer shadow-md active:scale-[0.99] ${
                      isRightChosen
                        ? 'bg-[#D1FAE5] border-[#059669] text-[#064E3B]'
                        : isWrongChosen
                        ? 'bg-[#FEE2E2] border-[#DC2626] text-[#7F1D1D]'
                        : 'bg-[#FFFDF7] border-[#190D14] text-[#190D14] hover:bg-[#FEF3C7]'
                    }`}
                  >
                    <span className="font-arabic text-xl sm:text-2xl block leading-tight" lang="ar">
                      {ch.arabic}
                    </span>
                    {state.showReadingHints && (
                      <span className="block text-[11px] font-bold opacity-80 leading-tight mt-0.5">
                        {ch.id}) {ch.transliteration}
                      </span>
                    )}
                    {isChosen && (
                      <span className="block text-[11px] font-extrabold leading-tight mt-0.5">
                        « {ch.french} »
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {chosenOption && !isCorrectPicked && (
              <div
                role="status"
                data-testid={`choice-feedback-${panelId}`}
                className="rounded-xl border border-[#FB923C]/50 bg-[#3B1D14]/90 px-3.5 py-2.5 text-xs font-semibold text-[#FFEDD5] text-center"
              >
                {chosenOption.retryHint ||
                  (panelId === 'p4'
                    ? 'Ce n’est pas la bonne salutation. Choisis « وَعَلَيْكُمُ السَّلَامُ » pour répondre au marchand !'
                    : 'Le marchand attend une réponse polie pour sa datte. Essaie encore !')}
              </div>
            )}

            {chosenOption && isCorrectPicked && (
              <div
                role="status"
                data-testid={`choice-feedback-${panelId}`}
                className="rounded-xl border border-[#10B981]/50 bg-[#064E3B]/85 px-3.5 py-2.5 text-xs font-bold text-[#D1FAE5] flex items-center justify-center gap-2.5"
              >
                <span>
                  Bravo ! « {chosenOption.french} »
                  {panelId === 'p7' && ' · +5 pièces d’or'}
                </span>
                <button
                  type="button"
                  onClick={(e) => handlePlaySpeech(e, chosenOption.speechText)}
                  aria-label={`Écouter ${chosenOption.transliteration}`}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#190D14] text-[#F5C542] cursor-pointer shrink-0"
                >
                  <SpeakerIcon speechText={chosenOption.speechText} className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      );
    }

    // Standard Illustrated Panels (Cases 1, 2, 3, 6, 9)
    return (
      <div className="relative">
        {/* Shéhérazade Parchment Récitatif */}
        {def.narration && (
          <div className="p-2.5 sm:p-3 bg-[#100B22]/95 border-b border-[#F5C542]/35">
            <div className="parchment-card rounded-xl px-3.5 py-2 border border-[#9A6C22]/75 flex items-center gap-2.5">
              <SheherazadePortrait className="w-9 h-9 shrink-0" />
              <div className="min-w-0">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#8C5A14]">
                  Shéhérazade
                </p>
                <p className="text-xs sm:text-sm font-bold text-[#2A190E] leading-snug">
                  {panelId === 'p1'
                    ? `Ce soir, ${state.hero.name}, je te raconte Le Conte de la Lampe Merveilleuse — et c'est toi qui en es le héros !`
                    : def.narration}
                </p>
              </div>
            </div>
          </div>
        )}

        <ComicPanelArtwork
          panelId={panelId}
          hero={state.hero}
          equippedItems={state.equippedShopItems}
        />

        {/* Speech or Thought Bubble */}
        {def.bubble && (
          <div className="px-3 pb-3.5 pt-4 bg-[#120D24]/92 border-t border-[#F5C542]/20">
            {renderArabicBubble(def.bubble)}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4 max-w-xl mx-auto">
      {renderReaderToolbar(
        pageDef.title,
        revealedCount,
        pageDef.panelIds.length,
        comic.currentPage,
        CHAPTER_1_PAGES.length
      )}

      {/* Webtoon Vertical Panel Stack (click anywhere on stage to reveal next panel when allowed) */}
      <div
        onClick={() => {
          if (advanceStatus.canRevealNextPanel) {
            setComic((prev) => revealNextPanel(prev));
          }
        }}
        className="space-y-4 rounded-3xl bg-[#050713] p-2.5 sm:p-3.5 border border-[#F5C542]/15"
      >
        {visiblePanelIds.map((pid) => (
          <article
            key={pid}
            data-testid={`comic-panel-${pid}`}
            className="animate-comic-panel overflow-hidden rounded-2xl border-2 border-[#F5C542]/75 shadow-[0_14px_34px_rgba(3,5,18,0.75)] bg-[#0C0F26]"
          >
            {renderPanelContent(pid)}
          </article>
        ))}
      </div>

      {/* Bottom Webtoon Controls: Page précédente / Suite / Page suivante / Quiz */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
        <button
          type="button"
          disabled={comic.currentPage === 0}
          onClick={handleGoPrevPage}
          className="min-h-[46px] px-4 py-2 rounded-2xl border border-[#F5C542]/30 bg-[#12163D] text-xs sm:text-sm font-bold text-[#E2D9C5] inline-flex items-center gap-1.5 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Page précédente</span>
        </button>

        {advanceStatus.canRevealNextPanel ? (
          <button
            type="button"
            onClick={() => setComic((prev) => revealNextPanel(prev))}
            className="min-h-[46px] flex-1 px-6 py-2.5 rounded-2xl gold-cta font-display font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Suite</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        ) : advanceStatus.canGoNextPage ? (
          <button
            type="button"
            onClick={handleGoNextPage}
            className="min-h-[46px] flex-1 px-6 py-2.5 rounded-2xl gold-cta font-display font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>
              Page suivante{' '}
              {comic.unlockedPages.includes(comic.currentPage + 1) ? '' : '(-1 énergie)'}
            </span>
            <ChevronRight className="w-4 h-4" />
          </button>
        ) : advanceStatus.blockedByChoicePanel ? (
          <div className="flex-1 text-center text-xs font-bold text-[#FDE68A] px-3">
            Touche la bonne bulle ci-dessus pour continuer !
          </div>
        ) : (
          <div className="flex flex-1 flex-wrap gap-2 justify-end">
            <button
              type="button"
              onClick={() => setActiveChapter(null)}
              className="min-h-[46px] px-4 py-2 rounded-2xl border border-[#F5C542]/30 bg-[#12163D] text-xs font-bold text-[#FDE68A] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Couverture</span>
            </button>
            <button
              type="button"
              onClick={() => onGoToLearn('aladin_1')}
              className="min-h-[46px] flex-1 sm:flex-initial px-5 py-2.5 rounded-2xl gold-cta font-display font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Quiz final (3 questions)</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
