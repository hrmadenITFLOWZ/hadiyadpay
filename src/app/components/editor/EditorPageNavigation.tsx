"use client";

import type { CardLanguage, CardOption } from "../../../lib/card-types";

import type { EditorSideState } from "../../../lib/card-editor";

import CardArtworkLayer from "../CardArtworkLayer";

import {
  editorStageOrder,
  type EditorStagePosition,
} from "./editor-stage-types";

export type EditorPage = "front" | "inside" | "back";

interface EditorPageNavigationProps {
  card: CardOption;
  language: CardLanguage;
  inside: EditorSideState;

  activePosition: EditorStagePosition;

  onPositionChange: (position: EditorStagePosition) => void;
}

export default function EditorPageNavigation({
  card,
  language,
  inside,
  activePosition,
  onPositionChange,
}: EditorPageNavigationProps) {
  const text = {
    so: {
      previous: "Bogga hore",
      next: "Bogga xiga",
      front: "Dibadda",
      inside: "Gudaha",
      back: "Gadaasha",
      backSoon: "Dhawaan",
      left: "Bogga bidix ee gudaha",
      right: "Bogga midig ee gudaha",
      navigation: "Bogagga Hadiyadda",
    },

    en: {
      previous: "Previous page",
      next: "Next page",
      front: "Front",
      inside: "Inside",
      back: "Back",
      backSoon: "Soon",
      left: "Inside left page",
      right: "Inside right page",
      navigation: "Card pages",
    },

    nl: {
      previous: "Vorige pagina",
      next: "Volgende pagina",
      front: "Voorkant",
      inside: "Binnenkant",
      back: "Achterkant",
      backSoon: "Binnenkort",
      left: "Linker binnenpagina",
      right: "Rechter binnenpagina",
      navigation: "Kaartpagina's",
    },
  }[language];

  const activeIndex = editorStageOrder.indexOf(activePosition);

  const canGoPrevious = activeIndex > 0;

  const canGoNext = activeIndex < editorStageOrder.length - 1;

  const goPrevious = () => {
    if (!canGoPrevious) {
      return;
    }

    onPositionChange(editorStageOrder[activeIndex - 1]);
  };

  const goNext = () => {
    if (!canGoNext) {
      return;
    }

    onPositionChange(editorStageOrder[activeIndex + 1]);
  };

  const frontActive = activePosition === "front";

  const backActive = activePosition === "back";

  return (
    <nav
      aria-label={text.navigation}
      className="shrink-0 border-t border-[#ded5c8] bg-[#fffdf9]"
    >
      <div className="mx-auto flex min-h-[112px] w-full max-w-[46rem] items-center justify-center gap-2 px-3 py-3 sm:min-h-[132px] sm:gap-5 sm:px-5">
        <button
          type="button"
          disabled={!canGoPrevious}
          onClick={goPrevious}
          aria-label={text.previous}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-2xl text-[#173f35] transition hover:bg-[#eef4f1] disabled:cursor-not-allowed disabled:opacity-20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#285347]"
        >
          ‹
        </button>

        <div className="flex min-w-0 items-end justify-center gap-2 sm:gap-4">
          <button
            type="button"
            onClick={() => onPositionChange("front")}
            aria-pressed={frontActive}
            aria-label={text.front}
            className="group flex min-w-0 flex-col items-center gap-1.5 focus-visible:outline-none"
          >
            <span
              className={`relative block h-[68px] w-[48px] overflow-hidden border bg-white shadow-sm transition sm:h-[82px] sm:w-[58px] ${
                frontActive
                  ? "border-[#285347] ring-2 ring-[#285347] ring-offset-2 ring-offset-[#fffdf9]"
                  : "border-[#cfc7bc] group-hover:border-[#9a7441]"
              }`}
            >
              <CardArtworkLayer
                artwork={card.artwork}
                language={language}
                decorative={true}
                overlay={false}
                fit="cover"
                backgroundColor="#f7f1e8"
              />
            </span>

            <span
              className={`text-[10px] font-semibold sm:text-[11px] ${
                frontActive ? "text-[#285347]" : "text-stone-500"
              }`}
            >
              {text.front}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onPositionChange("inside-left")}
            aria-pressed={activePosition === "inside-left"}
            aria-label={text.left}
            className="group flex min-w-0 flex-col items-center gap-1.5 focus-visible:outline-none"
          >
            <span
              className={`relative block h-[68px] w-[48px] overflow-hidden border bg-[#fffdf9] shadow-sm transition sm:h-[82px] sm:w-[58px] ${
                activePosition === "inside-left"
                  ? "border-[#285347] ring-2 ring-[#285347] ring-offset-2 ring-offset-[#fffdf9]"
                  : "border-[#cfc7bc] group-hover:border-[#9a7441]"
              }`}
            >
              <span
                aria-hidden="true"
                className="absolute inset-[8%] rounded-[2px] bg-[#f7efe3]"
              />

              {inside.photo && !inside.photo.requiresReselection && (
                <span
                  aria-hidden="true"
                  className="absolute inset-[14%] rounded-[2px] border border-[#d8bd8d] bg-[#eee5d8]"
                />
              )}

              <span
                aria-hidden="true"
                className="absolute bottom-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#285347]"
              />
            </span>

            <span
              className={`max-w-[62px] truncate text-[9px] font-semibold sm:text-[10px] ${
                activePosition === "inside-left"
                  ? "text-[#285347]"
                  : "text-stone-500"
              }`}
            >
              {text.left}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onPositionChange("inside-right")}
            aria-pressed={activePosition === "inside-right"}
            aria-label={text.right}
            className="group flex min-w-0 flex-col items-center gap-1.5 focus-visible:outline-none"
          >
            <span
              className={`relative block h-[68px] w-[48px] overflow-hidden border bg-[#fffdf9] shadow-sm transition sm:h-[82px] sm:w-[58px] ${
                activePosition === "inside-right"
                  ? "border-[#285347] ring-2 ring-[#285347] ring-offset-2 ring-offset-[#fffdf9]"
                  : "border-[#cfc7bc] group-hover:border-[#9a7441]"
              }`}
            >
              <span
                aria-hidden="true"
                className="absolute left-[14%] right-[14%] top-[24%] h-1 rounded-full bg-[#285347]/30"
              />

              <span
                aria-hidden="true"
                className="absolute left-[14%] right-[22%] top-[43%] h-1 rounded-full bg-[#285347]/20"
              />

              <span
                aria-hidden="true"
                className="absolute left-[14%] right-[30%] top-[62%] h-1 rounded-full bg-[#285347]/15"
              />

              {inside.stickers.length > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute right-[9%] top-[8%] text-[9px] text-[#9a7441]"
                >
                  ✦
                </span>
              )}

              <span
                aria-hidden="true"
                className="absolute bottom-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#285347]"
              />
            </span>

            <span
              className={`max-w-[62px] truncate text-[9px] font-semibold sm:text-[10px] ${
                activePosition === "inside-right"
                  ? "text-[#285347]"
                  : "text-stone-500"
              }`}
            >
              {text.right}
            </span>
          </button>
          <button
            type="button"
            onClick={() => onPositionChange("back")}
            aria-pressed={backActive}
            aria-label={text.back}
            className="group flex min-w-0 flex-col items-center gap-1.5 focus-visible:outline-none"
          >
            <span
              className={`relative block h-[68px] w-[48px] overflow-hidden border bg-white shadow-sm transition sm:h-[82px] sm:w-[58px] ${
                backActive
                  ? "border-[#285347] ring-2 ring-[#285347] ring-offset-2 ring-offset-[#fffdf9]"
                  : "border-[#cfc7bc] group-hover:border-[#9a7441]"
              }`}
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-br from-[#fffdf9] to-[#f6f1e8]"
              />

              <span
                aria-hidden="true"
                className="absolute left-1/2 top-[42%] h-5 w-5 -translate-x-1/2 rounded-full border border-[#d8bd8d] text-[8px] leading-[18px] text-[#9a7441]"
              >
                M
              </span>

              <span className="absolute inset-x-1 bottom-1 rounded-sm bg-white/90 py-0.5 text-center text-[6px] font-bold uppercase tracking-wide text-[#9a7441]">
                {text.backSoon}
              </span>
            </span>

            <span
              className={`text-[10px] font-semibold sm:text-[11px] ${
                backActive ? "text-[#285347]" : "text-stone-500"
              }`}
            >
              {text.back}
            </span>
          </button>
        </div>

        <button
          type="button"
          disabled={!canGoNext}
          onClick={goNext}
          aria-label={text.next}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[#285347] text-2xl text-[#173f35] transition hover:bg-[#eef4f1] disabled:cursor-not-allowed disabled:border-transparent disabled:opacity-20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#285347]"
        >
          ›
        </button>
      </div>
    </nav>
  );
}
