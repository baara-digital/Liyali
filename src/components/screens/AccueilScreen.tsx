import React, { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, Compass } from 'lucide-react';
import { LEARNING_ITEMS } from '../../data/content';
import { computeRank, getMasteredItemIds, PlayerState } from '../../game/engine';
import { SheherazadePortrait } from '../art/CharacterPortraits';
import { RankMedallion } from '../art/GameAssets';
import { TypewriterText } from '../ui/TypewriterText';
import { ProgressiveImage } from '../ui/ProgressiveImage';
import { withBasePath } from '../../utils/assetUrl';
import { formatSheherazadeOpening } from '../../utils/greetingLogic';

interface AccueilScreenProps {
  state: PlayerState;
  onContinueStory: () => void;
  onGoLearn: () => void;
  onGoAdventure: () => void;
}

export const AccueilScreen: React.FC<AccueilScreenProps> = ({
  state,
  onContinueStory,
  onGoLearn,
  onGoAdventure,
}) => {
  const rankInfo = computeRank(state);
  const masteredIds = getMasteredItemIds(state.masteryCounts);
  const totalItems = LEARNING_ITEMS.length;
  const prologueDone = state.completedQuizzes.includes('prologue_quiz');
  const aladinStoryDone = state.completedChapters.includes('aladin_1');

  const nextStepTitle = !prologueDone
    ? 'Prologue : Les 28 clés de Shéhérazade (Étape 1)'
    : !aladinStoryDone
    ? 'Le Conte de la Lampe Merveilleuse — Le marché de l’oasis'
    : 'Quiz final : Le marché de l’oasis';

  const nextStepDesc = !prologueDone
    ? 'Découvre les 6 premières lettres arabes (ا, ب, ت, ث, ج, ح) et débloque le pouvoir « Œil du lecteur ».'
    : !aladinStoryDone
    ? "Traverse les tentes de l'oasis au lever du soleil, salue les marchands et gagne le pouvoir « Langue d’or »."
    : 'Perfectionne ta maîtrise des mots (2 bonnes réponses chacun) pour gravir les rangs du palais.';

  const [localHour, setLocalHour] = useState<number>(() => new Date().getHours());

  useEffect(() => {
    const syncHour = () => setLocalHour(new Date().getHours());
    const interval = window.setInterval(syncHour, 60_000);
    document.addEventListener('visibilitychange', syncHour);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', syncHour);
    };
  }, []);

  const sheherazadeLine = !prologueDone
    ? formatSheherazadeOpening(localHour, state.hero.name)
    : !aladinStoryDone
    ? `Bravo ${state.hero.name} ! Tu possèdes les 5 premières clés. Ce soir, le marché de l'oasis s'éveille à l'aube.`
    : `Tu progresses vite, ${state.hero.name}. Chaque lettre maîtrisée rapproche ton nom de celui des sultans.`;

  return (
    <div className="space-y-5">
      {/* Immersive Full-Screen Desert Showcase Header (lets DesertAmbientBg desert art breathe above the bottom veil) */}
      <section className="relative flex flex-col justify-between min-h-[340px] sm:min-h-[390px] pt-2 pb-1">
        <div className="flex items-start justify-between gap-4">
          <div className="inline-block rounded-2xl bg-[#060919]/55 backdrop-blur-sm border border-[#F5C542]/25 px-4 py-2.5 shadow-lg">
            <div className="flex items-baseline gap-2.5">
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#FDE68A] drop-shadow">
                Layali
              </h1>
              <span className="font-arabic text-2xl sm:text-3xl text-[#2DD4BF]" lang="ar">
                ليالي
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#EFE6D2] mt-0.5">
              Les nuits des contes et de la langue arabe
            </p>
          </div>
        </div>

        {/* Bottom-anchored Shéhérazade narration & primary CTA over dark veil */}
        <div className="mt-28 sm:mt-36 flex flex-col sm:flex-row sm:items-end gap-3.5">
          <div className="flex items-start gap-3.5 rounded-2xl bg-[#080C22]/88 backdrop-blur-sm border border-[#F5C542]/35 p-3.5 sm:p-4 flex-1 max-w-xl shadow-xl">
            <SheherazadePortrait className="w-16 h-16 shrink-0" />
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#F5C542] mb-0.5">Shéhérazade</p>
              <TypewriterText
                text={sheherazadeLine}
                speedMs={18}
                className="text-sm leading-relaxed text-[#F8F4E8]"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={onContinueStory}
            className="min-h-[50px] px-6 py-3 rounded-2xl gold-cta font-display font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Continuer l&apos;histoire</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Two-Column Desktop / Stacked Mobile Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Next Step Parchment Card with Illustrated Chapter Preview */}
        <section className="parchment-card rounded-3xl overflow-hidden flex flex-col justify-between">
          <div>
            <div className="relative h-28 w-full border-b border-[#8C5A14]/35">
              <ProgressiveImage
                src={
                  !prologueDone
                    ? withBasePath('/assets/illustrations/sheherazade-palace.webp')
                    : withBasePath('/assets/illustrations/comic-p1.webp')
                }
                alt=""
                decorative
                className="w-full h-full"
                imgClassName="w-full h-full object-cover object-[50%_28%]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#FBF2DA] via-transparent to-[#060919]/35"
              />
              <p className="absolute bottom-2 left-5 text-xs font-extrabold uppercase tracking-wider text-[#6E4514]">
                Prochaine étape
              </p>
            </div>
            <div className="px-5 pt-2">
              <h2 className="font-display text-lg sm:text-xl font-bold text-[#2A190E]">
                {nextStepTitle}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#4A2E1A]">{nextStepDesc}</p>
            </div>
          </div>

          <div className="px-5 pb-5 mt-4 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={onGoLearn}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#2A190E] text-[#FAF0D7] text-sm font-bold hover:bg-[#3F2616] inline-flex items-center gap-2 cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-[#F5C542]" />
              <span>Ouvrir les leçons</span>
            </button>
            <button
              type="button"
              onClick={onGoAdventure}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[#8C5A14]/45 text-[#2A190E] text-sm font-bold hover:bg-[#8C5A14]/10 inline-flex items-center gap-2 cursor-pointer"
            >
              <Compass className="w-4 h-4" />
              <span>Entrer dans le conte</span>
            </button>
          </div>
        </section>

        {/* Progression Panel */}
        <section className="arabesque-panel rounded-3xl p-5 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-[#2DD4BF]">Progression de {state.hero.name}</p>
              <h2 className="font-display text-lg font-bold text-[#FDE68A] mt-0.5">
                Rang : {rankInfo.rank}
              </h2>
            </div>
            <RankMedallion rank={rankInfo.rank} className="w-10 h-10" />
          </div>

          <div className="space-y-3">
            {/* Mastery meter */}
            <div>
              <div className="flex justify-between text-xs text-[#D6CEBA] mb-1">
                <span>Clés et mots maîtrisés (2 bonnes réponses)</span>
                <span className="font-bold text-[#FDE68A] tabular-nums">
                  {masteredIds.length}/{totalItems}
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-[#090D24] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#2DD4BF] to-[#F5C542] transition-all duration-300"
                  style={{ width: `${Math.round((masteredIds.length / totalItems) * 100)}%` }}
                />
              </div>
            </div>

            {/* Rank meter */}
            <div>
              <div className="flex justify-between text-xs text-[#D6CEBA] mb-1">
                <span>
                  {rankInfo.nextRank
                    ? `Progression : ${rankInfo.currentScore}% (Prochain : ${rankInfo.nextRank} à ${rankInfo.nextThreshold}%)`
                    : `Progression : ${rankInfo.currentScore}% · Rang suprême atteint`}
                </span>
                <span className="font-bold text-[#2DD4BF] tabular-nums">
                  {rankInfo.progressPercent}%
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-[#090D24] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#818CF8] to-[#2DD4BF] transition-all duration-300"
                  style={{ width: `${rankInfo.progressPercent}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs text-[#D6CEBA] pt-1 border-t border-white/10">
            <span>Quiz réussis : {state.completedQuizzes.length}/2</span>
            <span aria-hidden="true">·</span>
            <span>Lettres tracées : {state.tracedLetters.length}/5</span>
          </div>
        </section>
      </div>
    </div>
  );
};
