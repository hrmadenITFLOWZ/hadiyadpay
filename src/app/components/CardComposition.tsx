"use client";

import { useRef, type PointerEvent } from "react";

import type { CardLanguage, CardOption } from "../../lib/card-types";

import {
  PHOTO_FRAME_SIZES,
  type EditorPosition,
  type EditorSideState,
  type EditorSticker,
  type EditorStickerChanges,
  type EditorTextBox,
  type EditorTextBoxChanges,
  type EditorTextLayer,
} from "../../lib/card-editor";

import {
  cardInsideColors,
  getCardComposition,
  type CardSide,
} from "../../lib/card-composition";

import { getCardProductionProfile } from "../../lib/card-production";

import { editorFontDefinitionMap } from "../../lib/editor-fonts";

import CardArtworkLayer from "./CardArtworkLayer";

type SelectedEditorLayer = "photo" | "text" | "sticker";

interface CardCompositionProps {
  card: CardOption;
  language: CardLanguage;
  cardSide: CardSide;
  side: EditorSideState;
  interactive?: boolean;
  showEditGuides?: boolean;
  showAddPlaceholders?: boolean;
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
    position: EditorPosition,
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

interface TextBoxDragState {
  pointerId: number;
  textBoxId: string;

  startClientX: number;
  startClientY: number;

  startX: number;
  startY: number;

  currentX: number;
  currentY: number;

  moved: boolean;
}

interface TextDragState {
  pointerId: number;
  layer: EditorTextLayer;

  startClientX: number;
  startClientY: number;

  startX: number;
  startY: number;

  currentX: number;
  currentY: number;

  moved: boolean;
}

interface PhotoDragState {
  pointerId: number;

  startClientX: number;
  startClientY: number;

  startPhotoX: number;
  startPhotoY: number;

  currentPhotoX: number;
  currentPhotoY: number;

  moved: boolean;
}

interface StickerDragState {
  pointerId: number;
  stickerId: string;

  startClientX: number;
  startClientY: number;

  startX: number;
  startY: number;

  currentX: number;
  currentY: number;

  moved: boolean;
}

const clampPosition = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

export default function CardComposition({
  card,
  language,
  cardSide,
  side,
  interactive = false,
  showEditGuides = false,
  showAddPlaceholders = false,
  activeTextLayer = "message",
  selectedLayer = "text",
  selectedStickerId = null,
  selectedTextBoxId = null,
  onTextBoxSelect,
  onTextBoxChange,
  onTextBoxRemove,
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
}: CardCompositionProps) {
  const textBoxDragRef = useRef<TextBoxDragState | null>(null);

  const textDragRef = useRef<TextDragState | null>(null);

  const photoDragRef = useRef<PhotoDragState | null>(null);

  const stickerDragRef = useRef<StickerDragState | null>(null);

  const layout = getCardComposition(card, cardSide);

  const productionProfile = getCardProductionProfile(card.id);

  const aspectRatio = productionProfile
    ? `${productionProfile.aspectRatio.width} / ${productionProfile.aspectRatio.height}`
    : card.orientation === "portrait"
      ? "1200 / 1464"
      : "1200 / 968";

  /*
   * Oudere drafts en bestaande bestellingen
   * kunnen nog geen stickers-array bevatten.
   */
  const stickers = Array.isArray(side.stickers) ? side.stickers : [];

  const textBoxes = Array.isArray(side.textBoxes) ? side.textBoxes : [];

  const orderedTextBoxes = [...textBoxes].sort(
    (first, second) => first.zIndex - second.zIndex,
  );

  const orderedStickers = [...stickers].sort(
    (first, second) => first.zIndex - second.zIndex,
  );

  const topStickerSlotOccupied = stickers.some(
    (sticker) => sticker.slot === "top",
  );

  const bottomStickerSlotOccupied = stickers.some(
    (sticker) => sticker.slot === "bottom",
  );

  const hiddenStickerSlots = side.hiddenStickerSlots ?? {
    top: false,
    photo: false,
    bottom: false,
  };

  const handleTextBoxPointerDown = (
    event: PointerEvent<HTMLDivElement>,
    textBox: EditorTextBox,
  ) => {
    if (!interactive || !showEditGuides || !onTextBoxChange) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    onTextBoxSelect?.(textBox.id);

    event.currentTarget.setPointerCapture(event.pointerId);

    textBoxDragRef.current = {
      pointerId: event.pointerId,
      textBoxId: textBox.id,

      startClientX: event.clientX,
      startClientY: event.clientY,

      startX: textBox.x,
      startY: textBox.y,

      currentX: textBox.x,
      currentY: textBox.y,

      moved: false,
    };
  };

  const handleTextBoxPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = textBoxDragRef.current;

    if (!drag || drag.pointerId !== event.pointerId || !onTextBoxChange) {
      return;
    }

    const canvas = event.currentTarget.parentElement;

    if (!canvas) {
      return;
    }

    const bounds = canvas.getBoundingClientRect();

    if (bounds.width <= 0 || bounds.height <= 0) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    const deltaX = ((event.clientX - drag.startClientX) / bounds.width) * 100;

    const deltaY = ((event.clientY - drag.startClientY) / bounds.height) * 100;

    const nextX = clampPosition(drag.startX + deltaX, 5, 95);

    const nextY = clampPosition(drag.startY + deltaY, 5, 95);

    drag.currentX = nextX;
    drag.currentY = nextY;

    if (
      Math.abs(event.clientX - drag.startClientX) > 2 ||
      Math.abs(event.clientY - drag.startClientY) > 2
    ) {
      drag.moved = true;
    }

    onTextBoxChange(
      drag.textBoxId,
      {
        x: nextX,
        y: nextY,
      },
      false,
    );
  };

  const finishTextBoxDrag = (event: PointerEvent<HTMLDivElement>) => {
    const drag = textBoxDragRef.current;

    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    if (drag.moved && onTextBoxChange) {
      onTextBoxChange(
        drag.textBoxId,
        {
          x: drag.currentX,
          y: drag.currentY,
        },
        true,
      );
    }

    textBoxDragRef.current = null;
  };

  const handleTextPointerDown = (
    event: PointerEvent<HTMLButtonElement>,
    layer: EditorTextLayer,
  ) => {
    if (!interactive || !showEditGuides || !onTextPositionChange) {
      return;
    }

    const position = side.textPositions[layer];

    event.preventDefault();

    onTextSelect?.(layer);

    event.currentTarget.setPointerCapture(event.pointerId);

    textDragRef.current = {
      pointerId: event.pointerId,

      layer,

      startClientX: event.clientX,

      startClientY: event.clientY,

      startX: position.x,

      startY: position.y,

      currentX: position.x,

      currentY: position.y,

      moved: false,
    };
  };

  const handleTextPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const drag = textDragRef.current;

    if (!drag || drag.pointerId !== event.pointerId || !onTextPositionChange) {
      return;
    }

    const cardElement = event.currentTarget.parentElement;

    if (!cardElement) {
      return;
    }

    const bounds = cardElement.getBoundingClientRect();

    if (bounds.width <= 0 || bounds.height <= 0) {
      return;
    }

    event.preventDefault();

    const deltaX = ((event.clientX - drag.startClientX) / bounds.width) * 100;

    const deltaY = ((event.clientY - drag.startClientY) / bounds.height) * 100;

    const nextX = clampPosition(drag.startX + deltaX, 43, 57);

    const nextY = clampPosition(drag.startY + deltaY, 8, 92);

    drag.currentX = nextX;

    drag.currentY = nextY;

    if (
      Math.abs(event.clientX - drag.startClientX) > 2 ||
      Math.abs(event.clientY - drag.startClientY) > 2
    ) {
      drag.moved = true;
    }

    onTextPositionChange(
      drag.layer,
      {
        x: nextX,

        y: nextY,
      },
      false,
    );
  };

  const finishTextDrag = (event: PointerEvent<HTMLButtonElement>) => {
    const drag = textDragRef.current;

    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    if (drag.moved && onTextPositionChange) {
      onTextPositionChange(
        drag.layer,
        {
          x: drag.currentX,

          y: drag.currentY,
        },
        true,
      );
    }

    textDragRef.current = null;
  };

  const handlePhotoPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (
      !interactive ||
      !showEditGuides ||
      !side.photo ||
      side.photo.requiresReselection ||
      !onPhotoPositionChange
    ) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    onPhotoSelect?.();

    event.currentTarget.setPointerCapture(event.pointerId);

    photoDragRef.current = {
      pointerId: event.pointerId,

      startClientX: event.clientX,
      startClientY: event.clientY,

      startPhotoX: side.photo.x,
      startPhotoY: side.photo.y,

      currentPhotoX: side.photo.x,
      currentPhotoY: side.photo.y,

      moved: false,
    };
  };

  const handlePhotoPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const drag = photoDragRef.current;

    if (!drag || drag.pointerId !== event.pointerId || !onPhotoPositionChange) {
      return;
    }

    const canvas = event.currentTarget.closest(
      "[data-card-composition-canvas]",
    );

    if (!(canvas instanceof HTMLElement)) {
      return;
    }

    const bounds = canvas.getBoundingClientRect();

    if (bounds.width <= 0 || bounds.height <= 0) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    /*
     * object-position beweegt tegengesteld aan de sleepbeweging,
     * zodat de gebruiker de zichtbare foto onder het kader verschuift.
     */
    const deltaX = ((event.clientX - drag.startClientX) / bounds.width) * 100;

    const deltaY = ((event.clientY - drag.startClientY) / bounds.height) * 100;

    const nextX = clampPosition(drag.startPhotoX - deltaX, 0, 100);

    const nextY = clampPosition(drag.startPhotoY - deltaY, 0, 100);

    drag.currentPhotoX = nextX;
    drag.currentPhotoY = nextY;

    if (
      Math.abs(event.clientX - drag.startClientX) > 2 ||
      Math.abs(event.clientY - drag.startClientY) > 2
    ) {
      drag.moved = true;
    }

    onPhotoPositionChange(
      {
        x: nextX,
        y: nextY,
      },
      false,
    );
  };

  const finishPhotoDrag = (event: PointerEvent<HTMLButtonElement>) => {
    const drag = photoDragRef.current;

    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    if (drag.moved && onPhotoPositionChange) {
      onPhotoPositionChange(
        {
          x: drag.currentPhotoX,
          y: drag.currentPhotoY,
        },
        true,
      );
    }

    photoDragRef.current = null;
  };

  const handleStickerPointerDown = (
    event: PointerEvent<HTMLButtonElement>,
    sticker: EditorSticker,
  ) => {
    if (!interactive || !showEditGuides || !onStickerChange) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    onStickerSelect?.(sticker.id);

    event.currentTarget.setPointerCapture(event.pointerId);

    stickerDragRef.current = {
      pointerId: event.pointerId,

      stickerId: sticker.id,

      startClientX: event.clientX,

      startClientY: event.clientY,

      startX: sticker.x,

      startY: sticker.y,

      currentX: sticker.x,

      currentY: sticker.y,

      moved: false,
    };
  };

  const handleStickerPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const drag = stickerDragRef.current;

    if (!drag || drag.pointerId !== event.pointerId || !onStickerChange) {
      return;
    }

    const canvas = event.currentTarget.closest(
      "[data-card-composition-canvas]",
    );

    if (!(canvas instanceof HTMLElement)) {
      return;
    }

    const bounds = canvas.getBoundingClientRect();

    if (bounds.width <= 0 || bounds.height <= 0) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    const deltaX = ((event.clientX - drag.startClientX) / bounds.width) * 100;

    const deltaY = ((event.clientY - drag.startClientY) / bounds.height) * 100;

    /*
     * Een kleine veiligheidsmarge voorkomt
     * dat de sticker volledig buiten de kaart
     * wordt gesleept.
     */
    const nextX = clampPosition(drag.startX + deltaX, 2, 98);

    const nextY = clampPosition(drag.startY + deltaY, 2, 98);

    drag.currentX = nextX;

    drag.currentY = nextY;

    if (
      Math.abs(event.clientX - drag.startClientX) > 2 ||
      Math.abs(event.clientY - drag.startClientY) > 2
    ) {
      drag.moved = true;
    }

    onStickerChange(
      drag.stickerId,
      {
        x: nextX,

        y: nextY,
      },
      false,
    );
  };

  const finishStickerDrag = (event: PointerEvent<HTMLButtonElement>) => {
    const drag = stickerDragRef.current;

    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    if (drag.moved && onStickerChange) {
      onStickerChange(
        drag.stickerId,
        {
          x: drag.currentX,

          y: drag.currentY,
        },
        true,
      );
    }

    stickerDragRef.current = null;
  };

  const renderTextLayer = (layer: EditorTextLayer) => {
    const position = side.textPositions[layer];

    const style = side.textStyles[layer];

    const value = side[layer];

    const layerLabel =
      layer === "recipient"
        ? language === "nl"
          ? "Ontvanger"
          : language === "so"
            ? "Qaataha"
            : "Recipient"
        : layer === "sender"
          ? language === "nl"
            ? "Verzender"
            : language === "so"
              ? "Diraha"
              : "Sender"
          : language === "nl"
            ? "Bericht"
            : language === "so"
              ? "Fariin"
              : "Message";

    const height = layout.textHeights[layer];

    const isActiveText = selectedLayer === "text" && activeTextLayer === layer;

    const textStyle = {
      left: `${position.x}%`,

      top: `${position.y}%`,

      width: "86%",

      height: `${height}%`,

      color: style.color,

      textAlign: style.align,

      fontSize: layout.protectsBirthdayArtwork
        ? layer === "message"
          ? `max(8px, min(${style.size / 5.5}cqw, 5.2cqw))`
          : `min(${style.size / 5}cqw, 6.5cqw)`
        : `${style.size / 4}cqw`,

      fontFamily: editorFontDefinitionMap[style.family].cssFamily,

      fontWeight: style.bold
        ? 700
        : (editorFontDefinitionMap[style.family].weight ?? 400),

      fontStyle: style.italic ? "italic" : "normal",

      textDecoration: style.underline ? "underline" : "none",

      textShadow:
        layout.showArtwork && !layout.protectsBirthdayArtwork
          ? "0 2px 8px rgba(0,0,0,.8), 0 1px 2px rgba(0,0,0,.9)"
          : "none",

      touchAction:
        interactive && showEditGuides ? ("none" as const) : undefined,

      display: "flex",

      alignItems: "center",

      justifyContent:
        style.align === "left"
          ? "flex-start"
          : style.align === "right"
            ? "flex-end"
            : "center",

      lineHeight: layout.protectsBirthdayArtwork ? 1.08 : 1.18,

      padding: "0 2%",

      userSelect: interactive ? ("none" as const) : undefined,
    };

    const classes = `absolute z-20 -translate-x-1/2 -translate-y-1/2 overflow-hidden whitespace-pre-wrap break-words leading-tight ${
      interactive ? "cursor-grab active:cursor-grabbing" : ""
    } ${
      showEditGuides
        ? "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#285347]"
        : ""
    }`;

    if (!interactive) {
      return (
        <span key={layer} className={classes} style={textStyle}>
          {value}
        </span>
      );
    }

    return (
      <button
        key={layer}
        type="button"
        data-editor-layer="text"
        data-text-layer={layer}
        aria-label={`${layerLabel}: ${value || layerLabel}`}
        aria-pressed={isActiveText}
        tabIndex={showEditGuides ? 0 : -1}
        onFocus={() => onTextSelect?.(layer)}
        onClick={() => onTextSelect?.(layer)}
        onPointerDown={(event) => handleTextPointerDown(event, layer)}
        onPointerMove={handleTextPointerMove}
        onPointerUp={finishTextDrag}
        onPointerCancel={finishTextDrag}
        className={classes}
        style={textStyle}
      >
        {value}
      </button>
    );
  };

  const renderTextBox = (textBox: EditorTextBox) => {
    const active =
      interactive &&
      showEditGuides &&
      selectedLayer === "text" &&
      selectedTextBoxId === textBox.id;

    const font = editorFontDefinitionMap[textBox.style.family];

    const displayValue =
      textBox.value ||
      (language === "nl"
        ? "Typ jouw tekst"
        : language === "so"
          ? "Qor qoraalkaaga"
          : "Type your text");

    return (
      <div
        key={textBox.id}
        role="button"
        tabIndex={interactive && showEditGuides ? 0 : -1}
        data-editor-layer="text-box"
        data-text-box-id={textBox.id}
        aria-label={displayValue}
        aria-pressed={active}
        onFocus={() => onTextBoxSelect?.(textBox.id)}
        onClick={(event) => {
          event.stopPropagation();

          onTextBoxSelect?.(textBox.id);
        }}
        onKeyDown={(event) => {
          /*
           * Keyboard-events vanuit het bewerkbare tekstvlak
           * mogen gewoon typen: spatie, Enter, enzovoort.
           */
          if (event.target !== event.currentTarget) {
            return;
          }

          if (event.key === "Enter") {
            event.preventDefault();

            onTextBoxSelect?.(textBox.id);
          }
        }}
        onPointerDown={(event) => handleTextBoxPointerDown(event, textBox)}
        onPointerMove={handleTextBoxPointerMove}
        onPointerUp={finishTextBoxDrag}
        onPointerCancel={finishTextBoxDrag}
        className={`absolute z-30 flex min-h-[12%] touch-none justify-center whitespace-pre-wrap break-words bg-transparent px-3 py-2 ${
          interactive ? "cursor-grab active:cursor-grabbing" : "cursor-default"
        } ${
          active ? "outline outline-2 outline-[#2463eb]" : ""
        } focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2463eb]`}
        style={{
          left: `${textBox.x}%`,
          top: `${textBox.y}%`,
          width: `${textBox.width}%`,

          transform: `translate(-50%, -50%) scale(${textBox.scale}) rotate(${textBox.rotation}deg)`,

          transformOrigin: "center",

          color: textBox.style.color,

          fontFamily: font.cssFamily,

          fontWeight: textBox.style.bold ? 700 : (font.weight ?? 400),

          fontStyle: textBox.style.italic ? "italic" : "normal",

          textDecoration: textBox.style.underline ? "underline" : "none",

          textAlign: textBox.style.align,

          fontSize: `${textBox.style.size / 4}cqw`,

          lineHeight: 1.15,
          alignItems:
            textBox.verticalAlign === "top"
              ? "flex-start"
              : textBox.verticalAlign === "bottom"
                ? "flex-end"
                : "center",
        }}
      >
        <div
          contentEditable={interactive && active}
          suppressContentEditableWarning={true}
          data-editor-text-input="true"
          role="textbox"
          aria-multiline="true"
          data-placeholder={
            language === "nl"
              ? "Typ jouw tekst"
              : language === "so"
                ? "Qor qoraalkaaga"
                : "Type your text"
          }
          onPointerDown={(event) => {
            /*
             * Binnen het tekstvlak typen.
             * Via de rand van de box blijft slepen mogelijk.
             */
            if (active) {
              event.stopPropagation();
            }
          }}
          onClick={(event) => {
            event.stopPropagation();
            onTextBoxSelect?.(textBox.id);
          }}
          onBlur={(event) => {
            const nextValue =
              event.currentTarget.textContent?.slice(0, 800) ?? "";

            if (nextValue !== textBox.value && onTextBoxChange) {
              onTextBoxChange(
                textBox.id,
                {
                  value: nextValue,
                },
                true,
              );
            }
          }}
          className="min-h-[1.4em] w-full cursor-text border-0 bg-transparent whitespace-pre-wrap break-words outline-none ring-0 focus:border-0 focus:outline-none focus:ring-0 empty:before:pointer-events-none empty:before:text-stone-400 empty:before:content-[attr(data-placeholder)]"
        >
          {textBox.value}
        </div>

        {active && onTextBoxRemove && (
          <button
            type="button"
            aria-label={
              language === "nl"
                ? "Tekst verwijderen"
                : language === "so"
                  ? "Qoraalka ka saar"
                  : "Remove text"
            }
            onPointerDown={(event) => {
              event.preventDefault();
              event.stopPropagation();
            }}
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();

              onTextBoxRemove(textBox.id);
            }}
            className="absolute -right-4 -top-4 z-40 flex h-8 w-8 items-center justify-center rounded-full border border-stone-200 bg-white text-[#173f35] shadow-md transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2463eb]"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 7h16" />
              <path d="M9 7V4h6v3" />
              <path d="M7 7l1 13h8l1-13" />
              <path d="M10 11v5" />
              <path d="M14 11v5" />
            </svg>
          </button>
        )}
      </div>
    );
  };

  const renderPhoto = () => {
    const photo = side.photo;

    if (!photo?.src || photo.requiresReselection) {
      return null;
    }

    const framePercent =
      PHOTO_FRAME_SIZES[photo.frameSize] ?? PHOTO_FRAME_SIZES.large;

    const frameInsetPercent = (100 - framePercent) / 2;

    const isSelected =
      interactive && showEditGuides && selectedLayer === "photo";

    return (
      <button
        type="button"
        data-editor-layer="photo"
        aria-label={
          language === "nl"
            ? "Foto verplaatsen"
            : language === "so"
              ? "Sawirka dhaqaaji"
              : "Move photo"
        }
        aria-pressed={isSelected}
        tabIndex={interactive && showEditGuides ? 0 : -1}
        disabled={!interactive}
        onFocus={onPhotoSelect}
        onClick={(event) => {
          event.stopPropagation();
          onPhotoSelect?.();
        }}
        onPointerDown={handlePhotoPointerDown}
        onPointerMove={handlePhotoPointerMove}
        onPointerUp={finishPhotoDrag}
        onPointerCancel={finishPhotoDrag}
        className={`absolute z-10 overflow-hidden border-0 bg-[#eee5d8] p-0 ${
          interactive && showEditGuides
            ? "touch-none cursor-grab active:cursor-grabbing"
            : "cursor-default"
        } ${
          isSelected ? "ring-2 ring-inset ring-[#285347]" : ""
        } focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#285347]`}
        style={{
          inset: `${frameInsetPercent}%`,
        }}
      >
        <img
          src={photo.src}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover"
          style={{
            objectPosition: `${photo.x}% ${photo.y}%`,

            transform: `scale(${Math.max(
              1,
              photo.scale,
            )}) rotate(${photo.rotation}deg)`,

            transformOrigin: `${photo.x}% ${photo.y}%`,
          }}
        />

        {interactive && showEditGuides && showAddPlaceholders && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 border border-dashed border-white/90"
          />
        )}

        {isSelected && onPhotoRemove && (
          <span className="absolute right-3 top-3 z-30">
            <span
              role="button"
              aria-label={
                language === "nl"
                  ? "Foto verwijderen"
                  : language === "so"
                    ? "Sawirka ka saar"
                    : "Remove photo"
              }
              tabIndex={0}
              onPointerDown={(event) => {
                event.preventDefault();
                event.stopPropagation();
              }}
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();

                onPhotoRemove();
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  event.stopPropagation();

                  onPhotoRemove();
                }
              }}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#ded5c8] bg-white text-[#173f35] shadow-md transition hover:border-[#c99a5b] hover:bg-[#fffaf3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#285347]"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 7h16" />
                <path d="M9 7V4h6v3" />
                <path d="M7 7l1 13h8l1-13" />
                <path d="M10 11v5" />
                <path d="M14 11v5" />
              </svg>
            </span>
          </span>
        )}
      </button>
    );
  };

  const renderSticker = (sticker: EditorSticker) => {
    const isSelected =
      interactive &&
      showEditGuides &&
      selectedLayer === "sticker" &&
      selectedStickerId === sticker.id;

    const accessibleLabel =
      sticker.label ||
      (language === "nl"
        ? "Sticker"
        : language === "so"
          ? "Qurxin"
          : "Sticker");

    /*
     * De buitenste laag bepaalt uitsluitend
     * positie, breedte en laagvolgorde.
     *
     * Rotatie en schaal worden op het
     * binnenste element uitgevoerd, zodat
     * translate(-50%, -50%) stabiel blijft.
     */
    const wrapperStyle = {
      left: `${sticker.x}%`,

      top: `${sticker.y}%`,

      width: `${sticker.width}%`,

      zIndex: 30 + sticker.zIndex,
    };

    const imageStyle = {
      transform: `rotate(${sticker.rotation}deg) scale(${sticker.scale})`,

      transformOrigin: "center center",
    };

    if (!interactive) {
      return (
        <div
          key={sticker.id}
          aria-hidden="true"
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
          style={wrapperStyle}
        >
          <img
            src={sticker.src}
            alt=""
            draggable={false}
            className="block h-auto w-full select-none object-contain"
            style={imageStyle}
          />
        </div>
      );
    }

    return (
      <button
        key={sticker.id}
        type="button"
        data-editor-layer="sticker"
        data-sticker-id={sticker.id}
        aria-label={accessibleLabel}
        aria-pressed={isSelected}
        tabIndex={showEditGuides ? 0 : -1}
        onFocus={() => onStickerSelect?.(sticker.id)}
        onClick={(event) => {
          event.stopPropagation();

          onStickerSelect?.(sticker.id);
        }}
        onPointerDown={(event) => handleStickerPointerDown(event, sticker)}
        onPointerMove={handleStickerPointerMove}
        onPointerUp={finishStickerDrag}
        onPointerCancel={finishStickerDrag}
        className={`absolute -translate-x-1/2 -translate-y-1/2 border-0 bg-transparent p-0 ${
          interactive && showEditGuides
            ? "touch-none cursor-grab active:cursor-grabbing"
            : "cursor-default"
        } focus-visible:outline-none`}
        style={wrapperStyle}
      >
        <span
          className={`relative block w-full rounded-md ${
            isSelected
              ? "ring-2 ring-[#285347] ring-offset-2 ring-offset-white/80"
              : ""
          }`}
          style={imageStyle}
        >
          <img
            src={sticker.src}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="pointer-events-none block h-auto w-full select-none object-contain"
          />

          {isSelected && (
            <>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -left-1 -top-1 h-2.5 w-2.5 rounded-full border border-white bg-[#285347] shadow-sm"
              />

              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border border-white bg-[#285347] shadow-sm"
              />

              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-1 -left-1 h-2.5 w-2.5 rounded-full border border-white bg-[#285347] shadow-sm"
              />

              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-1 -right-1 h-2.5 w-2.5 rounded-full border border-white bg-[#285347] shadow-sm"
              />
            </>
          )}
        </span>

        {isSelected && onStickerRemove && (
          <span
            className="absolute -right-3 -top-3 z-50"
            style={{
              transform: `rotate(${-sticker.rotation}deg) scale(${1 / Math.max(sticker.scale, 0.25)})`,
            }}
          >
            <span
              role="button"
              aria-label={
                language === "nl"
                  ? "Sticker verwijderen"
                  : language === "so"
                    ? "Ka saar qurxinta"
                    : "Remove sticker"
              }
              tabIndex={0}
              onPointerDown={(event) => {
                event.preventDefault();
                event.stopPropagation();
              }}
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();

                onStickerRemove(sticker.id);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  event.stopPropagation();

                  onStickerRemove(sticker.id);
                }
              }}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#ded5c8] bg-white text-[#173f35] shadow-md transition hover:border-[#c99a5b] hover:bg-[#fffaf3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#285347]"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 7h16" />
                <path d="M9 7V4h6v3" />
                <path d="M7 7l1 13h8l1-13" />
                <path d="M10 11v5" />
                <path d="M14 11v5" />
              </svg>
            </span>
          </span>
        )}
      </button>
    );
  };

  return (
    <div
      data-card-composition-canvas="true"
      className="relative h-full min-h-0 w-full overflow-hidden bg-white text-[#173f35]"
      style={{
        aspectRatio,

        containerType: "inline-size",

        background: layout.showArtwork ? undefined : "#ffffff",
        backgroundColor: layout.showArtwork ? undefined : "#ffffff",

        boxShadow: undefined,
      }}
    >
      {layout.showArtwork ? (
        <>
          <CardArtworkLayer
            artwork={card.artwork}
            language={language}
            decorative={false}
            overlay={false}
          />

          {!layout.protectsBirthdayArtwork && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[1]"
              style={{
                background:
                  "linear-gradient(to bottom, rgba(16, 23, 19, .12) 0%, rgba(16, 23, 19, .02) 48%, rgba(16, 23, 19, .48) 100%)",
              }}
            />
          )}
        </>
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-white"
        />
      )}

      {layout.showBrand && (
        <span className="pointer-events-none absolute left-[6%] top-[5%] z-20 px-2.5 py-1 text-[10px] font-black tracking-[0.18em] text-amber-100 [text-shadow:0_2px_8px_#000,0_1px_2px_#000] sm:text-xs">
          MY HADIYAD
        </span>
      )}

      {interactive && showEditGuides && showAddPlaceholders && (
        <>
          {!topStickerSlotOccupied && !hiddenStickerSlots.top && (
            <>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onRequestSticker?.({ x: 32, y: 25 });
                }}
                className="absolute left-[18%] top-[17%] z-30 flex w-[30%] -rotate-[12deg] flex-col items-center justify-center rounded-md border-2 border-dashed border-[#78a8e8] bg-[#fff7f4]/90 px-2 py-4 text-center text-[#173f35] shadow-sm transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#285347]"
                aria-label={
                  language === "nl"
                    ? "Sticker toevoegen"
                    : language === "so"
                      ? "Qurxin ku dar"
                      : "Add sticker"
                }
              >
                <span className="mb-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#285347] bg-white text-lg font-semibold leading-none">
                  +
                </span>

                <span className="text-[clamp(11px,3cqw,17px)] font-medium leading-tight">
                  {language === "nl"
                    ? "Sticker toevoegen"
                    : language === "so"
                      ? "Qurxin ku dar"
                      : "Add sticker"}
                </span>
              </button>

              <button
                type="button"
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();

                  onRemoveStickerSlot?.("top");
                }}
                aria-label={
                  language === "nl"
                    ? "Bovenste stickerplek verwijderen"
                    : language === "so"
                      ? "Ka saar meesha kore ee qurxinta"
                      : "Remove top sticker slot"
                }
                className="absolute left-[43%] top-[13%] z-40 flex h-8 w-8 items-center justify-center rounded-full border border-[#ded5c8] bg-white text-[#173f35] shadow-md transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#285347]"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M4 7h16" />
                  <path d="M9 7V4h6v3" />
                  <path d="M7 7l1 13h8l1-13" />
                  <path d="M10 11v5" />
                  <path d="M14 11v5" />
                </svg>
              </button>
            </>
          )}

          {!side.photo && !hiddenStickerSlots.photo && (
            <>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onRequestPhoto?.();
                }}
                className="absolute left-[31%] top-[38%] z-30 flex h-[31%] w-[38%] flex-col items-center justify-center rounded-md border-2 border-dashed border-[#78a8e8] bg-[#f7faf8]/90 px-3 text-center text-[#173f35] shadow-sm transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#285347]"
                aria-label={
                  language === "nl"
                    ? "Foto toevoegen"
                    : language === "so"
                      ? "Sawir ku dar"
                      : "Add photo"
                }
              >
                <span className="mb-2 flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#285347] bg-white text-xl font-semibold leading-none">
                  +
                </span>

                <span className="text-[clamp(12px,3.2cqw,18px)] font-medium leading-tight">
                  {language === "nl"
                    ? "Foto toevoegen"
                    : language === "so"
                      ? "Sawir ku dar"
                      : "Add photo"}
                </span>
              </button>

              <button
                type="button"
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();

                  onRemoveStickerSlot?.("photo");
                }}
                aria-label={
                  language === "nl"
                    ? "Fotoplek verwijderen"
                    : language === "so"
                      ? "Ka saar meesha sawirka"
                      : "Remove photo slot"
                }
                className="absolute left-[67%] top-[35%] z-40 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full border border-[#ded5c8] bg-white text-[#173f35] shadow-md transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#285347]"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M4 7h16" />
                  <path d="M9 7V4h6v3" />
                  <path d="M7 7l1 13h8l1-13" />
                  <path d="M10 11v5" />
                  <path d="M14 11v5" />
                </svg>
              </button>
            </>
          )}

          {!bottomStickerSlotOccupied && !hiddenStickerSlots.bottom && (
            <>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onRequestSticker?.({ x: 72, y: 78 });
                }}
                className="absolute bottom-[13%] right-[15%] z-30 flex w-[30%] rotate-[13deg] flex-col items-center justify-center rounded-md border-2 border-dashed border-[#78a8e8] bg-[#fff7f4]/90 px-2 py-4 text-center text-[#173f35] shadow-sm transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#285347]"
                aria-label={
                  language === "nl"
                    ? "Sticker toevoegen"
                    : language === "so"
                      ? "Qurxin ku dar"
                      : "Add sticker"
                }
              >
                <span className="mb-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#285347] bg-white text-lg font-semibold leading-none">
                  +
                </span>

                <span className="text-[clamp(11px,3cqw,17px)] font-medium leading-tight">
                  {language === "nl"
                    ? "Sticker toevoegen"
                    : language === "so"
                      ? "Qurxin ku dar"
                      : "Add sticker"}
                </span>
              </button>

              <button
                type="button"
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();

                  onRemoveStickerSlot?.("bottom");
                }}
                aria-label={
                  language === "nl"
                    ? "Onderste stickerplek verwijderen"
                    : language === "so"
                      ? "Ka saar meesha hoose ee qurxinta"
                      : "Remove bottom sticker slot"
                }
                className="absolute bottom-[25%] right-[13%] z-40 flex h-8 w-8 items-center justify-center rounded-full border border-[#ded5c8] bg-white text-[#173f35] shadow-md transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#285347]"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M4 7h16" />
                  <path d="M9 7V4h6v3" />
                  <path d="M7 7l1 13h8l1-13" />
                  <path d="M10 11v5" />
                  <path d="M14 11v5" />
                </svg>
              </button>
            </>
          )}
        </>
      )}

      {renderPhoto()}

      {orderedStickers.map(renderSticker)}

      {orderedTextBoxes.map(renderTextBox)}

      {!interactive &&
        (["recipient", "message", "sender"] as const).map(renderTextLayer)}
    </div>
  );
}
