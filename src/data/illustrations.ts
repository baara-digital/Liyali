import { withBasePath } from '../utils/assetUrl';

const RAW_ILLUSTRATIONS = {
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
  ch2Cover: '/assets/aistudio/Man_looking_toward_horizon_fe8a514b_e0eb4b4e.jpg',
  ch2Case1: '/assets/aistudio/Man_standing_at_desert_well_ca5dc7ea_3cfa5c30.jpg',
  ch2Case2: '/assets/aistudio/Man_smiling_and_leaning_forward_caf6658e_ae5772cc.jpg',
  ch2Case4: '/assets/aistudio/Man_placing_hand_on_heart_2f025212_6cfdc5a4.jpg',
  ch2Case5: '/assets/aistudio/Man_wearing_turban_looking_forward_4d36e7cd_c9c92b64.jpg',
  ch2Case6: '/assets/aistudio/Man_wearing_blue_turban_looking_92575fda_26fe1e84.jpg',
  ch2Case8: '/assets/aistudio/Man_extending_hand_toward_dunes_a8e31b53_bee6913c.jpg',
  ch2Case9: '/assets/aistudio/Man_walking_in_desert_dunes_1343ee98_1daf60a9.jpg',
  ch3Cover: '/assets/aistudio/Man_discovering_magical_cave_ent__7e540909_0e766de6.jpg',
  ch3Case1: '/assets/aistudio/Man_discovering_magical_cave_ent__7e540909_0e766de6.jpg',
  ch3Case2: '/assets/aistudio/Man_pointing_into_dark_cavern_08630d74_70987e43.jpg',
  ch3Case4: '/assets/aistudio/Man_gesturing_in_stone_passage_168314fb_29ba91d3.jpg',
  ch3Case5: '/assets/aistudio/Brass_oil_lamp_in_cavern_85b1226c_67d9c213.jpg',
  ch3Case6: '/assets/aistudio/Man_reaching_out_in_cave_6acaf0ff_7aa6b1a5.jpg',
  ch3Case8: '/assets/aistudio/Man_raising_hands_with_magic_5e0f78e9_974e68d9.jpg',
  ch3Case9: '/assets/aistudio/Brass_oil_lamp_in_cave_188a811d_1dd5a533.jpg',
  ch4Cover: '/assets/aistudio/Genie_emerges_from_oil_lamp_34a53dfa_4abb14fb.jpg',
  ch4Case1: '/assets/aistudio/Turquoise_smoke_bursting_from_lamp_dc998591_99a6e298.jpg',
  ch4Case2: '/assets/aistudio/Genie_emerges_from_oil_lamp_34a53dfa_4abb14fb.jpg',
  ch4Case3: '/assets/aistudio/Genie_holding_up_three_fingers_ea76d288_3c20d41e.jpg',
  ch4Case5: '/assets/aistudio/POV_view_of_stone_cave_65fc9134_dfbceab5.jpg',
  ch4Case6: '/assets/aistudio/Genie_awaiting_wish_dac41c53_fa49c98a.jpg',
  ch4Case7: '/assets/aistudio/Genie_awaiting_viewer_wish_029f0e91_eead870f.jpg',
  ch4Case8: '/assets/aistudio/Blue_Genie_opening_portal_ae680600_6328ca78.jpg',
  ch4Case9: '/assets/aistudio/Treasure_chest_in_desert_at_e7be31a9_2K_7e72ad2e.jpg',
  ch5Cover: '/assets/aistudio/Princess_greeting_viewer_from_ar__6d773600_2bb7fc34.jpg',
  ch5Case1: '/assets/aistudio/Princess_looking_down_from_balcony_48b6f988_31f52c44.jpg',
  ch5Case2: '/assets/aistudio/Princess_greeting_viewer_from_ar__6d773600_2bb7fc34.jpg',
  ch5Case3: '/assets/aistudio/Princess_looking_down_from_balcony_7f751d6f_da665018.jpg',
  ch5Case4: '/assets/aistudio/Ornate_chests_filled_with_treasure_a5ee9993_8a15639e.jpg',
  ch5Case5: '/assets/aistudio/Sultan_seated_on_throne_b8ac4c3b_f2e066ab.jpg',
  ch5Case7: '/assets/aistudio/Arabian_palace_in_desert_oasis_46cbdbf3_8662473b.jpg',
  ch5Case8: '/assets/aistudio/Sultan_smiling_on_palace_terrace_ff0630da_5f0540ec.jpg',
  ch5Case9: '/assets/aistudio/Princess_smiling_at_royal_celebr__5ec78620_1d839e31.jpg',
  ch6Cover: '/assets/aistudio/Magical_vortex_lifts_Arabian_palace_f357f396_be045cd0.jpg',
  ch6Case1: '/assets/aistudio/Man_peddling_lamps_outside_palace_dff15eef_53aa85a9.jpg',
  ch6Case2: '/assets/aistudio/Man_peddling_lamps_outside_palace_dff15eef_53aa85a9.jpg',
  ch6Case3: '/assets/aistudio/file_00000000fbec81f4841f9eb46a5774a5_94a07aa4.png',
  ch6Case4: '/assets/aistudio/Peddler_pointing_at_oil_lamp_5b2b5f94_e5c544a3.jpg',
  ch6Case5: '/assets/aistudio/file_00000000810c8243bbc9b01b58156d5a_1286df26.png',
  ch6Case6: '/assets/aistudio/Magical_vortex_lifts_Arabian_palace_f357f396_be045cd0.jpg',
  ch6Case7: '/assets/aistudio/First-person_desert_palace_ruins__34e474b1_f423c8eb.jpg',
  ch6Case9: '/assets/aistudio/Riding_horse_across_desert_dunes_a7e22d3b_3cf4faab.jpg',
  ch7Cover: '/assets/aistudio/Palace_celebration_in_sunrise_oasis_892188c3_ffe894c6.jpg',
  ch7Case1: '/assets/aistudio/Palace_at_twilight_desert_plateau_db7e9356_962d1c93.jpg',
  ch7Case2: '/assets/aistudio/Woman_whispering_in_stone_corridor_174cf946_ff2d5db4.jpg',
  ch7Case4: '/assets/aistudio/Hand_reaching_for_golden_goblet_cef49262_a475c49d.jpg',
  ch7Case5: '/assets/aistudio/Genie_bowing_in_palace_hall_0e83d7ae_e0ad97c4.jpg',
  ch7Case7: '/assets/aistudio/Palace_celebration_in_sunrise_oasis_892188c3_ffe894c6.jpg',
  ch7Case8: '/assets/aistudio/Noblewoman_smiling_on_marble_bal__d974b409_5fa32e5e.jpg',
  ch7Case9: '/assets/aistudio/Sheherazade_holding_glowing_stor__db2feb35_4cefe747.jpg',
} as const;

export const ILLUSTRATIONS: Record<keyof typeof RAW_ILLUSTRATIONS, string> = Object.fromEntries(
  Object.entries(RAW_ILLUSTRATIONS).map(([key, url]) => [key, withBasePath(url)])
) as Record<keyof typeof RAW_ILLUSTRATIONS, string>;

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
