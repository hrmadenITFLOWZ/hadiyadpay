"use client";

import type { EditorPageLayout } from "../../../lib/card-editor";

interface LayoutControlsProps {
  activeLayout: EditorPageLayout;

  onSelect: (layout: EditorPageLayout) => void;

  onClose: () => void;
}

const layoutOptions: Array<{
  id: EditorPageLayout;
  label: string;
}> = [
  {
    id: "blank",
    label: "Blanco",
  },
  {
    id: "single-text",
    label: "Eén tekstvlak",
  },
  {
    id: "triple-text",
    label: "Drie tekstvlakken",
  },
];

export default function LayoutControls({
  activeLayout,
  onSelect,
  onClose,
}: LayoutControlsProps) {
  return (
    <section aria-label="Opmaak" className="space-y-4 p-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-xl font-bold text-stone-900">Opmaak</h3>

        <button
          type="button"
          onClick={onClose}
          aria-label="Opmaak sluiten"
          className="flex h-9 w-9 items-center justify-center rounded-full text-2xl text-stone-700 transition hover:bg-stone-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#285347]"
        >
          ×
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {layoutOptions.map((option) => {
          const active = activeLayout === option.id;

          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={active}
              onClick={() => onSelect(option.id)}
              className={`relative flex min-h-[174px] flex-col overflow-hidden rounded-xl border-2 bg-white p-3 transition ${
                active
                  ? "border-[#2463eb] ring-2 ring-[#2463eb]/15"
                  : "border-stone-300 hover:border-stone-400"
              } focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2463eb]`}
            >
              <span className="flex min-h-0 flex-1 items-stretch justify-stretch">
                {option.id === "blank" && (
                  <span className="flex h-full w-full items-center justify-center rounded-lg border border-stone-300">
                    <span className="text-center text-sm font-medium text-stone-700">
                      Blanco
                    </span>
                  </span>
                )}

                {option.id === "single-text" && (
                  <span className="flex h-full w-full items-center justify-center rounded-lg border-2 border-dashed border-[#78a8e8]">
                    <span className="flex h-7 w-7 items-center justify-center rounded-md border-2 border-stone-600 text-sm font-bold text-stone-700">
                      T
                    </span>
                  </span>
                )}

                {option.id === "triple-text" && (
                  <span className="grid h-full w-full grid-rows-3 gap-2">
                    {[0, 1, 2].map((index) => (
                      <span
                        key={index}
                        className="flex items-center justify-center rounded-md border-2 border-dashed border-[#78a8e8]"
                      >
                        <span className="flex h-6 w-6 items-center justify-center rounded border-2 border-stone-600 text-xs font-bold text-stone-700">
                          T
                        </span>
                      </span>
                    ))}
                  </span>
                )}
              </span>

              <span className="mt-3 text-center text-xs font-semibold text-stone-700">
                {option.label}
              </span>

              {active && (
                <span
                  aria-hidden="true"
                  className="absolute bottom-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#2463eb] text-sm font-bold text-white"
                >
                  ✓
                </span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
