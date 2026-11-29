"use client";

import { useState } from "react";

import {
  editorColorDefinitions,
  type EditorTextBox,
  type EditorTextFontFamily,
} from "../../../lib/card-editor";

import { editorFontDefinitions } from "../../../lib/editor-fonts";

type TextMenu = "size" | "font" | "color" | "align" | "scale" | "rotate" | null;

interface EditorTextToolRailProps {
  textBox: EditorTextBox;
  colorOptions: string[];

  onChange: (changes: Partial<EditorTextBox>) => void;

  onRemove: () => void;
  onDone: () => void;
}

export default function EditorTextToolRail({
  textBox,
  colorOptions,
  onChange,
  onRemove,
  onDone,
}: EditorTextToolRailProps) {
  const [activeMenu, setActiveMenu] = useState<TextMenu>(null);

  const availableColors = editorColorDefinitions.filter((color) =>
    colorOptions.some(
      (option) => option.toLowerCase() === color.id.toLowerCase(),
    ),
  );

  const updateStyle = (changes: Partial<EditorTextBox["style"]>) => {
    onChange({
      style: {
        ...textBox.style,
        ...changes,
      },
    });
  };

  const toggleMenu = (menu: Exclude<TextMenu, null>) => {
    setActiveMenu((current) => (current === menu ? null : menu));
  };

  const toolClass =
    "flex min-h-[72px] w-full flex-col items-center justify-center gap-1 border-t border-[#eee8df] bg-white px-1 py-2 text-center text-[#343b37] transition hover:bg-[#faf7f1] hover:text-[#285347] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#285347]";

  return (
    <div className="relative h-full">
      <nav
        aria-label="Tekstgereedschap"
        className="flex h-full w-full flex-col overflow-hidden rounded-xl border border-[#ded5c8] bg-white shadow-[0_8px_24px_rgba(38,62,54,0.14)] lg:rounded-2xl"
      >
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="flex min-h-[72px] flex-col items-center justify-center gap-1 bg-white px-1 py-2 text-center">
            <span aria-hidden="true" className="text-2xl">
              ✎
            </span>

            <span className="text-[11px] leading-4">Teksthulp</span>
          </div>

          <button
            type="button"
            onClick={() => toggleMenu("size")}
            className={toolClass}
          >
            <span className="text-xl font-medium">{textBox.style.size}</span>

            <span className="text-[11px]">Formaat</span>
          </button>

          <button
            type="button"
            onClick={() => toggleMenu("font")}
            className={toolClass}
          >
            <span
              className="text-xl"
              style={{
                fontFamily: editorFontDefinitions.find(
                  (font) => font.id === textBox.style.family,
                )?.cssFamily,
              }}
            >
              Aa
            </span>

            <span className="text-[11px]">Lettertype</span>
          </button>

          <button
            type="button"
            onClick={() => toggleMenu("color")}
            className={toolClass}
          >
            <span
              className="h-7 w-7 rounded-full border border-stone-300 shadow-sm"
              style={{
                backgroundColor: textBox.style.color,
              }}
            />

            <span className="text-[11px]">Kleur</span>
          </button>

          <button
            type="button"
            onClick={() => toggleMenu("align")}
            className={toolClass}
          >
            <span aria-hidden="true" className="text-2xl leading-none">
              ≡
            </span>

            <span className="text-[11px]">Uitlijning</span>
          </button>

          <button
            type="button"
            onClick={() => toggleMenu("scale")}
            className={toolClass}
          >
            <span aria-hidden="true" className="text-2xl leading-none">
              ↘
            </span>

            <span className="text-[11px]">Schaal</span>
          </button>

          <button
            type="button"
            onClick={() => toggleMenu("rotate")}
            className={toolClass}
          >
            <span aria-hidden="true" className="text-2xl leading-none">
              ↻
            </span>

            <span className="text-[11px]">Draaien</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveMenu(null)}
            className={toolClass}
          >
            <span aria-hidden="true" className="text-2xl leading-none">
              ↘
            </span>

            <span className="text-[11px]">Verplaatsen</span>
          </button>

          <button
            type="button"
            onClick={onRemove}
            className={`${toolClass} text-rose-700 hover:bg-rose-50`}
          >
            <span aria-hidden="true" className="text-xl">
              ⌫
            </span>

            <span className="text-[11px]">Verwijder</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onDone}
          className="flex min-h-[78px] shrink-0 flex-col items-center justify-center gap-1 border-t border-[#eee8df] bg-white px-1 py-2 text-center text-[#167a3f] transition hover:bg-[#f1faf4]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#167a3f] text-xl">
            ✓
          </span>

          <span className="text-[11px] text-stone-800">Klaar</span>
        </button>
      </nav>

      {activeMenu && (
        <div className="absolute right-full top-0 z-[90] mr-2 max-h-full w-[280px] overflow-y-auto rounded-2xl border border-[#ded5c8] bg-[#fffdf9] p-4 shadow-[0_14px_38px_rgba(38,62,54,0.18)]">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="text-sm font-bold text-stone-900">
              {activeMenu === "font"
                ? "Lettertype"
                : activeMenu === "color"
                  ? "Kleur"
                  : activeMenu === "align"
                    ? "Uitlijning"
                    : activeMenu === "size"
                      ? "Formaat"
                      : activeMenu === "scale"
                        ? "Schaal"
                        : "Draaien"}
            </h3>

            <button
              type="button"
              onClick={() => setActiveMenu(null)}
              aria-label="Menu sluiten"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-stone-100 text-stone-600"
            >
              ×
            </button>
          </div>

          {activeMenu === "font" && (
            <div className="space-y-2">
              {editorFontDefinitions.map((font) => {
                const active = textBox.style.family === font.id;

                return (
                  <button
                    key={font.id}
                    type="button"
                    onClick={() => {
                      updateStyle({
                        family: font.id as EditorTextFontFamily,
                      });

                      setActiveMenu(null);
                    }}
                    className={`flex min-h-11 w-full items-center rounded-xl border px-3 text-left ${
                      active
                        ? "border-[#285347] bg-[#eef4f1]"
                        : "border-stone-200 bg-white"
                    }`}
                  >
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
          )}

          {activeMenu === "color" && (
            <div className="max-h-[560px] space-y-2 overflow-y-auto overscroll-contain pr-1">
              {availableColors.map((color) => {
                const active =
                  textBox.style.color.toLowerCase() === color.id.toLowerCase();

                return (
                  <button
                    key={color.id}
                    type="button"
                    aria-label={color.label}
                    aria-pressed={active}
                    onClick={() =>
                      updateStyle({
                        color: color.id,
                      })
                    }
                    className={`flex min-h-12 w-full items-center gap-3 rounded-lg border-2 px-3 text-left transition ${
                      active
                        ? "border-[#2463eb] bg-[#e8efff]"
                        : "border-stone-300 bg-white hover:border-stone-400"
                    } focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2463eb]`}
                  >
                    <span
                      aria-hidden="true"
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 ${
                        active ? "border-[#2463eb]" : "border-stone-400"
                      }`}
                    >
                      {active && (
                        <span className="h-4 w-4 rounded-full bg-[#2463eb]" />
                      )}
                    </span>

                    <span
                      aria-hidden="true"
                      className="h-6 w-6 shrink-0 rounded border border-stone-200"
                      style={{
                        backgroundColor: color.id,
                      }}
                    />

                    <span className="text-sm text-stone-800">
                      {color.label}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {activeMenu === "align" && (
            <div className="space-y-5">
              <fieldset>
                <legend className="mb-2 text-sm text-stone-700">
                  Horizontaal
                </legend>

                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      ["left", "Links"],
                      ["center", "Midden"],
                      ["right", "Rechts"],
                    ] as const
                  ).map(([align, label]) => (
                    <button
                      key={align}
                      type="button"
                      title={label}
                      aria-label={label}
                      aria-pressed={textBox.style.align === align}
                      onClick={() =>
                        updateStyle({
                          align,
                        })
                      }
                      className={`flex h-12 items-center justify-center rounded-lg border-2 ${
                        textBox.style.align === align
                          ? "border-[#2463eb] bg-[#e8efff] text-[#173f35]"
                          : "border-stone-300 bg-white text-stone-700"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`flex w-7 flex-col gap-1 ${
                          align === "left"
                            ? "items-start"
                            : align === "right"
                              ? "items-end"
                              : "items-center"
                        }`}
                      >
                        <span className="h-0.5 w-6 rounded bg-current" />
                        <span className="h-0.5 w-4 rounded bg-current" />
                        <span className="h-0.5 w-6 rounded bg-current" />
                      </span>
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset>
                <legend className="mb-2 text-sm text-stone-700">
                  Verticaal
                </legend>

                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      ["top", "Boven"],
                      ["middle", "Midden"],
                      ["bottom", "Onder"],
                    ] as const
                  ).map(([align, label]) => (
                    <button
                      key={align}
                      type="button"
                      title={label}
                      aria-label={label}
                      aria-pressed={textBox.verticalAlign === align}
                      onClick={() =>
                        onChange({
                          verticalAlign: align,
                        })
                      }
                      className={`flex h-12 items-center justify-center rounded-lg border-2 ${
                        textBox.verticalAlign === align
                          ? "border-[#2463eb] bg-[#e8efff] text-[#173f35]"
                          : "border-stone-300 bg-white text-stone-700"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`flex h-7 w-7 flex-col ${
                          align === "top"
                            ? "justify-start"
                            : align === "bottom"
                              ? "justify-end"
                              : "justify-center"
                        }`}
                      >
                        <span className="h-0.5 w-full rounded bg-current" />
                      </span>
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>
          )}

          {activeMenu === "size" && (
            <label className="block">
              <span className="flex justify-between text-xs font-bold text-stone-700">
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
                className="mt-4 w-full accent-[#285347]"
              />
            </label>
          )}

          {activeMenu === "scale" && (
            <label className="block">
              <span className="flex justify-between text-xs font-bold text-stone-700">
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
                className="mt-4 w-full accent-[#285347]"
              />
            </label>
          )}

          {activeMenu === "rotate" && (
            <label className="block">
              <span className="flex justify-between text-xs font-bold text-stone-700">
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
                className="mt-4 w-full accent-[#285347]"
              />
            </label>
          )}
        </div>
      )}
    </div>
  );
}
