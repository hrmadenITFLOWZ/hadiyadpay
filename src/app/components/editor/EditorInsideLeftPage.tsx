"use client";

import { useRef, type PointerEvent } from "react";

import {
  PHOTO_FRAME_SIZES,
  type EditorPosition,
  type EditorSideState,
} from "../../../lib/card-editor";

interface EditorInsideLeftPageProps {
  inside: EditorSideState;
  interactive?: boolean;
  showEditGuides?: boolean;
  selected?: boolean;

  onRequestPhoto?: () => void;
  onPhotoSelect?: () => void;
  onPhotoRemove?: () => void;

  onPhotoPositionChange?: (
    position: EditorPosition,
    recordHistory: boolean,
  ) => void;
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

const clampPercentage = (value: number): number =>
  Math.min(100, Math.max(0, value));

export default function EditorInsideLeftPage({
  inside,
  interactive = false,
  showEditGuides = false,
  selected = false,
  onRequestPhoto,
  onPhotoSelect,
  onPhotoRemove,
  onPhotoPositionChange,
}: EditorInsideLeftPageProps) {
  const photoDragRef = useRef<PhotoDragState | null>(null);

  const photo = inside.photo;

  const hasUsablePhoto = Boolean(photo?.src && !photo.requiresReselection);

  const framePercent = photo
    ? PHOTO_FRAME_SIZES[photo.frameSize]
    : PHOTO_FRAME_SIZES.large;

  const frameInsetPercent = (100 - framePercent) / 2;

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (
      !interactive ||
      !photo ||
      photo.requiresReselection ||
      !onPhotoPositionChange
    ) {
      return;
    }

    event.preventDefault();

    onPhotoSelect?.();

    event.currentTarget.setPointerCapture(event.pointerId);

    photoDragRef.current = {
      pointerId: event.pointerId,

      startClientX: event.clientX,
      startClientY: event.clientY,

      startPhotoX: photo.x,
      startPhotoY: photo.y,

      currentPhotoX: photo.x,
      currentPhotoY: photo.y,

      moved: false,
    };
  };

  const handlePointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const drag = photoDragRef.current;

    if (!drag || drag.pointerId !== event.pointerId || !onPhotoPositionChange) {
      return;
    }

    const bounds = event.currentTarget.getBoundingClientRect();

    if (bounds.width <= 0 || bounds.height <= 0) {
      return;
    }

    event.preventDefault();

    const deltaX = ((event.clientX - drag.startClientX) / bounds.width) * 100;

    const deltaY = ((event.clientY - drag.startClientY) / bounds.height) * 100;

    const nextX = clampPercentage(drag.startPhotoX - deltaX);

    const nextY = clampPercentage(drag.startPhotoY - deltaY);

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

  const finishDrag = (event: PointerEvent<HTMLButtonElement>) => {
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

  return (
    <section
      aria-label="Inside left page"
      data-editor-physical-page="inside-left"
      style={{
        backgroundColor: "#ffffff",
      }}
      className="relative h-full min-h-0 w-full overflow-hidden border border-[#ded5c8] bg-white"
    >
      {hasUsablePhoto && photo?.src ? (
        <button
          type="button"
          disabled={!interactive}
          data-editor-layer="photo"
          aria-label="Move photo"
          aria-pressed={interactive && selected}
          tabIndex={interactive && showEditGuides ? 0 : -1}
          onFocus={onPhotoSelect}
          onClick={onPhotoSelect}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          className={`absolute z-10 overflow-hidden bg-[#eee5d8] ${
            interactive
              ? "touch-none cursor-grab active:cursor-grabbing"
              : "cursor-default"
          } ${
            interactive && selected && showEditGuides
              ? "ring-2 ring-inset ring-[#285347]"
              : ""
          } focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#285347]`}
          style={{
            inset: `${frameInsetPercent}%`,
          }}
        >
          <img
            src={photo.src}
            alt=""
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

          {interactive && selected && showEditGuides && onPhotoRemove && (
            <span className="absolute right-3 top-3 z-30">
              <span
                role="button"
                aria-label="Foto verwijderen"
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

          {interactive && showEditGuides && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 border border-dashed border-white/90"
            />
          )}
        </button>
      ) : (
        <button
          type="button"
          onClick={() => {
            onPhotoSelect?.();
            onRequestPhoto?.();
          }}
          aria-label="Select photo page"
          className="absolute inset-0 z-10 bg-transparent transition hover:bg-[#285347]/[0.025] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#285347]"
        >
          {interactive && showEditGuides && (
            <span className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#d8bd8d] bg-white/90 text-xl text-[#9a7441] shadow-sm">
              +
            </span>
          )}
        </button>
      )}
    </section>
  );
}
