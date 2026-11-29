"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

import type { CardOrientation } from "../../../lib/card-types";

import type { EditorStagePosition } from "./editor-stage-types";

interface EditorStageProps {
  activePosition: EditorStagePosition;
  orientation: CardOrientation;

  front: ReactNode;
  toolRail: ReactNode;
  contextToolRail?: ReactNode;
  insideLeft: ReactNode;
  insideRight: ReactNode;
  back: ReactNode;

  toolPanel: ReactNode;
  isToolPanelOpen: boolean;
  closePanelLabel: string;
  onCloseToolPanel: () => void;
}

interface PhysicalPageSize {
  width: number;
  height: number;
}

const FRONT_TO_INSIDE_GUTTER = 124;
const INSIDE_TO_BACK_GUTTER = 124;

export default function EditorStage({
  activePosition,
  orientation,
  front,
  toolRail,
  contextToolRail,
  insideLeft,
  insideRight,
  back,
  toolPanel,
  isToolPanelOpen,
  closePanelLabel,
  onCloseToolPanel,
}: EditorStageProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);

  const frontRef = useRef<HTMLDivElement>(null);
  const insideLeftRef = useRef<HTMLDivElement>(null);
  const insideRightRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLDivElement>(null);

  const [translateX, setTranslateX] = useState(0);

  const [pageSize, setPageSize] = useState<PhysicalPageSize>({
    width: 400,
    height: 600,
  });

  const [ready, setReady] = useState(false);

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const toolbar = toolbarRef.current;

    if (!viewport || !toolbar) {
      return;
    }

    const updatePageSize = () => {
      const ratio = orientation === "portrait" ? 2 / 3 : 4 / 3;

      const heightFromStage = Math.min(viewport.clientHeight * 0.98, 736);

      const desktop = viewport.clientWidth >= 1024;

      let nextHeight = heightFromStage;

      if (!desktop) {
        const availableWidth = Math.max(180, toolbar.offsetLeft - 24);

        const heightFromWidth = availableWidth / ratio;

        nextHeight = Math.min(heightFromStage, heightFromWidth);
      }

      const nextWidth = nextHeight * ratio;

      setPageSize((current) => {
        if (
          Math.abs(current.width - nextWidth) < 0.5 &&
          Math.abs(current.height - nextHeight) < 0.5
        ) {
          return current;
        }

        return {
          width: nextWidth,
          height: nextHeight,
        };
      });
    };

    updatePageSize();

    const observer = new ResizeObserver(updatePageSize);

    observer.observe(viewport);
    observer.observe(toolbar);

    return () => {
      observer.disconnect();
    };
  }, [orientation]);

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const toolbar = toolbarRef.current;
    const track = trackRef.current;

    if (!viewport || !toolbar || !track) {
      return;
    }

    const updateTrackPosition = () => {
      const target =
        activePosition === "front"
          ? frontRef.current
          : activePosition === "inside-left"
            ? insideLeftRef.current
            : activePosition === "inside-right"
              ? insideRightRef.current
              : backRef.current;

      if (!target) {
        return;
      }

      const desktop = viewport.clientWidth >= 1024;

      const targetCenter = target.offsetLeft + target.offsetWidth / 2;

      let focusCenter: number;

      if (desktop) {
        /*
         * Desktop:
         * de actieve fysieke kaartpagina staat altijd
         * direct rechts van de vaste editor-toolbar.
         *
         * Daardoor blijft de editorstructuur consistent:
         *
         * [ tool panel ][ toolbar ][ actieve kaart ]
         */
        const toolbarRight = toolbar.offsetLeft + toolbar.offsetWidth;

        const cardGap = 16;

        focusCenter = toolbarRight + cardGap + target.offsetWidth / 2;
      } else {
        /*
         * Mobiel:
         * de pagina gebruikt de vrije ruimte
         * links van de toolbar.
         */
        const availableRight = Math.max(180, toolbar.offsetLeft - 12);

        focusCenter = availableRight / 2;
      }

      const nextTranslateX = focusCenter - targetCenter;

      setTranslateX(nextTranslateX);

      setReady(true);
    };

    updateTrackPosition();

    const observer = new ResizeObserver(updateTrackPosition);

    observer.observe(viewport);
    observer.observe(track);
    observer.observe(toolbar);

    for (const element of [
      frontRef.current,
      insideLeftRef.current,
      insideRightRef.current,
      backRef.current,
    ]) {
      if (element) {
        observer.observe(element);
      }
    }

    return () => {
      observer.disconnect();
    };
  }, [activePosition, pageSize]);

  const physicalPageStyle = {
    width: `${pageSize.width}px`,
    height: `${pageSize.height}px`,
  };

  const toolbarTop = `calc(50% - ${pageSize.height / 2}px)`;

  return (
    <div
      ref={viewportRef}
      className="relative h-full min-h-0 w-full overflow-hidden bg-[#eeeae3]"
    >
      <div className="absolute inset-0 overflow-hidden">
        <div
          ref={trackRef}
          className="flex h-full min-h-0 w-max items-center px-[12vw] will-change-transform"
          style={{
            transform: `translate3d(${translateX}px, 0, 0)`,

            transition: ready
              ? "transform 480ms cubic-bezier(0.22, 1, 0.36, 1)"
              : "none",
          }}
        >
          <div
            ref={frontRef}
            data-stage-page="front"
            className="relative shrink-0"
            style={{
              ...physicalPageStyle,
              marginRight: `${FRONT_TO_INSIDE_GUTTER}px`,
            }}
          >
            <div className="h-full w-full overflow-hidden [&>*]:h-full [&>*]:w-full">
              {front}
            </div>
          </div>

          <div
            ref={insideLeftRef}
            data-stage-page="inside-left"
            className="relative shrink-0"
            style={physicalPageStyle}
          >
            {insideLeft}
          </div>

          <div
            ref={insideRightRef}
            data-stage-page="inside-right"
            className="relative shrink-0"
            style={physicalPageStyle}
          >
            {insideRight}
          </div>

          <div
            ref={backRef}
            data-stage-page="back"
            className="relative shrink-0"
            style={{
              ...physicalPageStyle,
              marginLeft: `${INSIDE_TO_BACK_GUTTER}px`,
            }}
          >
            <div className="h-full w-full overflow-hidden [&>*]:h-full [&>*]:w-full">
              {back}
            </div>
          </div>
        </div>
      </div>

      {contextToolRail && (
        <div
          data-stage-context-toolbar="true"
          className="
            absolute
            z-[60]
            h-[84%]
            w-[78px]

            right-[74px]

            sm:right-[96px]
            sm:w-[86px]

            lg:left-[calc(32.6%-100px)]
            lg:right-auto
            lg:w-[92px]
          "
          style={{
            top: toolbarTop,
          }}
        >
          {contextToolRail}
        </div>
      )}
      <div
        ref={toolbarRef}
        data-stage-toolbar="true"
        className="
          absolute
          right-2
          
          z-40
          h-[84%]
          w-[64px]

          sm:right-4
          sm:w-[76px]

          lg:left-[32.6%]
          lg:right-auto
          lg:w-[92px]
        "
        style={{
          top: toolbarTop,
        }}
      >
        {toolRail}
      </div>

      <aside
        aria-hidden={!isToolPanelOpen}
        className={`fixed inset-x-2 bottom-[118px] z-[80] max-h-[52dvh] overflow-hidden transition-all duration-300 sm:inset-x-4 sm:bottom-[138px] lg:absolute lg:bottom-auto lg:left-[calc(32.6%-308px)] lg:right-auto lg:top-[8%] lg:h-[84%] lg:w-[300px] lg:max-h-none ${
          isToolPanelOpen
            ? "translate-y-0 opacity-100"
            : "pointer-events-none translate-y-[calc(100%+40px)] opacity-0 lg:translate-x-[calc(100%+40px)] lg:translate-y-0"
        }`}
      >
        <div className="flex h-full max-h-[52dvh] min-h-0 flex-col overflow-hidden rounded-t-[1.5rem] border border-[#ded5c8] bg-[#fffdf9] shadow-[0_-14px_38px_rgba(38,62,54,0.20)] lg:max-h-none lg:rounded-[1.5rem] lg:shadow-[0_14px_38px_rgba(38,62,54,0.16)]">
          <div className="flex shrink-0 justify-end border-b border-[#eee8df] px-3 py-2">
            <button
              type="button"
              onClick={onCloseToolPanel}
              aria-label={closePanelLabel}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-stone-100 text-lg text-stone-600 transition hover:bg-stone-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#285347]"
            >
              ×
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            {toolPanel}
          </div>
        </div>
      </aside>
    </div>
  );
}
