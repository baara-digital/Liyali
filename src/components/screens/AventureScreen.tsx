import React, { useEffect, useState } from 'react';
import {
  Compass,
  Tv,
  BookOpen,
  Sparkles,
  Volume2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  RotateCcw,
  AlertCircle,
  X,
} from 'lucide-react';
import { PlayerState, PowerId } from '../../game/engine';
import {
  applySellerChoice,
  applyStrangerChoice,
  canAdvanceCurrentPage,
  CHAPTER_1_PAGES,
  CHAPTER_1_PANELS,
  ComicBubble,
  ComicReaderState,
  createInitialComicState,
  revealNextPanel,
} from '../../game/comic';
import { ComicPanelArtwork } from '../art/ComicPanels';
import { MarketBackdrop } from '../art/MarketBackdrop';
import { SheherazadePortrait } from '../art/CharacterPortraits';
import { GameIcon, HeroFullBody, HeroPortrait } from '../art/GameAssets';
import { getArabicSpeechStatus, speakArabic, SpeechStatus } from '../../utils/speech';

interface AventureScreenProps {
  state: PlayerState;
  onSpendEnergy: (amount?: number) => boolean;
  onWatchAdReward: () => void;
  onRewardCoins: (amount: number, reason: string) => void;
  onCompleteChapter: (chapterId: string) => void;
  onUsePower: (powerId: PowerId) => boolean;
  onToggleReadingHints: () => void;
  onGoToLearn: (chapter?: 'prologue' | 'aladin_1') => void;
}

export const AventureScreen: React.FC<AventureScreenProps> = ({
  state,
  onSpendEnergy,
  onWatchAdReward,
  onRewardCoins,
  onCompleteChapter,
  onToggleReadingHints,
  onGoToLearn,
}) => {
  const [inComic, setInComic] = useState(false);
  const [comic, setComic] = useState<ComicReaderState>(() => createInitialComicState());
  const [showZeroEnergy, setShowZeroEnergy] = useState(false);
  const [adSecondsLeft, setAdSecondsLeft] = useState<number | null>(null);
  const [openTranslations, setOpenTranslations] = useState<Record<string, boolean>>({});
  const [langueDorActive, setLangueDorActive] = useState(false);
  const [speechStatus, setSpeechStatus] = useState<SpeechStatus>(() => getArabicSpeechStatus());
  const [audioFailed, setAudioFailed] = useState(false);
  const [audioWarningDismissed, setAudioWarningDismissed] = useState(false);

  useEffect(() => {
    if (adSecondsLeft === null) return;
    if (adSecondsLeft <= 0) {
      onWatchAdReward();
      setAdSecondsLeft(null);
      setShowZeroEnergy(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setAdSecondsLeft((s) => (s !== null ? s - 1 : null));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [adSecondsLeft, onWatchAdReward]);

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
    if (!onSpendEnergy(1)) {
      setShowZeroEnergy(true);
      return;
    }
    setComic(createInitialComicState());
    setOpenTranslations({});
    setLangueDorActive(false);
    setInComic(true);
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

  // Notify chapter completed when Panel 9 appears
  useEffect(() => {
    if (comic.chapterCompleted) {
      onCompleteChapter('aladin_1');
    }
  }, [comic.chapterCompleted, onCompleteChapter]);

  // Ad Simulation Screen
  if (adSecondsLeft !== null) {
    return (
      <div className="arabesque-panel rounded-3xl p-6 sm:p-8 text-center space-y-5 max-w-lg mx-auto">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FB923C]/20 border border-[#FB923C]/50">
          <Tv className="w-8 h-8 text-[#FB923C]" />
        </div>
        <h2 className="font-display text-xl font-bold text-[#FDE68A]">Pause des caravanes…</h2>
        <p className="text-sm text-[#E2D9C5]">
          La lanterne se recharge pendant l&apos;annonce. Tu recevras{' '}
          <span className="font-bold text-[#FB923C]">+2 énergie</span> dans un instant.
        </p>
        <div className="text-4xl font-display font-bold text-[#F5C542] tabular-nums">
          {adSecondsLeft} s
        </div>
      </div>
    );
  }

  // Zero Energy Screen
  if (showZeroEnergy || (!inComic && state.energy === 0)) {
    return (
      <div className="arabesque-panel rounded-3xl p-6 text-center space-y-5">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FB923C]/15 border border-[#FB923C]/40 p-2">
          <GameIcon name="flame" className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#FDE68A]">
            Plus d&apos;énergie pour tourner la page
          </h2>
          <p className="text-sm text-[#D6CEBA] max-w-md mx-auto">
            Chaque page de bande dessinée coûte 1 flamme d&apos;énergie. Recharge ta lanterne pour continuer la lecture !
          </p>
        </div>
        <div className="flex flex-col sm:flex-row justify-center gap-3">
          <button
            type="button"
            onClick={() => setAdSecondsLeft(5)}
            className="min-h-[48px] px-5 py-3 rounded-2xl gold-cta font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Tv className="w-4 h-4" />
            <span>Regarder une pub (+2 énergie)</span>
          </button>
          <button
            type="button"
            onClick={() => onGoToLearn('prologue')}
            className="min-h-[48px] px-5 py-3 rounded-2xl border border-[#2DD4BF]/50 bg-[#0F2C3D] text-[#CCFBF1] font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            <span>Retourner apprendre (+3 énergie par quiz)</span>
          </button>
        </div>
      </div>
    );
  }

  // Adventure Cover / Hub
  if (!inComic) {
    const chapterDone = state.completedChapters.includes('aladin_1');
    return (
      <div className="space-y-5">
        <MarketBackdrop>
          <div className="p-5 sm:p-8 min-h-[270px] flex items-end justify-between gap-4">
            <div className="space-y-3 max-w-xl">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#FDE68A]">
                Bande dessinée interactive · 3 pages (9 cases)
              </span>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white drop-shadow">
                Aladin — Chapitre 1 : Le marché de l’oasis
              </h1>
              <p className="text-sm text-[#FAF0D7] leading-relaxed">
                Lis l&apos;aventure façon webtoon vertical, écoute les dialogues arabes dans les bulles et réponds aux marchands de l&apos;oasis.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleStartComic}
                  className="min-h-[48px] px-6 py-3 rounded-2xl gold-cta font-display font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
                >
                  <Compass className="w-4 h-4" />
                  <span>{chapterDone ? 'Relire le chapitre' : 'Lire la BD'}</span>
                  <span className="text-xs font-extrabold opacity-80">(-1 énergie / page)</span>
                </button>
              </div>
            </div>

            <div className="hidden sm:flex shrink-0 items-end pointer-events-none">
              <HeroFullBody avatarId={state.hero.avatarId} className="h-48 w-auto" />
            </div>
          </div>
        </MarketBackdrop>

        <div className="parchment-card rounded-3xl p-5 flex items-start gap-3.5">
          <SheherazadePortrait className="w-14 h-14 shrink-0" />
          <div className="space-y-1">
            <p className="text-xs font-extrabold text-[#8C5A14]">Astuce de lecture</p>
            <p className="text-sm text-[#2A190E]">
              Touche l&apos;écran ou le bouton <strong>Suite</strong> pour faire apparaître la case suivante. Touche n&apos;importe quelle bulle arabe pour révéler sa traduction française !
            </p>
          </div>
        </div>
      </div>
    );
  }

  const pageDef = CHAPTER_1_PAGES[comic.currentPage];
  const revealedCount = comic.revealedCountByPage[comic.currentPage] ?? 1;
  const visiblePanelIds = pageDef.panelIds.slice(0, revealedCount);
  const advanceStatus = canAdvanceCurrentPage(comic);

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
              <Volume2 className="w-4 h-4" />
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

  const renderPanelContent = (panelId: string) => {
    const def = CHAPTER_1_PANELS[panelId];

    // Dynamic Case 5 (Date seller reaction)
    if (panelId === 'p5') {
      const ok = comic.sellerChoice === 'A';
      const reactionBubble: ComicBubble = ok
        ? {
            id: 'b_p5_ok',
            speaker: 'hero',
            kind: 'speech',
            arabic: 'شُكْرًا',
            transliteration: 'chokran',
            french: 'Merci !',
            speechText: 'شُكْرًا',
            tailDirection: 'bottom-left',
          }
        : {
            id: 'b_p5_retry',
            speaker: 'seller',
            kind: 'speech',
            arabic: 'صَبَاحُ الْخَيْرِ !',
            transliteration: 'sabâh el-khayr !',
            french: 'Bonjour (le matin)',
            speechText: 'صَبَاحُ الْخَيْرِ',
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
                ? 'Le vendeur sourit et te tend une datte dorée au miel !'
                : 'Le vendeur rit gentiment et répète sa salutation. Choisis une autre bulle au-dessus !'}
            </p>
          </div>
        </div>
      );
    }

    // Dynamic Case 8 (Stranger reaction)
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
                      L&apos;étranger, impressionné par ta politesse, paie le vendeur et te donne +5 pièces d&apos;or !
                    </span>
                  </p>
                </div>
              </div>
            ) : (
              <div className="rounded-xl bg-[#FFFDF7] border-2 border-[#190D14] px-3.5 py-2.5 text-center text-xs font-bold text-[#190D14]">
                « Un salut simple, mais réponds avec la formule complète de paix pour mériter mon présent. »
              </div>
            )}
          </div>
        </div>
      );
    }

    // Choice Panels (Case 4 & Case 7)
    if (def.choices && def.choicePrompt) {
      const selectedChoice = panelId === 'p4' ? comic.sellerChoice : comic.strangerChoice;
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
                    className={`min-h-[68px] w-full rounded-2xl border-2 px-4 py-3 text-center transition cursor-pointer shadow-md active:scale-[0.99] ${
                      isRightChosen
                        ? 'bg-[#D1FAE5] border-[#059669] text-[#064E3B]'
                        : isWrongChosen
                        ? 'bg-[#FEE2E2] border-[#DC2626] text-[#7F1D1D]'
                        : 'bg-[#FFFDF7] border-[#190D14] text-[#190D14] hover:bg-[#FEF3C7]'
                    }`}
                  >
                    <span className="font-arabic text-2xl sm:text-3xl block leading-normal" lang="ar">
                      {ch.arabic}
                    </span>
                    {state.showReadingHints && (
                      <span className="block text-xs font-bold opacity-80 mt-0.5">
                        {ch.id}) {ch.transliteration}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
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
      {/* Compact Comic Reader Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#0D1234] border border-[#F5C542]/25 px-3.5 py-2.5">
        <div>
          <p className="text-[11px] font-bold text-[#2DD4BF]">{pageDef.title}</p>
          <p className="text-xs font-extrabold text-[#FDE68A] tabular-nums">
            Cases {revealedCount}/{pageDef.panelIds.length} · Page {comic.currentPage + 1}/
            {CHAPTER_1_PAGES.length}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {state.powers.tongue.unlocked && (
            <button
              type="button"
              onClick={() => setLangueDorActive((v) => !v)}
              aria-pressed={langueDorActive}
              className={`min-h-[38px] px-2.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${
                langueDorActive
                  ? 'border-[#F5C542] bg-[#F5C542]/20 text-[#FDE68A]'
                  : 'border-[#F5C542]/35 bg-[#191538] text-[#E2D9C5]'
              }`}
            >
              <GameIcon name="tongue" className="w-4 h-4" />
              <span>Langue d&apos;or</span>
            </button>
          )}
          <button
            type="button"
            onClick={onToggleReadingHints}
            aria-label={state.showReadingHints ? 'Cacher la lecture latine' : 'Afficher la lecture latine'}
            className="min-h-[38px] px-2.5 rounded-xl border border-white/15 bg-[#141842] text-xs font-bold text-[#D6CEBA] inline-flex items-center gap-1 cursor-pointer"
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
              {!speechStatus.supported
                ? 'Lecture audio indisponible. Touche une bulle pour lire la traduction.'
                : 'Aucune voix arabe disponible. Touche une bulle pour lire la traduction.'}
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
              onClick={() => setInComic(false)}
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
