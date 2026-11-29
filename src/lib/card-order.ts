import { isEditorTextFontFamily } from "./card-editor";
import {
  createEditorRuntimeState,
  editorColorOptions,
  MAX_STICKERS_PER_SIDE,
  PHOTO_SCALE_MAX,
  PHOTO_SCALE_MIN,
  STICKER_ROTATION_MAX,
  STICKER_ROTATION_MIN,
  STICKER_SCALE_MAX,
  STICKER_SCALE_MIN,
  type EditorDraft,
  type EditorPhotoFrameSize,
  type EditorPhotoLayer,
  type EditorPosition,
  type EditorSideState,
  type EditorSticker,
  type EditorTextBox,
  type EditorTextFontFamily,
  type EditorTextLayer,
  type EditorTextStyle,
} from "./card-editor";

import type { CardLanguage, CardOption } from "./card-types";

type SerializableEditorPhoto = Omit<
  EditorPhotoLayer,
  "src" | "requiresReselection"
>;

type SerializableEditorSide = Omit<EditorSideState, "photo"> & {
  photo: SerializableEditorPhoto | null;
};

export interface SerializableOrderDraft extends Omit<
  EditorDraft,
  "front" | "insideLeft" | "inside"
> {
  front: SerializableEditorSide;

  insideLeft: SerializableEditorSide;

  inside: SerializableEditorSide;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function boundedNumber(
  value: unknown,
  min: number,
  max: number,
  fallback: number,
): number {
  const parsed = Number(value);

  return Number.isFinite(parsed)
    ? Math.min(Math.max(parsed, min), max)
    : fallback;
}

function boundedInteger(
  value: unknown,
  min: number,
  max: number,
  fallback: number,
): number {
  return Math.round(boundedNumber(value, min, max, fallback));
}

function parsePhotoFrameSize(value: unknown): EditorPhotoFrameSize {
  if (value === "small" || value === "medium") {
    return value;
  }

  return "large";
}

function createFallbackPhotoLayer(): EditorPhotoLayer {
  return {
    width: 1200,

    height: 1200,

    scale: 1,

    x: 50,

    y: 50,

    rotation: 0,

    frameX: 50,
    frameY: 50,
    frameWidth: 42,
    frameHeight: 42,
    frameSize: "large",

    requiresReselection: false,
  };
}

function parseStyle(
  value: unknown,
  fallback: EditorTextStyle,
): EditorTextStyle {
  if (!isRecord(value)) {
    return fallback;
  }

  const legacyFamilyMap: Record<string, EditorTextFontFamily> = {
    sans: "poppins-regular",
    serif: "life-savers-bold",
    mono: "nothing-you-could-do",
  };

  const family: EditorTextFontFamily = isEditorTextFontFamily(value.family)
    ? value.family
    : (legacyFamilyMap[String(value.family)] ?? fallback.family);

  return {
    color:
      typeof value.color === "string" &&
      editorColorOptions.includes(value.color)
        ? value.color
        : fallback.color,

    align:
      value.align === "left" || value.align === "right"
        ? value.align
        : "center",

    size: boundedNumber(value.size, 18, 52, fallback.size),

    family,

    bold: value.bold === true,

    italic: value.italic === true,

    underline: value.underline === true,
  };
}

function parsePosition(
  value: unknown,
  fallback: EditorPosition,
): EditorPosition {
  if (!isRecord(value)) {
    return fallback;
  }

  return {
    x: boundedNumber(value.x, 0, 100, fallback.x),

    y: boundedNumber(value.y, 0, 100, fallback.y),
  };
}

function isValidStickerPath(value: string): boolean {
  if (!value.startsWith("/stickers/")) {
    return false;
  }

  if (
    value.includes("..") ||
    value.includes("\\") ||
    value.includes("?") ||
    value.includes("#")
  ) {
    return false;
  }

  return /^\/stickers\/[a-zA-Z0-9/_-]+\.(png|webp|svg)$/i.test(value);
}

function parseSticker(
  value: unknown,
  fallbackZIndex: number,
): EditorSticker | null {
  if (!isRecord(value)) {
    return null;
  }

  const id = value.id;

  const assetId = value.assetId;

  const src = value.src;

  if (
    typeof id !== "string" ||
    id.length === 0 ||
    id.length > 120 ||
    typeof assetId !== "string" ||
    assetId.length === 0 ||
    assetId.length > 120 ||
    typeof src !== "string" ||
    src.length === 0 ||
    src.length > 500 ||
    !isValidStickerPath(src)
  ) {
    return null;
  }

  return {
    id,

    assetId,

    src,

    x: boundedNumber(value.x, 0, 100, 50),

    y: boundedNumber(value.y, 0, 100, 50),

    width: boundedNumber(value.width, 4, 60, 20),

    scale: boundedNumber(value.scale, STICKER_SCALE_MIN, STICKER_SCALE_MAX, 1),

    rotation: boundedNumber(
      value.rotation,
      STICKER_ROTATION_MIN,
      STICKER_ROTATION_MAX,
      0,
    ),

    zIndex: boundedInteger(value.zIndex, 1, 1000, fallbackZIndex),

    label:
      typeof value.label === "string" ? value.label.slice(0, 120) : undefined,
  };
}

function parseStickers(value: unknown): EditorSticker[] {
  /*
   * Bestaande orders bevatten nog geen
   * stickers. Een ontbrekend veld wordt
   * daarom veilig als lege array behandeld.
   */
  if (value === undefined || value === null) {
    return [];
  }

  if (!Array.isArray(value)) {
    throw new Error("Invalid card stickers");
  }

  if (value.length > MAX_STICKERS_PER_SIDE) {
    throw new Error(
      `A maximum of ${MAX_STICKERS_PER_SIDE} stickers is allowed per card side`,
    );
  }

  const stickers: EditorSticker[] = [];

  const usedIds = new Set<string>();

  for (const rawSticker of value) {
    const sticker = parseSticker(rawSticker, stickers.length + 1);

    if (!sticker) {
      throw new Error("Invalid card sticker");
    }

    if (usedIds.has(sticker.id)) {
      throw new Error("Duplicate card sticker");
    }

    usedIds.add(sticker.id);

    stickers.push(sticker);
  }

  /*
   * Houd de z-volgorde stabiel en compact.
   */
  return stickers
    .sort((first, second) => first.zIndex - second.zIndex)
    .map((sticker, index) => ({
      ...sticker,

      zIndex: index + 1,
    }));
}

function parseSide(
  value: unknown,
  fallback: EditorSideState,
  hasPhotoFile: boolean,
  strictPhotoValidation: boolean,
): EditorSideState {
  if (!isRecord(value)) {
    throw new Error("Invalid card side");
  }

  const recipient = value.recipient;

  const sender = value.sender;

  const message = value.message;

  if (
    typeof recipient !== "string" ||
    recipient.length > 80 ||
    typeof sender !== "string" ||
    sender.length > 80 ||
    typeof message !== "string" ||
    message.length > 800
  ) {
    throw new Error("Invalid card text");
  }

  const styles = isRecord(value.textStyles) ? value.textStyles : {};

  const legacyStyle = parseStyle(value.textStyle, fallback.textStyle);

  const textStyles = (["recipient", "sender", "message"] as const).reduce(
    (result, layer) => {
      result[layer] = parseStyle(
        styles[layer],

        fallback.textStyles[layer] ?? legacyStyle,
      );

      return result;
    },

    {} as Record<EditorTextLayer, EditorTextStyle>,
  );

  const positions = isRecord(value.textPositions) ? value.textPositions : {};

  const textPositions = (["recipient", "sender", "message"] as const).reduce(
    (result, layer) => {
      result[layer] = parsePosition(
        positions[layer],

        fallback.textPositions[layer],
      );

      return result;
    },

    {} as Record<EditorTextLayer, EditorPosition>,
  );

  const textBoxes: EditorTextBox[] = Array.isArray(value.textBoxes)
    ? value.textBoxes.slice(0, 20).flatMap((rawTextBox, index) => {
        if (!isRecord(rawTextBox)) {
          return [];
        }

        const id =
          typeof rawTextBox.id === "string" &&
          rawTextBox.id.length > 0 &&
          rawTextBox.id.length <= 120
            ? rawTextBox.id
            : `legacy-text-${index + 1}`;

        const style = parseStyle(rawTextBox.style, fallback.textStyle);

        return [
          {
            id,

            value:
              typeof rawTextBox.value === "string"
                ? rawTextBox.value.slice(0, 800)
                : "",

            x: boundedNumber(rawTextBox.x, 0, 100, 50),

            y: boundedNumber(rawTextBox.y, 0, 100, 50),

            width: boundedNumber(rawTextBox.width, 12, 92, 62),

            height: boundedNumber(rawTextBox.height, 8, 92, 18),

            scale: boundedNumber(rawTextBox.scale, 0.4, 3, 1),

            rotation: boundedNumber(rawTextBox.rotation, -180, 180, 0),

            verticalAlign:
              rawTextBox.verticalAlign === "top" ||
              rawTextBox.verticalAlign === "bottom"
                ? rawTextBox.verticalAlign
                : "middle",

            layoutSlot:
              rawTextBox.layoutSlot === "single" ||
              rawTextBox.layoutSlot === "top" ||
              rawTextBox.layoutSlot === "middle" ||
              rawTextBox.layoutSlot === "bottom"
                ? rawTextBox.layoutSlot
                : undefined,
            zIndex: boundedInteger(rawTextBox.zIndex, 1, 1000, index + 1),

            style,
          },
        ];
      })
    : [];

  const stickers = parseStickers(value.stickers);

  let photo: EditorPhotoLayer | null = null;

  const hasSerializedPhoto = value.photo !== null && value.photo !== undefined;

  if (hasSerializedPhoto && hasPhotoFile) {
    if (!isRecord(value.photo)) {
      if (strictPhotoValidation) {
        throw new Error("Reselect the card photo before checkout");
      }

      photo = createFallbackPhotoLayer();
    } else {
      photo = {
        width: boundedNumber(value.photo.width, 1, 12000, 1200),

        height: boundedNumber(value.photo.height, 1, 12000, 1200),

        scale: boundedNumber(
          value.photo.scale,
          PHOTO_SCALE_MIN,
          PHOTO_SCALE_MAX,
          1,
        ),

        x: boundedNumber(value.photo.x, 0, 100, 50),

        y: boundedNumber(value.photo.y, 0, 100, 50),

        rotation: boundedNumber(value.photo.rotation, -180, 180, 0),

        frameX: boundedNumber(value.photo.frameX, 0, 100, 50),

        frameY: boundedNumber(value.photo.frameY, 0, 100, 50),

        frameWidth: boundedNumber(value.photo.frameWidth, 12, 92, 42),

        frameHeight: boundedNumber(value.photo.frameHeight, 12, 92, 42),

        frameSize: parsePhotoFrameSize(value.photo.frameSize),

        requiresReselection: false,
      };
    }
  } else if (hasSerializedPhoto && !hasPhotoFile) {
    if (strictPhotoValidation) {
      throw new Error("Reselect the card photo before checkout");
    }

    photo = null;
  } else if (!hasSerializedPhoto && hasPhotoFile) {
    /*
     * Bestaande bestellingen kunnen een
     * opgeslagen fotobestand hebben zonder
     * photo-metadata in customization.
     */
    if (strictPhotoValidation) {
      throw new Error("Unexpected card photo");
    }

    photo = createFallbackPhotoLayer();
  }

  return {
    pageLayout:
      value.pageLayout === "single-text" || value.pageLayout === "triple-text"
        ? value.pageLayout
        : "blank",

    recipient,

    sender,

    message,

    textStyle: legacyStyle,

    textStyles,

    textPositions,

    textBoxes,

    photo,

    stickers,
  };
}

export function serializeEditorDraft(
  draft: EditorDraft,
): SerializableOrderDraft {
  const serializeSticker = (sticker: EditorSticker): EditorSticker => ({
    id: sticker.id,

    assetId: sticker.assetId,

    src: sticker.src,

    x: boundedNumber(sticker.x, 0, 100, 50),

    y: boundedNumber(sticker.y, 0, 100, 50),

    width: boundedNumber(sticker.width, 4, 60, 20),

    scale: boundedNumber(
      sticker.scale,
      STICKER_SCALE_MIN,
      STICKER_SCALE_MAX,
      1,
    ),

    rotation: boundedNumber(
      sticker.rotation,
      STICKER_ROTATION_MIN,
      STICKER_ROTATION_MAX,
      0,
    ),

    zIndex: boundedInteger(sticker.zIndex, 1, 1000, 1),

    label:
      typeof sticker.label === "string"
        ? sticker.label.slice(0, 120)
        : undefined,
  });

  const serializeSide = (side: EditorSideState): SerializableEditorSide => ({
    pageLayout: side.pageLayout,

    recipient: side.recipient,

    sender: side.sender,

    message: side.message,

    textStyle: side.textStyle,

    textStyles: side.textStyles,

    textPositions: side.textPositions,

    textBoxes: (side.textBoxes ?? []).slice(0, 20).map((textBox) => ({
      id: textBox.id,

      value: textBox.value.slice(0, 800),

      x: boundedNumber(textBox.x, 0, 100, 50),

      y: boundedNumber(textBox.y, 0, 100, 50),

      width: boundedNumber(textBox.width, 12, 92, 62),

      height: boundedNumber(textBox.height, 8, 92, 18),

      scale: boundedNumber(textBox.scale, 0.4, 3, 1),

      rotation: boundedNumber(textBox.rotation, -180, 180, 0),

      verticalAlign:
        textBox.verticalAlign === "top" || textBox.verticalAlign === "bottom"
          ? textBox.verticalAlign
          : "middle",

      layoutSlot:
        textBox.layoutSlot === "single" ||
        textBox.layoutSlot === "top" ||
        textBox.layoutSlot === "middle" ||
        textBox.layoutSlot === "bottom"
          ? textBox.layoutSlot
          : undefined,
      zIndex: boundedInteger(textBox.zIndex, 1, 1000, 1),

      style: textBox.style,
    })),

    stickers: (side.stickers ?? [])
      .slice(0, MAX_STICKERS_PER_SIDE)
      .map(serializeSticker),

    photo: side.photo
      ? {
          width: side.photo.width,

          height: side.photo.height,

          scale: side.photo.scale,

          x: side.photo.x,

          y: side.photo.y,

          rotation: side.photo.rotation,

          frameX: side.photo.frameX,
          frameY: side.photo.frameY,
          frameWidth: side.photo.frameWidth,
          frameHeight: side.photo.frameHeight,

          frameSize: side.photo.frameSize,
        }
      : null,
  });

  return {
    side: draft.side,

    insidePage: draft.insidePage,

    previewMode: draft.previewMode,

    front: serializeSide(draft.front),

    insideLeft: serializeSide(draft.insideLeft),

    inside: serializeSide(draft.inside),
  };
}

export function parseOrderDraft(
  value: unknown,
  card: CardOption,
  language: CardLanguage,
  hasFrontPhoto: boolean,
  hasInsidePhoto: boolean,
  strictPhotoValidation = true,
): EditorDraft {
  if (!isRecord(value)) {
    throw new Error("Invalid card draft");
  }

  const defaults = createEditorRuntimeState(card, language).draft;

  /*
   * De huidige database bewaart één fotobestand voor
   * de binnenkant. Bepaal daarom vanuit de opgeslagen
   * draft op welke fysieke binnenpagina dat bestand hoort.
   */
  const rawInsideLeft = isRecord(value.insideLeft) ? value.insideLeft : null;

  const rawInsideRight = isRecord(value.inside) ? value.inside : null;

  const insideLeftExpectsPhoto =
    rawInsideLeft?.photo !== null && rawInsideLeft?.photo !== undefined;

  const insideRightExpectsPhoto =
    rawInsideRight?.photo !== null && rawInsideRight?.photo !== undefined;

  if (insideLeftExpectsPhoto && insideRightExpectsPhoto) {
    throw new Error("Only one inside card photo is currently supported");
  }

  const hasInsideLeftPhoto = hasInsidePhoto && insideLeftExpectsPhoto;

  const hasInsideRightPhoto = hasInsidePhoto && insideRightExpectsPhoto;

  if (hasInsidePhoto && !insideLeftExpectsPhoto && !insideRightExpectsPhoto) {
    throw new Error("Unexpected card photo");
  }

  return {
    side: value.side === "inside" ? "inside" : "front",

    insidePage: value.insidePage === "left" ? "left" : "right",

    /*
     * Opgeslagen bestellingen worden altijd
     * schoon weergegeven zonder editorguides.
     */
    previewMode: "clean",

    front: parseSide(
      value.front,
      defaults.front,
      hasFrontPhoto,
      strictPhotoValidation,
    ),

    /*
     * Backwards compatibility:
     * oudere bestellingen hebben nog geen insideLeft.
     */
    insideLeft:
      value.insideLeft !== undefined
        ? parseSide(
            value.insideLeft,
            defaults.insideLeft,
            hasInsideLeftPhoto,
            strictPhotoValidation,
          )
        : defaults.insideLeft,

    /*
     * De bestaande inside-state blijft Inside right.
     */
    inside: parseSide(
      value.inside,
      defaults.inside,
      hasInsideRightPhoto,
      strictPhotoValidation,
    ),
  };
}
