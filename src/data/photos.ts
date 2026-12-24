export type PhotoCategory = 'all' | 'family' | 'church' | 'memories';

export interface FamilyPhoto {
  id: string;
  src: string;
  title: string;
  caption: string;
  category: Exclude<PhotoCategory, 'all'>;
  categoryLabel: string;
  /** Original screenshot width/height */
  naturalWidth: number;
  naturalHeight: number;
  /** Active non-black photo bounds from trim measurement */
  cropY: number;
  cropHeight: number;
  /** Optional subtle vertical object focus for square/uniform crops */
  focusY?: number;
  featured?: boolean;
}

/**
 * All 12 personal photos uploaded by the user, with exact measured letterbox bounds
 * so neither the DOM gallery nor the Three.js 3D frames ever show black screenshot bars.
 */
export const FAMILY_PHOTOS: FamilyPhoto[] = [
  {
    id: 'photo-solo',
    src: '/assets/aistudio/image_a334ba72.png',
    title: 'الابتسامة اللي بتنور الدنيا',
    caption: 'تاسوني فيبي… هدوء ورضا وابتسامة دافية بتطمن أي قلب يشوفها.',
    category: 'memories',
    categoryLabel: 'ذكريات جميلة',
    naturalWidth: 723,
    naturalHeight: 1600,
    cropY: 304,
    cropHeight: 993,
    focusY: 25,
    featured: true,
  },
  {
    id: 'photo-church-altar',
    src: '/assets/aistudio/image_5c61c3c1.png',
    title: 'في حضن الكنيسة والبركة',
    caption: 'أجمل صورة قدّام الهيكل… المكان اللي قلبك متعلّق بيه وبتخدمي فيه بكل محبة.',
    category: 'church',
    categoryLabel: 'في الكنيسة',
    naturalWidth: 723,
    naturalHeight: 1600,
    cropY: 303,
    cropHeight: 994,
    focusY: 28,
    featured: true,
  },
  {
    id: 'photo-abouna-grad',
    src: '/assets/aistudio/image_4e2b939d.png',
    title: 'فرحة عيلة ببركة أبونا',
    caption: 'يوم مليان بركة وفرحة ونجاح… وجودك وسطنا هو اللي بيكمّل كل مناسبة حلوة.',
    category: 'church',
    categoryLabel: 'في الكنيسة',
    naturalWidth: 723,
    naturalHeight: 1600,
    cropY: 304,
    cropHeight: 993,
    focusY: 35,
    featured: true,
  },
  {
    id: 'photo-couch-selfie',
    src: '/assets/aistudio/image_e265cac8.png',
    title: 'ضحكة من القلب في البيت',
    caption: 'اللحظات البسيطة والضحكة الصافية اللي عمرنا ما بننساها مع أحن أم في الدنيا.',
    category: 'family',
    categoryLabel: 'مع العائلة',
    naturalWidth: 723,
    naturalHeight: 1600,
    cropY: 143,
    cropHeight: 1314,
    focusY: 45,
  },
  {
    id: 'photo-outdoors-son',
    src: '/assets/aistudio/image_a1114053.png',
    title: 'خروجة حلوة وذكرى غالية',
    caption: 'كل مشوار معاكي بيبقى أحلى، وكل صورة فيها ضحكتك بتبقى كنز نرجعله.',
    category: 'family',
    categoryLabel: 'مع العائلة',
    naturalWidth: 723,
    naturalHeight: 1600,
    cropY: 527,
    cropHeight: 546,
    focusY: 30,
  },
  {
    id: 'photo-karate-win',
    src: '/assets/aistudio/image_30320491.png',
    title: 'فخورة دايماً بأولادك',
    caption: 'أول واحدة بتفرح بنجاحاتنا وتشجعنا في كل خطوة… سند وضهر مفيش زيه.',
    category: 'family',
    categoryLabel: 'مع العائلة',
    naturalWidth: 723,
    naturalHeight: 1600,
    cropY: 303,
    cropHeight: 994,
    focusY: 35,
  },
  {
    id: 'photo-corniche-trio',
    src: '/assets/aistudio/image_7e07da4a.png',
    title: 'لمّة دافية على النيل',
    caption: 'الأمان والدفء كله في صورة واحدة… ربنا يديم محبتنا ويحفظ بيتنا دايماً.',
    category: 'family',
    categoryLabel: 'مع العائلة',
    naturalWidth: 723,
    naturalHeight: 1600,
    cropY: 160,
    cropHeight: 1440,
    focusY: 30,
  },
  {
    id: 'photo-pool-duo',
    src: '/assets/aistudio/image_c71d1283.png',
    title: 'أجواء الصيف والضحك',
    caption: 'أحلى الأوقات وأنتي مبسوطة ومرتاحة… دايماً منوّرة كل مكان تروحي فيه.',
    category: 'memories',
    categoryLabel: 'ذكريات جميلة',
    naturalWidth: 723,
    naturalHeight: 1600,
    cropY: 304,
    cropHeight: 993,
    focusY: 35,
  },
  {
    id: 'photo-christmas-friend',
    src: '/assets/aistudio/image_24f78a92.png',
    title: 'محبة الكل ليكي',
    caption: 'الكل بيحبك لأن قلبك أبيض وصافي… بتسيبي أثر حلو في حياة كل شخص تقابليه.',
    category: 'memories',
    categoryLabel: 'ذكريات جميلة',
    naturalWidth: 723,
    naturalHeight: 1600,
    cropY: 303,
    cropHeight: 994,
    focusY: 30,
  },
  {
    id: 'photo-pool-family',
    src: '/assets/aistudio/image_33ddd226.png',
    title: 'العيلة كلها متجمّعة',
    caption: 'البيت اللي أنتي عموده وسقفه… ربنا يبارك في كل لحظة بتجمعنا سوا.',
    category: 'family',
    categoryLabel: 'مع العائلة',
    naturalWidth: 723,
    naturalHeight: 1600,
    cropY: 520,
    cropHeight: 553,
    focusY: 40,
  },
  {
    id: 'photo-joyland-family',
    src: '/assets/aistudio/image_33532f75.png',
    title: 'يوم بهجة وضحك سوا',
    caption: 'معاكي حتى الأيام العادية بتتحوّل لعيد وذكريات بتفضل محفورة في القلب.',
    category: 'family',
    categoryLabel: 'مع العائلة',
    naturalWidth: 723,
    naturalHeight: 1600,
    cropY: 520,
    cropHeight: 560,
    focusY: 38,
  },
  {
    id: 'photo-garden-family',
    src: '/assets/aistudio/image_db2fec91.png',
    title: 'خطوة بخطوة مع بعض',
    caption: 'في كل فصل من فصول السنة… أنتي الدفء والنور والبركة اللي في حياتنا.',
    category: 'memories',
    categoryLabel: 'ذكريات جميلة',
    naturalWidth: 723,
    naturalHeight: 1600,
    cropY: 520,
    cropHeight: 553,
    focusY: 40,
  },
];

export const PHOTO_CATEGORIES: { id: PhotoCategory; label: string }[] = [
  { id: 'all', label: 'كل الذكريات' },
  { id: 'family', label: 'مع العائلة' },
  { id: 'church', label: 'في الكنيسة' },
  { id: 'memories', label: 'ذكريات جميلة' },
];
