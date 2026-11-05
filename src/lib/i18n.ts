// Site languages. The main language is served at the root (/, /sake/, /about/); others get a prefix (/en/...).
// Keep in sync with i18n in astro.config.mjs.
export const LOCALES = ['zh-tw', 'en'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'zh-tw';

/** Per-locale settings: the html lang, which interface strings to use, and the name shown in the switcher. */
export const LOCALE_INFO: Record<Locale, { lang: string; strings: keyof typeof strings; name: string }> = {
  'zh-tw': { lang: 'zh-Hant-TW', strings: 'zh-Hant', name: '中文' },
  en: { lang: 'en', strings: 'en', name: 'English' },
};

/** Narrows Astro.currentLocale (a plain string) to a site locale. */
export const asLocale = (value: string | undefined): Locale =>
  (LOCALES as readonly string[]).includes(value ?? '') ? (value as Locale) : DEFAULT_LOCALE;

/** "/sake/" in a locale: unchanged for the main language, "/en/sake/" for English. */
export const localePath = (locale: Locale, path: string) => (locale === DEFAULT_LOCALE ? path : `/${locale}${path}`);

/**
 * Moves a site-internal address the owner typed by hand ("/example/", "/sake/#top") into a locale, so manual links
 * follow the page language the way picked pages do. Leaves alone: other sites, mail links, anchors on the same page,
 * addresses already in a language (/en/...), and files such as images (anything with a file extension).
 */
export function localizeHref(locale: Locale, href: string) {
  if (locale === DEFAULT_LOCALE || !href.startsWith('/') || href.startsWith('//')) return href;
  const [path, rest = ''] = href.split(/(?=[?#])/, 2);
  if (basePath(path) !== path) return href;
  if (/\.[a-z0-9]+$/i.test(path.split('/').pop() ?? '')) return href;
  return localePath(locale, path) + rest;
}

/** Strips a locale prefix: "/en/sake/" -> "/sake/". Addresses mirror each other, so this finds the equivalent page. */
export const basePath = (pathname: string) => {
  for (const locale of LOCALES) {
    if (locale === DEFAULT_LOCALE) continue;
    if (pathname === `/${locale}` || pathname.startsWith(`/${locale}/`)) return pathname.slice(locale.length + 1) || '/';
  }
  return pathname;
};

/**
 * Owner-written text with an optional English twin field (e.g. heading + headingEn).
 * In English it uses the twin when filled; otherwise it falls back to the original and reports its language,
 * so the page can mark that text with the right lang attribute.
 */
export function pick(locale: Locale, original: string | undefined, english: string | undefined) {
  if (locale === 'en' && english?.trim()) return { text: english, lang: undefined };
  return { text: original, lang: locale !== DEFAULT_LOCALE && original ? LOCALE_INFO[DEFAULT_LOCALE].lang : undefined };
}

// Fixed interface text. Owner-written content is never machine-translated.
const strings = {
  en: {
    home: 'Home',
    backHome: '← Home',
    open: 'Open →',
    visit: 'Visit ↗',
    newTab: '(opens in a new tab)',
    seeAll: 'See all →',
    allSake: '← All sake',
    search: 'Search name or brewery',
    searchLabel: 'Search',
    allTypes: 'All types',
    typeLabel: 'Type',
    sortLabel: 'Sort',
    newest: 'Newest first',
    highest: 'Highest rated',
    nameAz: 'Name A–Z',
    bottle: 'bottle',
    bottles: 'bottles',
    noSake: 'No sake yet. The first bottle is on its way.',
    noMatch: 'Nothing matches that search.',
    brewery: 'Brewery',
    type: 'Type',
    tasted: 'Tasted',
    morePhotos: 'More photos',
    photo: 'photo',
    rated: 'Rated {n} out of 5',
    switchTo: 'Language',
    untranslated: 'This page has not been translated into English yet, so it is shown in the original language.',
    partlyTranslated: 'Parts of this page have not been translated into English yet; they are shown in the original language.',
    notFoundTitle: 'Page not found',
    notFoundBody: "The page you were looking for doesn't exist, or it was moved back to draft.",
    by: ' by ',
    allFood: '← All food',
    searchFood: 'Search name, place or area',
    allCategories: 'All categories',
    category: 'Category',
    place: 'Place',
    area: 'Area',
    noFood: 'No food yet. The first dish is on its way.',
    eaten: 'Tried',
    entry: 'entry',
    entries: 'entries',
    allAreas: 'All areas',
    openMap: 'Open in Google Maps ↗',
    map: 'Map',
    locale: 'en-GB',
  },
  'zh-Hant': {
    home: '首頁',
    backHome: '← 回首頁',
    open: '開啟 →',
    visit: '前往 ↗',
    newTab: '（在新分頁開啟）',
    seeAll: '查看全部 →',
    allSake: '← 全部清酒',
    search: '搜尋名稱或酒造',
    searchLabel: '搜尋',
    allTypes: '所有種類',
    typeLabel: '種類',
    sortLabel: '排序',
    newest: '最新',
    highest: '評分最高',
    nameAz: '名稱',
    bottle: '瓶',
    bottles: '瓶',
    noSake: '還沒有清酒紀錄。第一瓶即將登場。',
    noMatch: '找不到符合的結果。',
    brewery: '酒造',
    type: '種類',
    tasted: '品飲日期',
    morePhotos: '更多照片',
    photo: '照片',
    rated: '評分 {n} / 5',
    switchTo: '語言',
    untranslated: '此頁面尚未翻譯，以原文顯示。',
    partlyTranslated: '此頁面部分內容尚未翻譯，以原文顯示。',
    notFoundTitle: '找不到頁面',
    notFoundBody: '你要找的頁面不存在，或已改回草稿。',
    by: '，',
    allFood: '← 全部美食',
    searchFood: '搜尋名稱、店名或地區',
    allCategories: '所有種類',
    category: '種類',
    place: '店名／地點',
    area: '地區',
    noFood: '還沒有美食紀錄。第一道即將登場。',
    eaten: '品嚐日期',
    entry: '筆',
    entries: '筆',
    allAreas: '所有地區',
    openMap: '在 Google 地圖開啟 ↗',
    map: '地圖',
    locale: 'zh-Hant-TW',
  },
  ja: {
    home: 'ホーム',
    backHome: '← ホーム',
    open: '開く →',
    visit: '見る ↗',
    newTab: '（新しいタブで開きます）',
    seeAll: 'すべて見る →',
    allSake: '← 日本酒一覧',
    search: '銘柄名・蔵元で検索',
    searchLabel: '検索',
    allTypes: 'すべての種類',
    typeLabel: '種類',
    sortLabel: '並び替え',
    newest: '新しい順',
    highest: '評価の高い順',
    nameAz: '名前順',
    bottle: '本',
    bottles: '本',
    noSake: 'まだ記録がありません。最初の一本をお楽しみに。',
    noMatch: '該当する日本酒はありません。',
    brewery: '蔵元',
    type: '種類',
    tasted: '飲んだ日',
    morePhotos: 'その他の写真',
    photo: '写真',
    rated: '評価 {n} / 5',
    switchTo: '言語',
    untranslated: 'このページはまだ翻訳されていないため、原文で表示しています。',
    partlyTranslated: 'このページの一部はまだ翻訳されていないため、原文で表示しています。',
    notFoundTitle: 'ページが見つかりません',
    notFoundBody: 'お探しのページは存在しないか、下書きに戻されました。',
    by: '・',
    allFood: '← グルメ一覧',
    searchFood: '料理名・店名・地域で検索',
    allCategories: 'すべての種類',
    category: '種類',
    place: '店名・場所',
    area: '地域',
    noFood: 'まだ記録がありません。最初の一品をお楽しみに。',
    eaten: '食べた日',
    entry: '件',
    entries: '件',
    allAreas: 'すべての地域',
    openMap: 'Google マップで開く ↗',
    map: '地図',
    locale: 'ja-JP',
  },
};

export type Ui = Record<keyof (typeof strings)['en'], string>;

/** Interface text for a locale. Japanese strings are kept for when a Japanese locale is added. */
export const uiFor = (locale: Locale): Ui => strings[LOCALE_INFO[locale].strings];

/** "3 bottles" / "3 瓶" / "3 本". */
export const countLabel = (ui: Ui, n: number) =>
  ui.bottle === 'bottle' ? `${n} ${n === 1 ? ui.bottle : ui.bottles}` : `${n} ${ui.bottle}`;

// Chinese names for sake types. The saved value stays English, because the CMS, the type filter and the card data
// all use it; only the text shown on Chinese pages changes. A type missing from this list (for example one added
// later) is shown as saved, so nothing disappears.
const SAKE_TYPE_ZH: Record<string, string> = {
  Junmai: '純米酒',
  'Junmai Ginjo': '純米吟釀',
  'Junmai Daiginjo': '純米大吟釀',
  Honjozo: '本釀造',
  Ginjo: '吟釀',
  Daiginjo: '大吟釀',
  Futsushu: '普通酒',
  Nigori: '濁酒',
  Sparkling: '氣泡酒',
  Koshu: '古酒',
  Namazake: '生酒',
  Other: '其他',
};

/** The name of a sake type to show on a page in this language: Chinese on Chinese pages, as saved elsewhere. */
export const sakeTypeName = (locale: Locale, type: string) =>
  (LOCALE_INFO[locale].strings === 'zh-Hant' ? SAKE_TYPE_ZH[type] : undefined) ?? type;

// English names for the food categories, in the order the filter lists them. The saved value, and the name shown on
// Chinese pages, is the Chinese one. A category missing here is shown as saved. Keep in sync with FOOD_CATEGORIES in
// content.config.ts and the Category select in .pages.yml.
const FOOD_CATEGORY_EN: Record<string, string> = {
  '日式': 'Japanese',
  '泰式': 'Thai',
  '韓式': 'Korean',
  '中式': 'Chinese',
  '西式': 'Western',
  '小吃': 'Street food',
  '甜點': 'Dessert',
  '飲品': 'Drinks',
  '其他': 'Other',
};

/** The food categories in display order. */
export const foodCategoryOrder = Object.keys(FOOD_CATEGORY_EN);

/** The name of a food category to show on a page in this language: as saved (Chinese) on Chinese pages, English elsewhere. */
export const foodCategoryName = (locale: Locale, category: string) =>
  (LOCALE_INFO[locale].strings === 'zh-Hant' ? undefined : FOOD_CATEGORY_EN[category]) ?? category;

/** "3 entries" / "3 筆" / "3 件". */
export const countEntries = (ui: Ui, n: number) =>
  ui.entry === 'entry' ? `${n} ${n === 1 ? ui.entry : ui.entries}` : `${n} ${ui.entry}`;
