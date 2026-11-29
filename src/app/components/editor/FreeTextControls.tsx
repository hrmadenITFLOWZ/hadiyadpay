"use client";

import type {
  EditorTextBox,
  EditorTextFontFamily,
} from "../../../lib/card-editor";

import { editorFontDefinitions } from "../../../lib/editor-fonts";

interface FreeTextControlsProps {
  textBox: EditorTextBox | null;

  onChange: (changes: Partial<EditorTextBox>) => void;

  onRemove: () => void;
  onDone: () => void;

  colorOptions: string[];
}

export default function FreeTextControls({
  textBox,
  onChange,
  onRemove,
  onDone,
  colorOptions,
}: FreeTextControlsProps) {
  if (!textBox) {
    return (
      <section className="rounded-2xl border border-stone-200 bg-white p-4">
        <p className="text-sm leading-6 text-stone-600">
          Klik op Tekst om een vrije tekstbox toe te voegen, of selecteer een
          bestaande tekstbox op de kaart.
        </p>
      </section>
    );
  }

  const updateStyle = (changes: Partial<EditorTextBox["style"]>) => {
    onChange({
      style: {
        ...textBox.style,
        ...changes,
      },
    });
  };

  return (
    <section aria-label="Vrije tekst bewerken" className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-bold text-stone-900">Tekst</h3>

        <button
          type="button"
          onClick={onRemove}
          aria-label="Tekst verwijderen"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-rose-200 bg-rose-50 text-rose-700 transition hover:bg-rose-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500"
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
      </div>

      <p className="rounded-xl bg-[#faf7f1] px-3 py-2.5 text-xs leading-5 text-[#75695d]">
        Typ direct in de geselecteerde tekstbox. Sleep de rand om de tekst te
        verplaatsen.
      </p>

      <details className="group rounded-xl border border-stone-200 bg-white">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between px-3 text-sm font-semibold text-stone-800">
          <span>Lettertype</span>
          <span
            aria-hidden="true"
            className="text-stone-400 transition group-open:rotate-180"
          >
            ↓
          </span>
        </summary>

        <div className="max-h-[330px] space-y-2 overflow-y-auto border-t border-stone-100 p-3">
          {editorFontDefinitions.map((font) => {
            const active = textBox.style.family === font.id;

            return (
              <button
                key={font.id}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  updateStyle({
                    family: font.id as EditorTextFontFamily,
                  })
                }
                className={`flex min-h-11 w-full items-center gap-3 rounded-xl border px-3 text-left transition ${
                  active
                    ? "border-[#285347] bg-[#eef4f1] text-[#173f35]"
                    : "border-stone-200 bg-white text-stone-700 hover:border-[#285347]/35"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                    active ? "border-[#285347]" : "border-stone-400"
                  }`}
                >
                  {active && (
                    <span className="h-2.5 w-2.5 rounded-full bg-[#285347]" />
                  )}
                </span>

                <span
                  className="text-[15px]"
                  style={{
                    fontFamily: font.cssFamily,
                    fontWeight: font.weight ?? 400,
                  }}
                >
                  {font.label}
                </span>
              </button>
            );
          })}
        </div>
      </details>

      <label className="block rounded-xl border border-stone-200 bg-white p-3">
        <span className="flex items-center justify-between text-xs font-bold text-stone-700">
          <span>Formaat</span>
          <output>{textBox.style.size}</output>
        </span>

        <input
          type="range"
          min={18}
          max={72}
          value={textBox.style.size}
          onChange={(event) =>
            updateStyle({
              size: Number(event.target.value),
            })
          }
          className="mt-3 w-full accent-[#285347]"
        />
      </label>

      <fieldset className="rounded-xl border border-stone-200 bg-white p-3">
        <legend className="px-1 text-xs font-bold text-stone-700">Kleur</legend>

        <div className="flex flex-wrap gap-2">
          {colorOptions.map((color) => (
            <button
              key={color}
              type="button"
              aria-label={`Tekstkleur ${color}`}
              aria-pressed={textBox.style.color === color}
              onClick={() =>
                updateStyle({
                  color,
                })
              }
              className={`h-8 w-8 rounded-full border-2 shadow-sm ${
                textBox.style.color === color
                  ? "scale-110 border-[#285347]"
                  : "border-white ring-1 ring-stone-200"
              }`}
              style={{
                backgroundColor: color,
              }}
            />
          ))}
        </div>
      </fieldset>

      <fieldset className="rounded-xl border border-stone-200 bg-white p-3">
        <legend className="px-1 text-xs font-bold text-stone-700">
          Uitlijning
        </legend>

        <div className="grid grid-cols-3 gap-2">
          {(["left", "center", "right"] as const).map((align) => (
            <button
              key={align}
              type="button"
              aria-pressed={textBox.style.align === align}
              onClick={() =>
                updateStyle({
                  align,
                })
              }
              className={`min-h-9 rounded-lg border text-xs font-semibold ${
                textBox.style.align === align
                  ? "border-[#285347] bg-[#eef4f1] text-[#285347]"
                  : "border-stone-200 bg-white text-stone-700"
              }`}
            >
              {align === "left"
                ? "Links"
                : align === "right"
                  ? "Rechts"
                  : "Midden"}
            </button>
          ))}
        </div>
      </fieldset>

      <label className="block rounded-xl border border-stone-200 bg-white p-3">
        <span className="flex items-center justify-between text-xs font-bold text-stone-700">
          <span>Schaal</span>
          <output>{Math.round(textBox.scale * 100)}%</output>
        </span>

        <input
          type="range"
          min={40}
          max={200}
          value={Math.round(textBox.scale * 100)}
          onChange={(event) =>
            onChange({
              scale: Number(event.target.value) / 100,
            })
          }
          className="mt-3 w-full accent-[#285347]"
        />
      </label>

      <label className="block rounded-xl border border-stone-200 bg-white p-3">
        <span className="flex items-center justify-between text-xs font-bold text-stone-700">
          <span>Draaien</span>
          <output>{Math.round(textBox.rotation)}°</output>
        </span>

        <input
          type="range"
          min={-180}
          max={180}
          value={textBox.rotation}
          onChange={(event) =>
            onChange({
              rotation: Number(event.target.value),
            })
          }
          className="mt-3 w-full accent-[#285347]"
        />
      </label>

      <button
        type="button"
        onClick={onDone}
        className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#285347] px-4 text-sm font-bold text-white transition hover:bg-[#1e4338]"
      >
        <span aria-hidden="true">✓</span>
        Klaar
      </button>
    </section>
  );
}
