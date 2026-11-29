"use client";

import type { CardLanguage, CardOption } from "../../../lib/card-types";

import CardArtworkLayer from "../CardArtworkLayer";

interface EditorFrontPageProps {
  card: CardOption;
  language: CardLanguage;
  onOpen?: () => void;
}

export default function EditorFrontPage({
  card,
  language,
  onOpen,
}: EditorFrontPageProps) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={
        language === "nl"
          ? "Open de kaart"
          : language === "so"
            ? "Fur Hadiyadda"
            : "Open the card"
      }
      data-editor-physical-page="front"
      className="relative block h-full w-full overflow-hidden border border-[#ded5c8] bg-[#f7f1e8] p-0 text-left shadow-[0_18px_48px_rgba(38,42,39,0.16)] transition hover:shadow-[0_22px_56px_rgba(38,42,39,0.20)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#285347]"
    >
      <CardArtworkLayer
        artwork={card.artwork}
        language={language}
        decorative={false}
        overlay={false}
        fit="cover"
        backgroundColor="#f7f1e8"
      />
    </button>
  );
}
