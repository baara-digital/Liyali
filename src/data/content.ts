export interface LearningItem {
  id: string;
  chapterId: 'prologue' | 'aladin_1';
  kind: 'letter' | 'word' | 'phrase';
  arabic: string;
  arabicVocalized: string;
  speechText: string;
  transliteration: string;
  shortVowelsHint: string;
  frenchMeaning: string;
  description: string;
  /** Used in Writing studio for letters */
  traceable?: boolean;
  /** Optional reply pair for greetings */
  replyArabic?: string;
  replyVocalized?: string;
  replyTransliteration?: string;
  replyFrench?: string;
}

export interface QuizQuestion {
  id: string;
  quizId: 'prologue_quiz' | 'aladin_1_quiz';
  /** LearningItem IDs credited toward 2x mastery when answered right */
  targetItemIds: string[];
  type: 'choice' | 'audio_choice' | 'trace';
  prompt: string;
  arabicDisplay?: string;
  arabicVocalized?: string;
  speechText?: string;
  transliterationHint?: string;
  frenchHint?: string;
  options?: {
    id: string;
    label: string;
    isArabic?: boolean;
    transliteration?: string;
  }[];
  correctOptionId?: string;
  traceLetterId?: string;
  traceChar?: string;
  explanation: string;
}

export interface AvatarOption {
  id: string;
  name: string;
  title: string;
  spriteIndex: number;
}

export interface RobeColorOption {
  id: string;
  name: string;
  primary: string;
  secondary: string;
  accent: string;
}

export interface ShopItem {
  id: string;
  name: string;
  arabicLabel: string;
  description: string;
  price: number;
  slot: 'lamp' | 'carpet' | 'headwear' | 'accessory';
}

export const AVATARS: AvatarOption[] = [
  { id: 'layla', name: 'Amina', title: 'Conteuse des dunes', spriteIndex: 0 },
  { id: 'avatar_1', name: 'Yasmina', title: 'Fille de l’oasis', spriteIndex: 1 },
  { id: 'samira', name: 'Samira', title: 'Tisseuse d’or', spriteIndex: 2 },
  { id: 'nour', name: 'Nour', title: 'Scribesse du palais', spriteIndex: 3 },
  { id: 'avatar_4', name: 'Salma', title: 'Gardienne des sables', spriteIndex: 4 },
  { id: 'avatar_5', name: 'Safiya', title: 'Rose du couchant', spriteIndex: 5 },
  { id: 'avatar_6', name: 'Zahra', title: 'Perle de minuit', spriteIndex: 6 },
  { id: 'avatar_7', name: 'Soraya', title: 'Rêveuse des étoiles', spriteIndex: 7 },
  { id: 'karim', name: 'Zayd', title: 'Éclaireur des étoiles', spriteIndex: 8 },
  { id: 'tariq', name: 'Tariq', title: 'Navigateur du croissant', spriteIndex: 9 },
  { id: 'avatar_10', name: 'Karim', title: 'Voyageur d’azur', spriteIndex: 10 },
  { id: 'avatar_11', name: 'Hakim', title: 'Sage au turban', spriteIndex: 11 },
  { id: 'faris', name: 'Faris', title: 'Gardien des lanternes', spriteIndex: 12 },
  { id: 'avatar_13', name: 'Bilal', title: 'Maître calligraphe', spriteIndex: 13 },
  { id: 'avatar_14', name: 'Idriss', title: 'Nomade du grand erg', spriteIndex: 14 },
  { id: 'avatar_15', name: 'Mansour', title: 'Forgeur de légendes', spriteIndex: 15 },
];

export function getAvatarMeta(avatarId: string): AvatarOption {
  return AVATARS.find((a) => a.id === avatarId) ?? AVATARS[0];
}

export const ROBE_COLORS: RobeColorOption[] = [
  { id: 'indigo', name: 'Bleu nuit', primary: '#2D3A8C', secondary: '#1B2259', accent: '#F5C542' },
  { id: 'turquoise', name: 'Turquoise', primary: '#0F766E', secondary: '#115E59', accent: '#FCD34D' },
  { id: 'violet', name: 'Pourpre royal', primary: '#5B21B6', secondary: '#3B0764', accent: '#F59E0B' },
  { id: 'saffron', name: 'Safran d’or', primary: '#B45309', secondary: '#78350F', accent: '#FEF08A' },
  { id: 'crimson', name: 'Grenat', primary: '#9F1239', secondary: '#640D25', accent: '#F5C542' },
  { id: 'emerald', name: 'Émeraude', primary: '#047857', secondary: '#064E3B', accent: '#FDE68A' },
];

export const LEARNING_ITEMS: LearningItem[] = [
  // PROLOGUE — 5 premières clés
  {
    id: 'letter_alif',
    chapterId: 'prologue',
    kind: 'letter',
    arabic: 'ا',
    arabicVocalized: 'ا',
    speechText: 'أَلِف',
    transliteration: 'alif',
    shortVowelsHint: 'Son « â » long',
    frenchMeaning: 'Alif — « â » long',
    description: 'Bâton droit, ne se lie pas à la lettre suivante.',
    traceable: true,
  },
  {
    id: 'letter_ba',
    chapterId: 'prologue',
    kind: 'letter',
    arabic: 'ب',
    arabicVocalized: 'ب',
    speechText: 'بَاء',
    transliteration: 'bâ',
    shortVowelsHint: 'Son « b »',
    frenchMeaning: 'Bâ — « b »',
    description: 'Forme de bateau, 1 point en dessous.',
    traceable: true,
  },
  {
    id: 'letter_ta',
    chapterId: 'prologue',
    kind: 'letter',
    arabic: 'ت',
    arabicVocalized: 'ت',
    speechText: 'تَاء',
    transliteration: 'tâ',
    shortVowelsHint: 'Son « t »',
    frenchMeaning: 'Tâ — « t »',
    description: 'Même bateau, 2 points au-dessus.',
    traceable: true,
  },
  {
    id: 'letter_tha',
    chapterId: 'prologue',
    kind: 'letter',
    arabic: 'ث',
    arabicVocalized: 'ث',
    speechText: 'ثَاء',
    transliteration: 'thâ',
    shortVowelsHint: 'Son « th » (anglais « think »)',
    frenchMeaning: 'Thâ — « th »',
    description: 'Même bateau, 3 points au-dessus.',
    traceable: true,
  },
  {
    id: 'letter_noun',
    chapterId: 'prologue',
    kind: 'letter',
    arabic: 'ن',
    arabicVocalized: 'ن',
    speechText: 'نُون',
    transliteration: 'noun',
    shortVowelsHint: 'Son « n »',
    frenchMeaning: 'Noun — « n »',
    description: 'Bateau plus profond, 1 point au-dessus.',
    traceable: true,
  },
  // PROLOGUE — Premiers mots
  {
    id: 'word_ibn',
    chapterId: 'prologue',
    kind: 'word',
    arabic: 'ابن',
    arabicVocalized: 'اِبْن',
    speechText: 'اِبْنٌ',
    transliteration: 'ibn',
    shortVowelsHint: 'i (kasra sous ا) · b (soukoun) · n',
    frenchMeaning: 'Fils',
    description: 'Se lit de droite à gauche : i - b - n.',
  },
  {
    id: 'word_bint',
    chapterId: 'prologue',
    kind: 'word',
    arabic: 'بنت',
    arabicVocalized: 'بِنْت',
    speechText: 'بِنْتٌ',
    transliteration: 'bint',
    shortVowelsHint: 'bi (kasra sous ب) · n (soukoun) · t',
    frenchMeaning: 'Fille',
    description: 'Réunit les trois bateaux : ب + ن + ت.',
  },
  {
    id: 'word_nabat',
    chapterId: 'prologue',
    kind: 'word',
    arabic: 'نبات',
    arabicVocalized: 'نَبَات',
    speechText: 'نَبَاتٌ',
    transliteration: 'nabât',
    shortVowelsHint: 'na (fatha) · bâ (fatha + ا) · t',
    frenchMeaning: 'Plante',
    description: 'Le alif après ب allonge le son « bâ ».',
  },
  // CONTE 1 — Aladin, Chapitre 1 : Le marché de l'oasis
  {
    id: 'phrase_marhaba',
    chapterId: 'aladin_1',
    kind: 'phrase',
    arabic: 'مرحبا',
    arabicVocalized: 'مَرْحَبًا',
    speechText: 'مَرْحَبًا',
    transliteration: 'marhaba',
    shortVowelsHint: 'mar · ha · ban',
    frenchMeaning: 'Bonjour, salut',
    description: 'Salutation chaleureuse utilisable à tout moment de la journée.',
  },
  {
    id: 'phrase_salam',
    chapterId: 'aladin_1',
    kind: 'phrase',
    arabic: 'السلام عليكم',
    arabicVocalized: 'السَّلَامُ عَلَيْكُمْ',
    speechText: 'السَّلَامُ عَلَيْكُمْ',
    transliteration: "as-salâmou 'alaykoum",
    shortVowelsHint: "as-sa-lâ-mou 'a-lay-koum",
    frenchMeaning: 'La paix soit sur vous',
    description: 'Salutation traditionnelle de respect et de bienvenue.',
    replyArabic: 'وعليكم السلام',
    replyVocalized: 'وَعَلَيْكُمُ السَّلَامُ',
    replyTransliteration: "wa 'alaykoum as-salâm",
    replyFrench: 'Et sur vous la paix',
  },
  {
    id: 'phrase_sabah',
    chapterId: 'aladin_1',
    kind: 'phrase',
    arabic: 'صباح الخير',
    arabicVocalized: 'صَبَاحُ الْخَيْرِ',
    speechText: 'صَبَاحُ الْخَيْرِ',
    transliteration: 'sabâh el-khayr',
    shortVowelsHint: 'sa-bâ-hou el-khay-ri',
    frenchMeaning: 'Bonjour (le matin)',
    description: 'Souhaiter une matinée lumineuse dans les ruelles du marché.',
    replyArabic: 'صباح النور',
    replyVocalized: 'صَبَاحُ النُّورِ',
    replyTransliteration: 'sabâh en-nour',
    replyFrench: 'Bonjour de lumière (réponse)',
  },
  {
    id: 'phrase_chokran',
    chapterId: 'aladin_1',
    kind: 'phrase',
    arabic: 'شكرا',
    arabicVocalized: 'شُكْرًا',
    speechText: 'شُكْرًا',
    transliteration: 'chokran',
    shortVowelsHint: 'chou (damma) · k · ran (tanwîn)',
    frenchMeaning: 'Merci',
    description: 'Indispensable pour remercier un marchand ou un conteur.',
  },
  {
    id: 'phrase_naam_la',
    chapterId: 'aladin_1',
    kind: 'phrase',
    arabic: 'نعم / لا',
    arabicVocalized: 'نَعَمْ / لَا',
    speechText: 'نَعَمْ. لَا.',
    transliteration: "na'am / lâ",
    shortVowelsHint: "na-'am (oui) · lâ (non)",
    frenchMeaning: 'Oui / Non',
    description: 'Les deux mots essentiels pour accepter ou refuser.',
  },
];

export const PROLOGUE_QUIZ: QuizQuestion[] = [
  {
    id: 'pq_1',
    quizId: 'prologue_quiz',
    targetItemIds: ['letter_ta'],
    type: 'audio_choice',
    prompt: 'Écoute attentivement le nom de la lettre. Laquelle entends-tu ?',
    speechText: 'تَاء',
    transliterationHint: 'tâ (2 points au-dessus)',
    frenchHint: 'La lettre Tâ (« t »)',
    options: [
      { id: 'ب', label: 'ب', isArabic: true, transliteration: 'bâ' },
      { id: 'ت', label: 'ت', isArabic: true, transliteration: 'tâ' },
      { id: 'ث', label: 'ث', isArabic: true, transliteration: 'thâ' },
      { id: 'ن', label: 'ن', isArabic: true, transliteration: 'noun' },
    ],
    correctOptionId: 'ت',
    explanation: 'ت (tâ) possède deux points au-dessus du bateau.',
  },
  {
    id: 'pq_2',
    quizId: 'prologue_quiz',
    targetItemIds: ['letter_tha'],
    type: 'choice',
    prompt: 'Quelle lettre a 3 points au-dessus ?',
    transliterationHint: 'thâ (comme « think » en anglais)',
    frenchHint: 'La lettre avec trois points en triangle au-dessus',
    options: [
      { id: 'ت', label: 'ت', isArabic: true, transliteration: 'tâ' },
      { id: 'ث', label: 'ث', isArabic: true, transliteration: 'thâ' },
      { id: 'ب', label: 'ب', isArabic: true, transliteration: 'bâ' },
      { id: 'ن', label: 'ن', isArabic: true, transliteration: 'noun' },
    ],
    correctOptionId: 'ث',
    explanation: 'ث (thâ) porte trois points au-dessus du bateau.',
  },
  {
    id: 'pq_3',
    quizId: 'prologue_quiz',
    targetItemIds: ['letter_alif'],
    type: 'choice',
    prompt: "Comment s'appelle cette lettre ?",
    arabicDisplay: 'ا',
    arabicVocalized: 'ا',
    speechText: 'أَلِف',
    transliterationHint: 'alif — son « â » long',
    frenchHint: 'Le bâton droit qui ne se lie pas à la lettre suivante',
    options: [
      { id: 'alif', label: 'alif' },
      { id: 'noun', label: 'noun' },
      { id: 'bâ', label: 'bâ' },
    ],
    correctOptionId: 'alif',
    explanation: 'ا est la lettre alif : un bâton droit pour le son « â » long.',
  },
  {
    id: 'pq_4',
    quizId: 'prologue_quiz',
    targetItemIds: ['letter_ba'],
    type: 'trace',
    prompt: 'Trace la lettre ب (bâ) avec ton doigt ou ta souris.',
    arabicDisplay: 'ب',
    arabicVocalized: 'ب',
    speechText: 'بَاء',
    transliterationHint: 'bâ — forme de bateau avec 1 point en dessous',
    frenchHint: 'Trace le bateau de droite à gauche puis ajoute le point dessous',
    traceLetterId: 'letter_ba',
    traceChar: 'ب',
    explanation: 'Bravo ! Le bateau de ب a toujours un point en dessous.',
  },
  {
    id: 'pq_5',
    quizId: 'prologue_quiz',
    targetItemIds: ['word_bint'],
    type: 'choice',
    prompt: 'Lis ce mot de droite à gauche :',
    arabicDisplay: 'بنت',
    arabicVocalized: 'بِنْت',
    speechText: 'بِنْتٌ',
    transliterationHint: 'b + i + n + t = bint',
    frenchHint: 'Ce mot signifie « fille »',
    options: [
      { id: 'bint', label: 'bint' },
      { id: 'nabat', label: 'nabât' },
      { id: 'ibn', label: 'ibn' },
    ],
    correctOptionId: 'bint',
    explanation: 'بِنْت (bint) commence par ب (b), puis ن (n), puis ت (t) : « fille ».',
  },
  {
    id: 'pq_6',
    quizId: 'prologue_quiz',
    targetItemIds: ['word_nabat', 'word_ibn'],
    type: 'audio_choice',
    prompt: 'Écoute le mot prononcé (« nabât »). Quel mot arabe correspond ?',
    speechText: 'نَبَاتٌ',
    transliterationHint: 'na · bâ · t (commence par ن)',
    frenchHint: 'Le mot qui signifie « plante »',
    options: [
      { id: 'نبات', label: 'نَبَات', isArabic: true, transliteration: 'nabât' },
      { id: 'بنت', label: 'بِنْت', isArabic: true, transliteration: 'bint' },
      { id: 'ابن', label: 'اِبْن', isArabic: true, transliteration: 'ibn' },
    ],
    correctOptionId: 'نبات',
    explanation: 'نَبَات (nabât) signifie « plante ».',
  },
];

export const ALADIN_QUIZ: QuizQuestion[] = [
  {
    id: 'aq_1',
    quizId: 'aladin_1_quiz',
    targetItemIds: ['phrase_chokran'],
    type: 'choice',
    prompt: 'Que veut dire ce mot ?',
    arabicDisplay: 'شكرا',
    arabicVocalized: 'شُكْرًا',
    speechText: 'شُكْرًا',
    transliterationHint: 'chokran',
    frenchHint: 'Un mot de gratitude très fréquent',
    options: [
      { id: 'bonjour', label: 'Bonjour' },
      { id: 'merci', label: 'Merci' },
      { id: 'oui', label: 'Oui' },
    ],
    correctOptionId: 'merci',
    explanation: 'شُكْرًا (chokran) veut dire « merci ».',
  },
  {
    id: 'aq_2',
    quizId: 'aladin_1_quiz',
    targetItemIds: ['phrase_salam', 'phrase_sabah'],
    type: 'choice',
    prompt: "Quelqu'un te dit السلام عليكم. Quelle est ta réponse ?",
    arabicDisplay: 'السلام عليكم',
    arabicVocalized: 'السَّلَامُ عَلَيْكُمْ',
    speechText: 'السَّلَامُ عَلَيْكُمْ',
    transliterationHint: "Réponse : wa 'alaykoum as-salâm",
    frenchHint: '« Et sur vous soit la paix »',
    options: [
      { id: 'wa_alaykoum', label: 'وَعَلَيْكُمُ السَّلَامُ', isArabic: true, transliteration: "wa 'alaykoum as-salâm" },
      { id: 'la', label: 'لَا', isArabic: true, transliteration: 'lâ' },
      { id: 'chokran', label: 'شُكْرًا', isArabic: true, transliteration: 'chokran' },
    ],
    correctOptionId: 'wa_alaykoum',
    explanation: "On répond à السَّلَامُ عَلَيْكُمْ par وَعَلَيْكُمُ السَّلَامُ (wa 'alaykoum as-salâm).",
  },
  {
    id: 'aq_3',
    quizId: 'aladin_1_quiz',
    targetItemIds: ['phrase_naam_la', 'phrase_marhaba'],
    type: 'choice',
    prompt: 'Comment dit-on « oui » en arabe ?',
    transliterationHint: "na'am",
    frenchHint: 'Mot court commençant par ن (noun)',
    options: [
      { id: 'la', label: 'لَا', isArabic: true, transliteration: 'lâ' },
      { id: 'naam', label: 'نَعَمْ', isArabic: true, transliteration: "na'am" },
      { id: 'chokran', label: 'شُكْرًا', isArabic: true, transliteration: 'chokran' },
    ],
    correctOptionId: 'naam',
    explanation: "نَعَمْ (na'am) veut dire « oui », et لَا (lâ) veut dire « non ».",
  },
];

export const SHOP_ITEMS: ShopItem[] = [
  {
    id: 'shop_lamp',
    name: 'Lampe merveilleuse',
    arabicLabel: 'مِصْبَاح',
    description: 'Une lampe en laiton gravé qui diffuse une lueur d’ambre sur ton portrait.',
    price: 10,
    slot: 'lamp',
  },
  {
    id: 'shop_turban',
    name: 'Turban brodé d’or',
    arabicLabel: 'عِمَامَة',
    description: 'Coiffe tissée de fils dorés portée par les voyageurs du grand souk.',
    price: 8,
    slot: 'headwear',
  },
  {
    id: 'shop_carpet',
    name: 'Tapis volant',
    arabicLabel: 'بِسَاط',
    description: 'Tapis indigo et grenat aux motifs géométriques qui flotte sous ton héros.',
    price: 15,
    slot: 'carpet',
  },
  {
    id: 'shop_astrolabe',
    name: 'Astrolabe céleste',
    arabicLabel: 'أَسْطُرْلَاب',
    description: 'Instrument d’astronome pour lire les étoiles des nuits d’Orient.',
    price: 12,
    slot: 'accessory',
  },
];
