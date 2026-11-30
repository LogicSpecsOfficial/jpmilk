import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

const LANG_KEY = "jpmilk.lang";

const zh = {
  skip: "跳到內容",
  appName: "牛乳手帳",
  tagline: "把在日本遇到的牛奶，記在手邊。",
  navProducts: "牛乳",
  navNotes: "品飲",
  language: "語言",
  searchProducts: "搜尋名稱、品牌、成分、地點",
  searchNotes: "搜尋風味、口感、地點或牛乳",
  clearSearch: "清除搜尋",
  filterAll: "全部",
  filterTasted: "已品飲",
  filterBuyAgain: "會再買",
  productCountOne: "1 瓶",
  productCount: "{n} 瓶",
  noteCountOne: "1 則",
  noteCount: "{n} 則",
  emptyProductsTitle: "還沒有牛乳",
  emptyProductsBody: "看到下一瓶就從這裡記。也可以先看看示範，再清掉。",
  emptyNotesTitle: "還沒有品飲",
  emptyNotesBody: "選一瓶牛乳，把那一口寫下來。",
  emptySearchTitle: "沒有符合的",
  emptySearchBody: "換個詞，或把篩選切回全部。",
  addProduct: "記一瓶",
  addTasting: "記一口",
  writeTasting: "寫下品飲",
  pickProduct: "哪一瓶？",
  pickProductBody: "選你剛剛喝的那瓶。",
  pickSearch: "搜尋牛乳",
  noProductToTaste: "要先有一瓶牛乳，才能寫品飲。",
  sampleBadge: "示範",
  sampleBanner: "這些是示範，方便你先翻翻這本手帳。營養數字來自包裝標示，品飲句子是編的。",
  clearSamples: "清除示範",
  clearSamplesTitle: "清除示範資料？",
  clearSamplesBody: "只會刪掉還標著「示範」的牛乳和筆記。你新增的會留下；改過內容再儲存的，也會留下來。",
  clearSamplesConfirm: "清除",
  restoreSamples: "放回示範",
  restoreSamplesTitle: "放回示範資料？",
  restoreSamplesBody: "會把缺少的示範牛乳和筆記加回來，不會覆蓋你自己的紀錄。",
  restoreSamplesConfirm: "放回",
  openMenu: "開啟選單",
  menu: "這本手帳",
  menuAbout:
    "資料只存在這台瀏覽器。換手機，或清除網站資料，內容就會不見。沒有帳號，也不會上傳。",
  eraseAll: "清空全部",
  eraseAllTitle: "清空這本手帳？",
  eraseAllBody: "這台瀏覽器裡的牛乳和品飲會全部刪除，無法復原。",
  eraseAllConfirm: "清空",
  cancel: "取消",
  close: "關閉",
  back: "返回",
  edit: "編輯",
  delete: "刪除",
  save: "儲存",
  detailTitle: "這一瓶",
  newProduct: "新的牛乳",
  editProduct: "編輯牛乳",
  newTasting: "新的品飲",
  editTasting: "編輯品飲",
  fieldName: "日文名稱",
  fieldNameHint: "保持日文，不用翻譯。",
  fieldNamePh: "例：明治おいしい牛乳",
  fieldBrand: "品牌",
  fieldBrandPh: "例：明治",
  fieldIngredients: "成分",
  fieldIngredientsPh: "例：生乳100%",
  fieldPackage: "容量",
  fieldPackagePh: "例：1000 ml",
  fieldWhere: "在哪裡買到或看到",
  fieldWherePh: "例：東京・成城石井 吉祥寺",
  fieldNutrition: "營養，選填",
  per100: "每 100 ml。脂肪填包裝上的脂質克數。若只印「3.5%以上」，那是最低標準，可以寫在成分裡。",
  per100Short: "每 100 ml",
  fieldFat: "脂肪",
  fieldProtein: "蛋白質",
  fieldCarbs: "碳水化合物",
  fieldCalories: "熱量",
  unitG: "g",
  unitKcal: "kcal",
  fieldDate: "日期",
  fieldPlace: "地點",
  fieldPlacePh: "例：京都車站",
  fieldRating: "評分",
  fieldFlavor: "風味",
  fieldFlavorPh: "甜度、香氣、有沒有怪味",
  fieldTexture: "口感",
  fieldTexturePh: "厚、薄、順、會不會膩",
  fieldBuyAgain: "會再買嗎？",
  buyYes: "會再買",
  buyMaybe: "也許",
  buyNo: "不會再買",
  errName: "請填日文名稱",
  errBrand: "請填品牌",
  errRating: "請選幾顆星",
  errBuyAgain: "請選會不會再買",
  errPlace: "請填地點",
  errDate: "請選日期",
  errNumber: "請填 0 以上的數字",
  required: "必填",
  ingredientsEmpty: "成分還沒寫。",
  nutritionEmpty: "營養還沒寫。",
  whereEmpty: "地點還沒寫。",
  sectionIngredients: "成分",
  sectionNutrition: "營養",
  sectionWhere: "哪裡看到",
  sectionNotes: "品飲筆記",
  noNotesYet: "這瓶還沒有筆記。",
  deleteProduct: "刪除這瓶牛乳",
  deleteProductTitle: "刪除這瓶牛乳？",
  deleteProductBody: "連同 {n} 則品飲一起刪除，無法復原。",
  deleteProductBodyNone: "刪掉之後無法復原。",
  deleteNote: "刪除這則筆記",
  deleteNoteTitle: "刪除這則筆記？",
  deleteNoteBody: "刪掉之後無法復原。",
  seenAt: "在 {place}",
  fatShort: "脂肪 {n}g",
  starsLabel: "評分",
  ratingOf: "{n} / 5",
  persistError: "剛剛沒能存進瀏覽器，這次變更可能不會留下。",
  missingTitle: "找不到這一頁",
  missingBody: "也許已經刪掉了。",
  backHome: "回牛乳列表",
  noteOf: "這一則屬於",
} as const;

export type Lang = "zh-Hant" | "en";
export type MessageKey = keyof typeof zh;

const en: Record<MessageKey, string> = {
  skip: "Skip to content",
  appName: "Milk notes",
  tagline: "A pocket notebook for milk you meet in Japan.",
  navProducts: "Milk",
  navNotes: "Tastings",
  language: "Language",
  searchProducts: "Search name, brand, ingredients, place",
  searchNotes: "Search flavor, texture, place, or milk",
  clearSearch: "Clear search",
  filterAll: "All",
  filterTasted: "Tasted",
  filterBuyAgain: "Buy again",
  productCountOne: "1 bottle",
  productCount: "{n} bottles",
  noteCountOne: "1 note",
  noteCount: "{n} notes",
  emptyProductsTitle: "No milk yet",
  emptyProductsBody: "Log the next bottle you find. Samples can stay until you clear them.",
  emptyNotesTitle: "No tastings yet",
  emptyNotesBody: "Pick a milk and write down a sip.",
  emptySearchTitle: "No matches",
  emptySearchBody: "Try another word, or set the filter back to All.",
  addProduct: "Log a bottle",
  addTasting: "Log a sip",
  writeTasting: "Write a tasting",
  pickProduct: "Which bottle?",
  pickProductBody: "Pick the one you just tasted.",
  pickSearch: "Search milk",
  noProductToTaste: "Add a bottle before writing a tasting.",
  sampleBadge: "Sample",
  sampleBanner:
    "These are samples, so the first open isn’t empty. Nutrition figures come from carton panels. The tasting sentences are made up.",
  clearSamples: "Clear samples",
  clearSamplesTitle: "Clear sample data?",
  clearSamplesBody:
    "This removes milk and notes still marked Sample. Anything you added stays. A sample you edited and saved stays too.",
  clearSamplesConfirm: "Clear",
  restoreSamples: "Put samples back",
  restoreSamplesTitle: "Put the samples back?",
  restoreSamplesBody: "Adds any missing sample milk and notes. Your own records stay as they are.",
  restoreSamplesConfirm: "Put back",
  openMenu: "Open menu",
  menu: "This notebook",
  menuAbout:
    "Data lives only in this browser. Switch phones, or clear site data, and it’s gone. There is no account and nothing is uploaded.",
  eraseAll: "Erase everything",
  eraseAllTitle: "Erase this notebook?",
  eraseAllBody: "Every milk and tasting in this browser will be deleted. This can’t be undone.",
  eraseAllConfirm: "Erase",
  cancel: "Cancel",
  close: "Close",
  back: "Back",
  edit: "Edit",
  delete: "Delete",
  save: "Save",
  detailTitle: "This bottle",
  newProduct: "New milk",
  editProduct: "Edit milk",
  newTasting: "New tasting",
  editTasting: "Edit tasting",
  fieldName: "Japanese name",
  fieldNameHint: "Keep it in Japanese.",
  fieldNamePh: "e.g. 明治おいしい牛乳",
  fieldBrand: "Brand",
  fieldBrandPh: "e.g. 明治",
  fieldIngredients: "Ingredients",
  fieldIngredientsPh: "e.g. 生乳100%",
  fieldPackage: "Package size",
  fieldPackagePh: "e.g. 1000 ml",
  fieldWhere: "Where you bought or saw it",
  fieldWherePh: "e.g. a shop in Kichijoji",
  fieldNutrition: "Nutrition, optional",
  per100:
    "Per 100 ml. Fat is the carton’s lipid grams. A line like “3.5% or more” is a legal minimum — put that in ingredients.",
  per100Short: "Per 100 ml",
  fieldFat: "Fat",
  fieldProtein: "Protein",
  fieldCarbs: "Carbs",
  fieldCalories: "Calories",
  unitG: "g",
  unitKcal: "kcal",
  fieldDate: "Date",
  fieldPlace: "Place",
  fieldPlacePh: "e.g. Kyoto Station",
  fieldRating: "Rating",
  fieldFlavor: "Flavor",
  fieldFlavorPh: "Sweetness, aroma, anything odd",
  fieldTexture: "Texture",
  fieldTexturePh: "Thick, thin, clean, heavy",
  fieldBuyAgain: "Buy it again?",
  buyYes: "Buy again",
  buyMaybe: "Maybe",
  buyNo: "Not again",
  errName: "Enter the Japanese name",
  errBrand: "Enter the brand",
  errRating: "Pick a star rating",
  errBuyAgain: "Choose whether you’d buy it again",
  errPlace: "Enter a place",
  errDate: "Choose a date",
  errNumber: "Enter a number that is 0 or more",
  required: "Required",
  ingredientsEmpty: "No ingredients yet.",
  nutritionEmpty: "No nutrition yet.",
  whereEmpty: "No place yet.",
  sectionIngredients: "Ingredients",
  sectionNutrition: "Nutrition",
  sectionWhere: "Where",
  sectionNotes: "Tasting notes",
  noNotesYet: "Nothing written for this bottle yet.",
  deleteProduct: "Delete this milk",
  deleteProductTitle: "Delete this milk?",
  deleteProductBody: "This also deletes {n} tastings. It can’t be undone.",
  deleteProductBodyNone: "This can’t be undone.",
  deleteNote: "Delete this note",
  deleteNoteTitle: "Delete this note?",
  deleteNoteBody: "This can’t be undone.",
  seenAt: "Seen at {place}",
  fatShort: "{n}g fat",
  starsLabel: "Rating",
  ratingOf: "{n} / 5",
  persistError: "Couldn’t save to this browser. This change might not stick.",
  missingTitle: "That page isn’t here",
  missingBody: "It may already have been deleted.",
  backHome: "Back to milk",
  noteOf: "This note is for",
};

type I18nValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: MessageKey, vars?: Record<string, string | number>) => string;
};

const I18nContext = createContext<I18nValue | null>(null);

function loadLang(): Lang {
  try {
    const stored = localStorage.getItem(LANG_KEY);
    if (stored === "en" || stored === "zh-Hant") return stored;
  } catch {
    /* Ignore storage failures and stay on Traditional Chinese. */
  }
  return "zh-Hant";
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(loadLang);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {
      /* Language still switches for this visit. */
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === "en" ? "en" : "zh-Hant";
  }, [lang]);

  const value = useMemo<I18nValue>(() => {
    return {
      lang,
      setLang,
      t: (key, vars) => {
        let text: string = lang === "en" ? en[key] : zh[key];
        if (vars) {
          for (const [name, replacement] of Object.entries(vars)) {
            text = text.replaceAll(`{${name}}`, String(replacement));
          }
        }
        return text;
      },
    };
  }, [lang, setLang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const value = useContext(I18nContext);
  if (!value) throw new Error("useI18n must be used within I18nProvider");
  return value;
}
