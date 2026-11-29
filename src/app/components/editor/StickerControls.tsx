"use client";

import type { CardLanguage } from "../../../lib/card-types";

import type { EditorSticker } from "../../../lib/card-editor";

import {
  getEnabledStickerCategories,
  getStickersByCategory,
  type StickerAsset,
} from "../../data/stickers";

interface StickerControlsProps {
  language: CardLanguage;

  stickers: EditorSticker[];

  selectedStickerId: string | null;

  onAddSticker: (asset: StickerAsset) => void;

  onSelectSticker: (stickerId: string) => void;

  onScaleChange: (stickerId: string, scale: number) => void;

  onRotationChange: (stickerId: string, rotation: number) => void;

  onBringForward: (stickerId: string) => void;

  onSendBackward: (stickerId: string) => void;

  onBringToFront: (stickerId: string) => void;

  onSendToBack: (stickerId: string) => void;

  onDuplicate: (stickerId: string) => void;

  onRemove: (stickerId: string) => void;
}

const MAX_STICKERS = 20;

export default function StickerControls({
  language,
  stickers,
  onAddSticker,
}: StickerControlsProps) {
  const text = {
    so: {
      title: "Qurxin",
      limit: "Waxaad gaartay tirada ugu badan ee qurxinta.",
    },

    en: {
      title: "Stickers",
      limit: "You have reached the maximum number of stickers.",
    },

    nl: {
      title: "Stickers",
      limit: "Je hebt het maximale aantal stickers bereikt.",
    },
  }[language];

  const maximumReached = stickers.length >= MAX_STICKERS;

  /*
   * Keep the existing enabled-category system as the data source,
   * but present all available stickers as one simple visual library.
   */
  const assets = getEnabledStickerCategories().flatMap((category) =>
    getStickersByCategory(category.id),
  );

  return (
    <section aria-label={text.title} className="flex min-h-0 flex-col">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-tight text-[#173f35]">
          {text.title}
        </h2>
      </div>

      {maximumReached && (
        <p
          role="status"
          className="mb-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] leading-4 text-amber-900"
        >
          {text.limit}
        </p>
      )}

      <div className="grid grid-cols-3 gap-x-3 gap-y-4">
        {assets.map((asset) => {
          const addedCount = stickers.filter(
            (sticker) => sticker.assetId === asset.id,
          ).length;

          return (
            <button
              key={asset.id}
              type="button"
              disabled={maximumReached}
              onClick={() => onAddSticker(asset)}
              aria-label={asset.label[language]}
              className="group relative flex aspect-square min-w-0 items-center justify-center rounded-xl border border-transparent bg-white p-2 transition hover:border-[#d8bd8d] hover:bg-[#fffaf5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#285347] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <img
                src={asset.src}
                alt=""
                aria-hidden="true"
                draggable={false}
                className="pointer-events-none block h-full w-full select-none object-contain"
              />

              {addedCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#285347] px-1 text-[8px] font-bold text-white shadow-sm"
                >
                  {addedCount}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
