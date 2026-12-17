export const ILLUSTRATIONS = {
  homeDesert: '/assets/illustrations/home-desert.webp',
  sheherazadePortrait: '/assets/illustrations/sheherazade-portrait.webp',
  sheherazadePalace: '/assets/illustrations/sheherazade-palace.webp',
  voyageurDusk: '/assets/illustrations/voyageur-dusk.webp',
  comicP1: '/assets/illustrations/comic-p1.webp',
  comicP2: '/assets/illustrations/comic-p2.webp',
  comicP3: '/assets/illustrations/comic-p3.webp',
  comicP5: '/assets/illustrations/comic-p5.webp',
  comicP6: '/assets/illustrations/comic-p6.webp',
  comicP8: '/assets/illustrations/comic-p8.webp',
  comicP9: '/assets/illustrations/comic-p9.webp',
  comicNightAlt: '/assets/illustrations/comic-night-alt.webp',
  decorOasis: '/assets/aistudio/file_00000000b22c821080ceef3911b10996_bf5f82b3.png',
  decorDunes: '/assets/aistudio/file_00000000cff8821095d959b740a48f31_6c430200.png',
  decorCaverne: '/assets/aistudio/file_000000007d4c8243b53097ae6165f7f8_91f30699.png',
  decorPalais: '/assets/aistudio/file_00000000728081f4bcac5cd254cfb8ac_dc955ce9.png',
} as const;

export function getLessonItemIllustration(itemId: string, chapterId: 'prologue' | 'aladin_1'): string {
  if (chapterId === 'prologue') {
    switch (itemId) {
      case 'letter_alif':
        return ILLUSTRATIONS.sheherazadePalace;
      case 'letter_ba':
        return ILLUSTRATIONS.comicP3;
      case 'letter_ta':
        return ILLUSTRATIONS.comicP1;
      case 'letter_tha':
        return ILLUSTRATIONS.voyageurDusk;
      case 'letter_nun':
        return ILLUSTRATIONS.homeDesert;
      case 'word_ibn':
        return ILLUSTRATIONS.comicP2;
      case 'word_bint':
        return ILLUSTRATIONS.sheherazadePortrait;
      case 'word_nabat':
        return ILLUSTRATIONS.comicP1;
      default:
        return ILLUSTRATIONS.sheherazadePalace;
    }
  }

  switch (itemId) {
    case 'phrase_marhaba':
      return ILLUSTRATIONS.comicP2;
    case 'phrase_salam':
      return ILLUSTRATIONS.comicP6;
    case 'phrase_sabah':
      return ILLUSTRATIONS.comicP3;
    case 'phrase_chokran':
      return ILLUSTRATIONS.comicP5;
    case 'phrase_naam_la':
      return ILLUSTRATIONS.comicP8;
    default:
      return ILLUSTRATIONS.comicP1;
  }
}
