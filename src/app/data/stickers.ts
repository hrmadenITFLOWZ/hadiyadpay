import type { CardLanguage } from "../../lib/card-types";

export type StickerCategory =
  | "wedding-henna"
  | "eid"
  | "love"
  | "heritage"
  | "birthday"
  | "flowers"
  | "celebration"
  | "graduation"
  | "general";

export interface StickerAsset {
  id: string;

  category: StickerCategory;

  src: string;

  label: Record<CardLanguage, string>;

  defaultWidth: number;

  defaultScale?: number;

  defaultRotation?: number;

  keywords: string[];
}

export interface StickerCategoryDefinition {
  id: StickerCategory;

  label: Record<CardLanguage, string>;

  description: Record<CardLanguage, string>;

  enabled: boolean;
}

export const stickerCategories: StickerCategoryDefinition[] = [
  {
    id: "wedding-henna",

    label: {
      so: "Aroos & Xinna",

      en: "Wedding & Henna",

      nl: "Wedding & Henna",
    },

    description: {
      so: "Qurxin loogu talagalay arooska iyo xinnada.",

      en: "Elegant details for wedding and henna cards.",

      nl: "Elegante details voor Wedding & Henna-kaarten.",
    },

    enabled: true,
  },

  {
    id: "eid",

    label: {
      so: "Ciid",

      en: "Eid",

      nl: "Eid",
    },

    description: {
      so: "Qurxin loogu talagalay munaasabadaha Ciidda.",

      en: "Decorative details for Eid moments.",

      nl: "Decoratieve details voor Eid-momenten.",
    },

    enabled: true,
  },

  {
    id: "love",

    label: {
      so: "Jacayl",

      en: "Love",

      nl: "Liefde",
    },

    description: {
      so: "Qurxin loogu talagalay farriimaha jacaylka.",

      en: "Warm details for meaningful love cards.",

      nl: "Warme details voor persoonlijke liefdeskaarten.",
    },

    enabled: true,
  },

  {
    id: "heritage",

    label: {
      so: "Hidaha",

      en: "Heritage",

      nl: "Heritage",
    },

    description: {
      so: "Qurxin leh muuqaal dhaqameed.",

      en: "Decorative details inspired by heritage.",

      nl: "Decoratieve details geÃ¯nspireerd op heritage.",
    },

    enabled: true,
  },

  {
    id: "birthday",

    label: {
      so: "Dhalasho",

      en: "Birthday",

      nl: "Verjaardag",
    },

    description: {
      so: "Qurxin loogu talagalay maalmaha dhalashada.",

      en: "Playful details for birthday cards.",

      nl: "Speelse details voor verjaardagskaarten.",
    },

    enabled: true,
  },

  {
    id: "flowers",

    label: {
      so: "Ubaxyo",
      en: "Flowers",
      nl: "Bloemen",
    },

    description: {
      so: "Ubaxyo iyo laamo qurux badan oo loogu talagalay kaarar kala duwan.",
      en: "Elegant floral details for meaningful cards.",
      nl: "Elegante bloemdetails voor betekenisvolle kaarten.",
    },

    enabled: true,
  },

  {
    id: "celebration",

    label: {
      so: "Dabaaldeg",
      en: "Celebration",
      nl: "Feestelijk",
    },

    description: {
      so: "Qurxin loogu talagalay dabaaldegyada iyo munaasabadaha gaarka ah.",
      en: "Festive details for celebrations and special moments.",
      nl: "Feestelijke details voor vieringen en bijzondere momenten.",
    },

    enabled: true,
  },
  {
    id: "graduation",

    label: {
      so: "Qalin-jabin",

      en: "Graduation",

      nl: "Afstuderen",
    },

    description: {
      so: "Qurxin loogu talagalay qalin-jabinta.",

      en: "Celebratory details for graduation cards.",

      nl: "Feestelijke details voor afstudeerkaarten.",
    },

    enabled: false,
  },

  {
    id: "general",

    label: {
      so: "Guud",

      en: "Everyday",

      nl: "Algemeen",
    },

    description: {
      so: "Qurxin ku habboon kaarar kala duwan.",

      en: "Versatile details for every kind of card.",

      nl: "Veelzijdige details voor verschillende kaarten.",
    },

    enabled: true,
  },
];

export const stickerAssets: StickerAsset[] = [
  {
    id: "myhadiyad-heart-burgundy",
    category: "love",
    src: "/stickers/pack-01/heart-burgundy.webp",
    label: {
      so: "Wadne burgundy ah",
      en: "Burgundy heart",
      nl: "Bordeauxrood hart",
    },
    defaultWidth: 24,
    defaultScale: 1,
    defaultRotation: 0,
    keywords: ["heart", "love", "burgundy", "romantic", "liefde", "wadne"],
  },

  {
    id: "myhadiyad-hearts-dusty-pink",
    category: "love",
    src: "/stickers/pack-01/hearts-dusty-pink.webp",
    label: {
      so: "Wadno casaan khafiif ah",
      en: "Dusty pink hearts",
      nl: "Oudroze hartjes",
    },
    defaultWidth: 24,
    defaultScale: 1,
    defaultRotation: 0,
    keywords: ["hearts", "love", "pink", "romantic", "liefde", "wadno"],
  },

  {
    id: "myhadiyad-star-antique-gold",
    category: "celebration",
    src: "/stickers/pack-01/star-antique-gold.webp",
    label: {
      so: "Xiddig dahab qadiimi ah",
      en: "Antique gold star",
      nl: "Antiek gouden ster",
    },
    defaultWidth: 24,
    defaultScale: 1,
    defaultRotation: 0,
    keywords: ["star", "gold", "celebration", "sparkle", "ster", "xiddig"],
  },

  {
    id: "myhadiyad-sparkles-gold",
    category: "celebration",
    src: "/stickers/pack-01/sparkles-gold.webp",
    label: {
      so: "Iftiin dahab ah",
      en: "Golden sparkles",
      nl: "Gouden glinsters",
    },
    defaultWidth: 24,
    defaultScale: 1,
    defaultRotation: 0,
    keywords: [
      "sparkles",
      "gold",
      "celebration",
      "shine",
      "glinsters",
      "iftiin",
    ],
  },

  {
    id: "myhadiyad-bow-dusty-rose",
    category: "celebration",
    src: "/stickers/pack-01/bow-dusty-rose.webp",
    label: {
      so: "Qaanso rose ah",
      en: "Dusty rose bow",
      nl: "Oudroze strik",
    },
    defaultWidth: 24,
    defaultScale: 1,
    defaultRotation: 0,
    keywords: ["bow", "ribbon", "rose", "gift", "strik", "qaanso"],
  },

  {
    id: "myhadiyad-gift-burgundy-gold",
    category: "celebration",
    src: "/stickers/pack-01/gift-burgundy-gold.webp",
    label: {
      so: "Hadiyad burgundy iyo dahab ah",
      en: "Burgundy and gold gift",
      nl: "Bordeauxrood en gouden cadeau",
    },
    defaultWidth: 24,
    defaultScale: 1,
    defaultRotation: 0,
    keywords: ["gift", "present", "gold", "burgundy", "cadeau", "hadiyad"],
  },

  {
    id: "myhadiyad-confetti-celebration",
    category: "celebration",
    src: "/stickers/pack-01/confetti-celebration.webp",
    label: {
      so: "Confetti dabaaldeg",
      en: "Celebration confetti",
      nl: "Feestelijke confetti",
    },
    defaultWidth: 24,
    defaultScale: 1,
    defaultRotation: 0,
    keywords: ["confetti", "celebration", "party", "feest", "dabaaldeg"],
  },

  {
    id: "myhadiyad-flower-burgundy-sprig",
    category: "flowers",
    src: "/stickers/pack-01/flower-burgundy-sprig.webp",
    label: {
      so: "Laanta ubaxa burgundy",
      en: "Burgundy flower sprig",
      nl: "Bordeauxrood bloemtakje",
    },
    defaultWidth: 24,
    defaultScale: 1,
    defaultRotation: -8,
    keywords: ["flower", "sprig", "burgundy", "floral", "bloem", "ubax"],
  },

  {
    id: "myhadiyad-jasmine-cream",
    category: "flowers",
    src: "/stickers/pack-01/jasmine-cream.webp",
    label: {
      so: "Jasmine kareem ah",
      en: "Cream jasmine",
      nl: "Crèmekleurige jasmijn",
    },
    defaultWidth: 24,
    defaultScale: 1,
    defaultRotation: 0,
    keywords: ["jasmine", "cream", "flower", "floral", "jasmijn", "ubax"],
  },

  {
    id: "myhadiyad-olive-branch",
    category: "flowers",
    src: "/stickers/pack-01/olive-branch.webp",
    label: {
      so: "Laanta saytuunka",
      en: "Olive branch",
      nl: "Olijftak",
    },
    defaultWidth: 24,
    defaultScale: 1,
    defaultRotation: -10,
    keywords: ["olive", "branch", "botanical", "peace", "olijftak", "saytuun"],
  },

  {
    id: "myhadiyad-floral-corner",
    category: "flowers",
    src: "/stickers/pack-01/floral-corner.webp",
    label: {
      so: "Gees ubax leh",
      en: "Floral corner",
      nl: "Bloemenhoek",
    },
    defaultWidth: 24,
    defaultScale: 1,
    defaultRotation: 0,
    keywords: [
      "floral",
      "corner",
      "flower",
      "decoration",
      "bloemenhoek",
      "ubax",
    ],
  },

  {
    id: "myhadiyad-heritage-vase-flowers",
    category: "heritage",
    src: "/stickers/pack-01/heritage-vase-flowers.webp",
    label: {
      so: "Weel dhaqameed ubax leh",
      en: "Heritage vase with flowers",
      nl: "Heritage vaas met bloemen",
    },
    defaultWidth: 24,
    defaultScale: 1,
    defaultRotation: 0,
    keywords: ["heritage", "vase", "flowers", "culture", "vaas", "dhaqan"],
  },

  {
    id: "myhadiyad-doves-olive",
    category: "wedding-henna",
    src: "/stickers/pack-01/doves-olive.webp",
    label: {
      so: "Qoolley iyo laan saytuun",
      en: "Doves and olive branch",
      nl: "Duiven met olijftak",
    },
    defaultWidth: 24,
    defaultScale: 1,
    defaultRotation: 0,
    keywords: ["doves", "olive", "wedding", "peace", "duiven", "aroos"],
  },

  {
    id: "myhadiyad-dates-bowl",
    category: "eid",
    src: "/stickers/pack-01/dates-bowl.webp",
    label: {
      so: "Baaquli timir ah",
      en: "Bowl of dates",
      nl: "Schaal met dadels",
    },
    defaultWidth: 24,
    defaultScale: 1,
    defaultRotation: 0,
    keywords: ["dates", "bowl", "eid", "ramadan", "dadels", "timir"],
  },

  {
    id: "myhadiyad-birthday-cake",
    category: "birthday",
    src: "/stickers/pack-01/birthday-cake.webp",
    label: {
      so: "Keeg dhalasho",
      en: "Birthday cake",
      nl: "Verjaardagstaart",
    },
    defaultWidth: 24,
    defaultScale: 1,
    defaultRotation: 0,
    keywords: ["birthday", "cake", "celebration", "taart", "dhalasho", "keeg"],
  },

  {
    id: "myhadiyad-balloons-pastel",
    category: "birthday",
    src: "/stickers/pack-01/balloons-pastel.webp",
    label: {
      so: "Buufinno pastel ah",
      en: "Pastel balloons",
      nl: "Pastelkleurige ballonnen",
    },
    defaultWidth: 24,
    defaultScale: 1,
    defaultRotation: 0,
    keywords: [
      "balloons",
      "birthday",
      "pastel",
      "party",
      "ballonnen",
      "buufin",
    ],
  },

  {
    id: "myhadiyad-wedding-rings",
    category: "wedding-henna",
    src: "/stickers/pack-01/wedding-rings.webp",
    label: {
      so: "Faraanti aroos",
      en: "Wedding rings",
      nl: "Trouwringen",
    },
    defaultWidth: 24,
    defaultScale: 1,
    defaultRotation: 0,
    keywords: ["wedding", "rings", "marriage", "gold", "trouwringen", "aroos"],
  },

  {
    id: "myhadiyad-floral-sprig",
    category: "flowers",
    src: "/stickers/pack-01/floral-sprig-01.webp",
    label: {
      so: "Laanta ubaxa",
      en: "Floral sprig",
      nl: "Bloemtakje",
    },
    defaultWidth: 24,
    defaultScale: 1,
    defaultRotation: 0,
    keywords: ["flower", "floral", "sprig", "branch", "bloem", "ubax"],
  },

  {
    id: "myhadiyad-floral-wreath",
    category: "flowers",
    src: "/stickers/pack-01/floral-wreath.webp",
    label: {
      so: "Ubax wareegsan",
      en: "Floral wreath",
      nl: "Bloemenkrans",
    },
    defaultWidth: 24,
    defaultScale: 1,
    defaultRotation: 0,
    keywords: ["flower", "floral", "wreath", "flowers", "bloemenkrans", "ubax"],
  },

  {
    id: "myhadiyad-flower-bouquet",
    category: "flowers",
    src: "/stickers/pack-01/flower-bouquet.webp",
    label: {
      so: "Ubaxyo",
      en: "Flower bouquet",
      nl: "Boeket bloemen",
    },
    defaultWidth: 24,
    defaultScale: 1,
    defaultRotation: 0,
    keywords: ["flowers", "bouquet", "floral", "boeket", "bloemen", "ubax"],
  },

  {
    id: "myhadiyad-ramadan-lantern",
    category: "eid",
    src: "/stickers/pack-01/ramadan-lantern.webp",
    label: {
      so: "Faynuus Ramadan",
      en: "Ramadan lantern",
      nl: "Ramadan lantaarn",
    },
    defaultWidth: 24,
    defaultScale: 1,
    defaultRotation: 0,
    keywords: ["ramadan", "lantern", "eid", "fanous", "lantaarn", "faynuus"],
  },

  {
    id: "myhadiyad-tea-glass",
    category: "eid",
    src: "/stickers/pack-01/tea-glass.webp",
    label: {
      so: "Koob shaah",
      en: "Tea glass",
      nl: "Theeglas",
    },
    defaultWidth: 24,
    defaultScale: 1,
    defaultRotation: 0,
    keywords: ["tea", "glass", "eid", "ramadan", "thee", "shaah"],
  },
];

export function getStickerAsset(stickerId: string): StickerAsset | null {
  return stickerAssets.find((sticker) => sticker.id === stickerId) ?? null;
}

export function getStickersByCategory(
  category: StickerCategory,
): StickerAsset[] {
  return stickerAssets.filter((sticker) => sticker.category === category);
}

export function getEnabledStickerCategories(): StickerCategoryDefinition[] {
  return stickerCategories.filter((category) => category.enabled);
}

export function getStickerLabel(
  sticker: StickerAsset,
  language: CardLanguage,
): string {
  return sticker.label[language];
}

export function searchStickers(
  query: string,
  language: CardLanguage,
): StickerAsset[] {
  const normalizedQuery = query.trim().toLowerCase();

  if (!normalizedQuery) {
    return stickerAssets;
  }

  return stickerAssets.filter((sticker) => {
    const label = sticker.label[language].toLowerCase();

    const category = sticker.category.toLowerCase();

    const keywordMatch = sticker.keywords.some((keyword) =>
      keyword.toLowerCase().includes(normalizedQuery),
    );

    return (
      label.includes(normalizedQuery) ||
      category.includes(normalizedQuery) ||
      keywordMatch
    );
  });
}
