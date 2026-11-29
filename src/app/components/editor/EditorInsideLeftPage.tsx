"use client";

import type { CardLanguage, CardOption } from "../../../lib/card-types";

import type {
  EditorPosition,
  EditorSideState,
  EditorStickerChanges,
  EditorTextBoxChanges,
  EditorTextLayer,
} from "../../../lib/card-editor";

import type { EditorPhotoChanges } from "../../../lib/card-editor";

import CardComposition from "../CardComposition";

type SelectedEditorLayer = "photo" | "text" | "sticker";

interface EditorInsideLeftPageProps {
  card: CardOption;
  language: CardLanguage;
  inside: EditorSideState;

  interactive?: boolean;
  showEditGuides?: boolean;

  activeTextLayer?: EditorTextLayer;
  selectedLayer?: SelectedEditorLayer;
  selectedStickerId?: string | null;
  selectedTextBoxId?: string | null;

  onTextBoxSelect?: (textBoxId: string) => void;

  onTextBoxChange?: (
    textBoxId: string,
    changes: EditorTextBoxChanges,
    recordHistory: boolean,
  ) => void;

  onTextBoxRemove?: (textBoxId: string) => void;

  onRequestLayoutText?: (slot: "single" | "top" | "middle" | "bottom") => void;

  onTextSelect?: (layer: EditorTextLayer) => void;

  onTextPositionChange?: (
    layer: EditorTextLayer,
    position: EditorPosition,
    recordHistory: boolean,
  ) => void;

  onRequestPhoto?: () => void;

  onRequestSticker?: (position: EditorPosition) => void;

  onRemoveStickerSlot?: (slot: "top" | "photo" | "bottom") => void;

  onPhotoSelect?: () => void;

  onPhotoPositionChange?: (
    changes: EditorPhotoChanges,
    recordHistory: boolean,
  ) => void;

  onPhotoRemove?: () => void;

  onStickerSelect?: (stickerId: string) => void;

  onStickerChange?: (
    stickerId: string,
    changes: EditorStickerChanges,
    recordHistory: boolean,
  ) => void;

  onStickerRemove?: (stickerId: string) => void;
}

export default function EditorInsideLeftPage({
  card,
  language,
  inside,
  interactive = false,
  showEditGuides = false,
  activeTextLayer = "message",
  selectedLayer = "text",
  selectedStickerId = null,
  selectedTextBoxId = null,
  onTextBoxSelect,
  onTextBoxChange,
  onTextBoxRemove,
  onRequestLayoutText,
  onTextSelect,
  onTextPositionChange,
  onRequestPhoto,
  onRequestSticker,
  onRemoveStickerSlot,
  onPhotoSelect,
  onPhotoPositionChange,
  onPhotoRemove,
  onStickerSelect,
  onStickerChange,
  onStickerRemove,
}: EditorInsideLeftPageProps) {
  return (
    <section
      aria-label="Inside left page"
      data-editor-physical-page="inside-left"
      className="relative h-full min-h-0 w-full overflow-hidden border border-[#ded5c8] bg-white"
    >
      <CardComposition
        card={card}
        language={language}
        cardSide="inside"
        side={inside}
        interactive={interactive}
        showEditGuides={showEditGuides}
        showAddPlaceholders={true}
        activeTextLayer={activeTextLayer}
        selectedLayer={selectedLayer}
        selectedStickerId={selectedStickerId}
        selectedTextBoxId={selectedTextBoxId}
        onTextBoxSelect={onTextBoxSelect}
        onTextBoxChange={onTextBoxChange}
        onTextBoxRemove={onTextBoxRemove}
        onRequestLayoutText={onRequestLayoutText}
        onTextSelect={onTextSelect}
        onTextPositionChange={onTextPositionChange}
        onRequestPhoto={onRequestPhoto}
        onRequestSticker={onRequestSticker}
        onRemoveStickerSlot={onRemoveStickerSlot}
        onPhotoSelect={onPhotoSelect}
        onPhotoPositionChange={onPhotoPositionChange}
        onPhotoRemove={onPhotoRemove}
        onStickerSelect={onStickerSelect}
        onStickerChange={onStickerChange}
        onStickerRemove={onStickerRemove}
      />
    </section>
  );
}
