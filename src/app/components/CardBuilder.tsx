"use client";

import {
  useEffect,
  useReducer,
  useRef,
  useState,
  type ChangeEvent,
} from "react";

import type { CardLanguage, CardOption } from "../../lib/card-types";

import {
  createEditorRuntimeState,
  createStickerInstance,
  editorColorOptions,
  editorReducer,
  loadDraftFromStorage,
  saveDraftToStorage,
  type EditorAction,
  type EditorPageLayout,
  type EditorPhotoFrameSize,
  type EditorPhotoLayer,
  type EditorPosition,
  type EditorPreviewMode,
  type EditorStickerChanges,
  type EditorTextBox,
  type EditorTextLayer,
} from "../../lib/card-editor";

import { serializeEditorDraft } from "../../lib/card-order";

import { getCardComposition } from "../../lib/card-composition";

import type { StickerAsset } from "../data/stickers";

import CheckoutModal from "./CheckoutModal";
import OpenCardPreview from "./OpenCardPreview";
import useDialogAccessibility from "../hooks/useDialogAccessibility";
import FreeTextControls from "./editor/FreeTextControls";
import PhotoControls from "./editor/PhotoControls";
import LayoutControls from "./editor/LayoutControls";
import StickerControls from "./editor/StickerControls";
import PreviewControls from "./editor/PreviewControls";
import ResetControls from "./editor/ResetControls";
import EditorStatus from "./editor/EditorStatus";
import EditorTopBar from "./editor/EditorTopBar";
import EditorTextToolRail from "./editor/EditorTextToolRail";

import {
  default as EditorPageNavigation,
  type EditorPage,
} from "./editor/EditorPageNavigation";

import {
  default as EditorToolRail,
  type EditorTool,
} from "./editor/EditorToolRail";

import EditorStage from "./editor/EditorStage";
import EditorFrontPage from "./editor/EditorFrontPage";
import EditorInsideLeftPage from "./editor/EditorInsideLeftPage";
import EditorInsideRightPage from "./editor/EditorInsideRightPage";

import {
  type EditorStagePosition,
  isInsideStage,
} from "./editor/editor-stage-types";
interface CardBuilderProps {
  card: CardOption;
  currentLanguage: CardLanguage;
  onClose: () => void;
}

type SelectedEditorLayer = "photo" | "text" | "sticker";

const MAX_IMAGE_SIZE_BYTES = 8 * 1024 * 1024;

const MAX_ORDER_PHOTO_BYTES = 1800 * 1024;

const SUPPORTED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

function revokeOwnedPhotoUrl(
  url: string,
  ownedUrls: Set<string>,
  files: Map<string, File>,
) {
  if (ownedUrls.delete(url)) {
    URL.revokeObjectURL(url);

    files.delete(url);
  }
}

async function compressPhotoForOrder(file: File): Promise<File> {
  const image = await createImageBitmap(file);

  const longestSide = Math.max(image.width, image.height);

  let scale = Math.min(1, 1800 / longestSide);

  let blob: Blob | null = null;

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const canvas = document.createElement("canvas");

    canvas.width = Math.max(1, Math.round(image.width * scale));

    canvas.height = Math.max(1, Math.round(image.height * scale));

    const context = canvas.getContext("2d");

    if (!context) {
      image.close();

      throw new Error("Photo could not be prepared for checkout");
    }

    context.fillStyle = "#ffffff";

    context.fillRect(0, 0, canvas.width, canvas.height);

    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, "image/jpeg", 0.86 - attempt * 0.08);
    });

    if (blob && blob.size <= MAX_ORDER_PHOTO_BYTES) {
      break;
    }

    scale *= 0.82;
  }

  image.close();

  if (!blob || blob.size > MAX_ORDER_PHOTO_BYTES) {
    throw new Error("Photo could not be reduced to the secure upload limit");
  }

  return new File([blob], "card-photo.jpg", {
    type: "image/jpeg",
  });
}

export default function CardBuilder({
  card,
  currentLanguage,
  onClose,
}: CardBuilderProps) {
  const initialState = () => {
    const savedDraft = loadDraftFromStorage(card, currentLanguage);

    if (savedDraft) {
      const normalizedDraft = {
        ...savedDraft,

        side: "inside" as const,

        previewMode:
          savedDraft.previewMode === "full"
            ? ("clean" as const)
            : savedDraft.previewMode,
      };

      return {
        draft: normalizedDraft,

        history: [normalizedDraft],

        historyIndex: 0,
      };
    }

    const runtime = createEditorRuntimeState(card, currentLanguage);

    const normalizedDraft = {
      ...runtime.draft,

      side: "inside" as const,

      previewMode:
        runtime.draft.previewMode === "full"
          ? ("clean" as const)
          : runtime.draft.previewMode,
    };

    return {
      ...runtime,

      draft: normalizedDraft,

      history: [normalizedDraft],

      historyIndex: 0,
    };
  };

  const [editorState, dispatch] = useReducer(
    editorReducer,
    {
      card,
      currentLanguage,
    },
    initialState,
  );

  const [activePage, setActivePage] = useState<EditorPage>("front");

  const [activeStagePosition, setActiveStagePosition] =
    useState<EditorStagePosition>("front");

  const [activeTool, setActiveTool] = useState<EditorTool | null>(null);

  const [activeTextLayer, setActiveTextLayer] =
    useState<EditorTextLayer>("message");

  const [selectedLayer, setSelectedLayer] =
    useState<SelectedEditorLayer>("text");

  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(
    null,
  );

  const [selectedTextBoxId, setSelectedTextBoxId] = useState<string | null>(
    null,
  );

  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  const [isCheckoutSubmitting, setIsCheckoutSubmitting] = useState(false);

  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  const ownedPhotoUrlsRef = useRef(new Set<string>());

  const photoFilesRef = useRef(new Map<string, File>());

  const photoInputRef = useRef<HTMLInputElement>(null);

  const pendingStickerPositionRef = useRef<EditorPosition | null>(null);

  const pendingStickerSlotRef = useRef<"top" | "bottom" | null>(null);

  const checkoutSubmittingRef = useRef(false);

  const isMountedRef = useRef(false);

  const dialogRef = useDialogAccessibility<HTMLDivElement>(
    !isCheckoutOpen,
    onClose,
  );

  const draft = editorState.draft;

  const activeSideData =
    activeStagePosition === "front"
      ? draft.front
      : activeStagePosition === "inside-left"
        ? draft.insideLeft
        : draft.inside;

  const currentTextStyle = activeSideData.textStyles[activeTextLayer];

  const selectedTextBox = selectedTextBoxId
    ? (activeSideData.textBoxes.find(
        (textBox) => textBox.id === selectedTextBoxId,
      ) ?? null)
    : null;

  const activePageLayout: EditorPageLayout = activeSideData.pageLayout;
  const commitAction = (action: EditorAction) => {
    dispatch(action);

    setHasUnsavedChanges(true);
  };

  const text = {
    so: {
      invalidImage: "Dooro sawir JPEG, PNG ama WebP oo aan ka weynayn 8 MB.",

      imageError: "Sawirkan lama furi karin.",

      resetCard: "Dib uga bilow Hadiyaddan",

      resetSide: "Gudaha dib u hagaaji",

      resetConfirm: "Ma hubtaa inaad Hadiyaddan dib uga bilaabayso?",

      editing: "Shakhsiyee",

      preview: "Eeg natiijada",

      full: "Muuqaal buuxa",

      photoSize: "Qaabka",

      small: "Yar",

      medium: "Dhexdhexaad",

      large: "Weyn",

      resetTransform: "Sawirka soo celi",

      reselectPhoto: "Fadlan sawirkaaga mar kale dooro.",

      adjustPhoto: "Sawirkaaga",

      remove: "Ka saar",

      changePhoto: "Dooro sawir kale",

      dragPhoto:
        "Sawirka ku jiid kaarka si aad u muujiso qaybta ugu quruxda badan.",

      front: "Dibadda Hadiyaddaada",

      inside: "Gudaha Hadiyaddaada",

      back: "Gadaasha Hadiyaddaada",

      frontDescription: "Tani waa muuqaalka hore ee Hadiyaddaada.",

      insideDescription:
        "Ku dar fariin, sawir iyo qurxin qofka helaya loogu talagalay.",

      backDescription: "Bogga gadaal dhawaan ayuu diyaar noqonayaa.",

      toolPanel: "Qalabka",

      closePanel: "Xir qalabka",

      giftSection: "Ka dhig mid ka sii gaar ah",

      giftTitle: "Ku dar hadiyad",

      giftDescription:
        "Dhawaan waxaad Hadiyadda ku dari kartaa daabacaad, jir ama xusuus gaar ah.",

      comingSoon: "Dhawaan",

      moreOptions: "Wax badan ka beddel",
    },

    en: {
      invalidImage: "Choose a JPEG, PNG or WebP image no larger than 8 MB.",

      imageError: "We could not open this image.",

      resetCard: "Start this Hadiyad again",

      resetSide: "Restore the inside",

      resetConfirm: "Are you sure you want to start this Hadiyad again?",

      editing: "Personalise",

      preview: "See the result",

      full: "Full view",

      photoSize: "Format",

      small: "Small",

      medium: "Medium",

      large: "Large",

      resetTransform: "Restore photo",

      reselectPhoto: "Please choose your photo again.",

      adjustPhoto: "Your photo",

      remove: "Remove",

      changePhoto: "Choose another photo",

      dragPhoto: "Drag your photo across the card to show its best part.",

      front: "Front of your Hadiyad",

      inside: "Inside your Hadiyad",

      back: "Back of your Hadiyad",

      frontDescription: "This is the front of your Hadiyad.",

      insideDescription:
        "Add meaningful words, a favourite photo and personal details.",

      backDescription: "Back-page personalisation is coming soon.",

      toolPanel: "Personalise",

      closePanel: "Close personalisation panel",

      giftSection: "Make it even more special",

      giftTitle: "Add a gift",

      giftDescription:
        "Soon you can pair your Hadiyad with a print, frame or meaningful keepsake.",

      comingSoon: "Coming soon",

      moreOptions: "More ways to personalise",
    },

    nl: {
      invalidImage:
        "Kies een JPEG-, PNG- of WebP-afbeelding van maximaal 8 MB.",

      imageError: "We konden deze afbeelding niet openen.",

      resetCard: "Opnieuw beginnen",

      resetSide: "Binnenkant herstellen",

      resetConfirm:
        "Weet je zeker dat je opnieuw wilt beginnen met deze Hadiyad?",

      editing: "Personaliseren",

      preview: "Bekijk resultaat",

      full: "Volledige weergave",

      photoSize: "Formaat",

      small: "Klein",

      medium: "Middel",

      large: "Groot",

      resetTransform: "Herstel foto",

      reselectPhoto: "Kies je foto opnieuw om verder te gaan.",

      adjustPhoto: "Jouw foto",

      remove: "Verwijder",

      changePhoto: "Kies een andere foto",

      dragPhoto:
        "Sleep je foto over de kaart om precies het mooiste deel te laten zien.",

      front: "Voorkant van jouw Hadiyad",

      inside: "Binnenin jouw Hadiyad",

      back: "Achterkant van jouw Hadiyad",

      frontDescription: "Dit is de voorkant van jouw Hadiyad.",

      insideDescription:
        "Voeg jouw boodschap, favoriete foto en persoonlijke details toe.",

      backDescription:
        "De achterkant personaliseren wordt binnenkort beschikbaar.",

      toolPanel: "Personaliseren",

      closePanel: "Personalisatiepaneel sluiten",

      giftSection: "Maak het nog bijzonderder",

      giftTitle: "Voeg een cadeau toe",

      giftDescription:
        "Binnenkort combineer je jouw Hadiyad met een print, lijst of bijzonder aandenken.",

      comingSoon: "Binnenkort",

      moreOptions: "Meer mogelijkheden",
    },
  }[currentLanguage];

  useEffect(() => {
    if (draft.side !== "inside") {
      dispatch({
        type: "SET_SIDE",

        side: "inside",
      });

      return;
    }

    if (draft.previewMode === "full") {
      dispatch({
        type: "SET_PREVIEW_MODE",

        mode: "clean",
      });
    }
  }, [draft.side, draft.previewMode]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      saveDraftToStorage(card, draft);

      setHasUnsavedChanges(false);
    }, 250);

    return () => window.clearTimeout(timer);
  }, [card, draft]);

  useEffect(() => {
    if (
      selectedStickerId &&
      !activeSideData.stickers.some(
        (sticker) => sticker.id === selectedStickerId,
      )
    ) {
      setSelectedStickerId(null);

      if (selectedLayer === "sticker") {
        setSelectedLayer("text");
      }
    }
  }, [activeSideData.stickers, selectedLayer, selectedStickerId]);

  useEffect(() => {
    const referencedUrls = new Set<string>();

    for (const snapshot of [editorState.draft, ...editorState.history]) {
      const sources = [
        snapshot.front.photo?.src,
        snapshot.insideLeft.photo?.src,
        snapshot.inside.photo?.src,
      ];

      for (const source of sources) {
        if (source?.startsWith("blob:")) {
          referencedUrls.add(source);
        }
      }
    }

    for (const url of ownedPhotoUrlsRef.current) {
      if (!referencedUrls.has(url)) {
        revokeOwnedPhotoUrl(
          url,
          ownedPhotoUrlsRef.current,
          photoFilesRef.current,
        );
      }
    }
  }, [editorState]);

  useEffect(() => {
    isMountedRef.current = true;

    const ownedPhotoUrls = ownedPhotoUrlsRef.current;

    const photoFiles = photoFilesRef.current;

    return () => {
      isMountedRef.current = false;

      for (const url of ownedPhotoUrls) {
        revokeOwnedPhotoUrl(url, ownedPhotoUrls, photoFiles);
      }
    };
  }, []);

  useEffect(() => {
    if (!hasUnsavedChanges) {
      return;
    }

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();

      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasUnsavedChanges]);

  const handleImageUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (
      !SUPPORTED_IMAGE_TYPES.has(file.type) ||
      file.size > MAX_IMAGE_SIZE_BYTES
    ) {
      window.alert(text.invalidImage);

      event.target.value = "";

      return;
    }

    const nextUrl = URL.createObjectURL(file);

    ownedPhotoUrlsRef.current.add(nextUrl);

    photoFilesRef.current.set(nextUrl, file);

    const previewImage = new window.Image();

    previewImage.onerror = () => {
      revokeOwnedPhotoUrl(
        nextUrl,
        ownedPhotoUrlsRef.current,
        photoFilesRef.current,
      );

      window.alert(text.imageError);
    };

    previewImage.onload = () => {
      if (!isMountedRef.current) {
        revokeOwnedPhotoUrl(
          nextUrl,
          ownedPhotoUrlsRef.current,
          photoFilesRef.current,
        );

        return;
      }

      const photo: EditorPhotoLayer = {
        src: nextUrl,

        width: previewImage.naturalWidth,

        height: previewImage.naturalHeight,

        scale: 1,

        x: 50,

        y: 50,

        rotation: 0,

        frameX: 50,
        frameY: 50,
        frameWidth: 42,
        frameHeight: 42,
        frameSize: "large",

        requiresReselection: false,
      };

      setSelectedLayer("photo");

      setActiveTool("photo");

      setSelectedStickerId(null);

      commitAction({
        type: "UPLOAD_PHOTO",

        photo,
      });
    };

    previewImage.src = nextUrl;

    event.target.value = "";
  };

  const handleFrameSizeChange = (frameSize: EditorPhotoFrameSize) => {
    if (!activeSideData.photo) {
      return;
    }

    commitAction({
      type: "ADJUST_PHOTO",

      changes: {
        frameSize,
      },
    });
  };

  const handleApplyPageLayout = (layout: EditorPageLayout) => {
    /*
     * Opmaak bewaart voortaan alleen de paginastructuur.
     *
     * Een layout-slot is nog geen echte EditorTextBox.
     * De tekstbox wordt pas aangemaakt wanneer de gebruiker
     * straks op "Tekst toevoegen" in een slot klikt.
     */

    commitAction({
      type: "SET_PAGE_LAYOUT",
      layout,
    });

    /*
     * Bij het wisselen van opmaak beginnen de vooraf
     * ingedeelde tekstzones opnieuw leeg.
     *
     * Vrije objecten uit de vorige opmaak worden daarom
     * verwijderd voordat de nieuwe placeholders verschijnen.
     */
    for (const textBox of activeSideData.textBoxes) {
      commitAction({
        type: "REMOVE_TEXT_BOX",
        textBoxId: textBox.id,
      });
    }

    setSelectedTextBoxId(null);
    setSelectedStickerId(null);
    setSelectedLayer("text");
  };
  const handleAddLayoutText = (
    layoutSlot: "single" | "top" | "middle" | "bottom",
  ) => {
    /*
     * Voorkom dat hetzelfde Opmaak-slot
     * meer dan één tekstbox krijgt.
     */
    const existingTextBox = activeSideData.textBoxes.find(
      (textBox) => textBox.layoutSlot === layoutSlot,
    );

    if (existingTextBox) {
      setSelectedTextBoxId(existingTextBox.id);
      setSelectedStickerId(null);
      setSelectedLayer("text");
      setActiveTool("text");

      return;
    }

    const randomPart =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

    const textBoxId = `layout-text-${layoutSlot}-${randomPart}`;

    const highestZIndex = Math.max(
      0,
      ...activeSideData.textBoxes.map((textBox) => textBox.zIndex),
    );

    /*
     * De positie komt overeen met het midden
     * van het bijbehorende gestippelde slot.
     */
    const slotPosition = {
      single: {
        x: 50,
        y: 50,
        width: 86,
        height: 86,
      },

      top: {
        x: 50,
        y: 19.5,
        width: 86,
        height: 25,
      },

      middle: {
        x: 50,
        y: 50,
        width: 86,
        height: 25,
      },

      bottom: {
        x: 50,
        y: 80.5,
        width: 86,
        height: 25,
      },
    }[layoutSlot];

    const textBox: EditorTextBox = {
      id: textBoxId,

      value: "",

      x: slotPosition.x,
      y: slotPosition.y,
      width: slotPosition.width,
      height: slotPosition.height,

      scale: 1,
      rotation: 0,

      verticalAlign: "middle",
      layoutSlot,

      zIndex: highestZIndex + 1,

      style: {
        color: "#000000",
        align: "center",
        size: 30,

        family: "fuzzy-bubbles",

        bold: false,
        italic: false,
        underline: false,
      },
    };

    commitAction({
      type: "ADD_TEXT_BOX",
      textBox,
    });

    setSelectedTextBoxId(textBoxId);
    setSelectedStickerId(null);
    setSelectedLayer("text");
    setActiveTool("text");
  };
  const handleAddTextBox = () => {
    const randomPart =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

    const textBoxId = `text-${randomPart}`;

    const highestZIndex = Math.max(
      0,
      ...activeSideData.textBoxes.map((textBox) => textBox.zIndex),
    );

    const textBox: EditorTextBox = {
      id: textBoxId,

      value: "",

      x: 50,
      y: 50,

      width: 62,
      height: 18,

      scale: 1,
      rotation: 0,
      verticalAlign: "middle",

      zIndex: highestZIndex + 1,

      style: {
        color: "#173f35",
        align: "center",
        size: 30,

        family: "fuzzy-bubbles",

        bold: false,
        italic: false,
        underline: false,
      },
    };

    commitAction({
      type: "ADD_TEXT_BOX",
      textBox,
    });

    setSelectedTextBoxId(textBoxId);
    setSelectedStickerId(null);
    setSelectedLayer("text");
  };

  const handleMoveText = (direction: "up" | "down") => {
    const currentPosition = activeSideData.textPositions[activeTextLayer];

    const movement = direction === "up" ? -3 : 3;

    commitAction({
      type: "SET_TEXT_POSITION",

      layer: activeTextLayer,

      position: {
        x: currentPosition.x,

        y: Math.min(92, Math.max(8, currentPosition.y + movement)),
      },
    });
  };

  const handleResetTextPosition = () => {
    const composition = getCardComposition(card, "inside");

    const defaultPosition = composition.defaultTextPositions[activeTextLayer];

    commitAction({
      type: "SET_TEXT_POSITION",

      layer: activeTextLayer,

      position: {
        x: defaultPosition.x,

        y: defaultPosition.y,
      },
    });
  };

  const handleAddSticker = (asset: StickerAsset) => {
    const sticker = createStickerInstance(
      {
        id: asset.id,

        src: asset.src,

        label: asset.label[currentLanguage],

        defaultWidth: asset.defaultWidth,

        defaultScale: asset.defaultScale,

        defaultRotation: asset.defaultRotation,
      },
      activeSideData.stickers,
      pendingStickerPositionRef.current ?? undefined,
    );

    const pendingSlot = pendingStickerSlotRef.current;

    pendingStickerPositionRef.current = null;
    pendingStickerSlotRef.current = null;

    commitAction({
      type: "ADD_STICKER",

      sticker: {
        ...sticker,

        slot: pendingSlot ?? undefined,
      },
    });

    setActiveTool(null);

    setSelectedLayer("sticker");

    setSelectedStickerId(sticker.id);
  };

  const handleSelectSticker = (stickerId: string) => {
    setSelectedLayer("sticker");
    setSelectedStickerId(stickerId);
  };

  const handleStickerChange = (
    stickerId: string,
    changes: EditorStickerChanges,
    recordHistory: boolean,
  ) => {
    dispatch({
      type: "UPDATE_STICKER",

      stickerId,

      changes,

      recordHistory: false,
    });

    setSelectedLayer("sticker");
    setSelectedStickerId(stickerId);

    setHasUnsavedChanges(true);

    if (recordHistory) {
      dispatch({
        type: "COMMIT_DRAFT",
      });
    }
  };

  const handleRemoveSticker = (stickerId: string) => {
    commitAction({
      type: "REMOVE_STICKER",

      stickerId,
    });

    setSelectedStickerId(null);

    setSelectedLayer("text");
  };

  const handleDuplicateSticker = (stickerId: string) => {
    const randomPart =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

    const newStickerId = `sticker-${randomPart}`;

    commitAction({
      type: "DUPLICATE_STICKER",

      stickerId,

      newStickerId,
    });

    setActiveTool("stickers");

    setSelectedLayer("sticker");

    setSelectedStickerId(newStickerId);
  };

  const handleResetCard = () => {
    if (!window.confirm(text.resetConfirm)) {
      return;
    }

    commitAction({
      type: "RESET_CARD",

      card,

      currentLanguage,
    });

    setActiveTool("text");

    setSelectedLayer("text");

    setSelectedStickerId(null);

    setActivePage("front");
  };

  const handleCheckout = async () => {
    if (checkoutSubmittingRef.current) {
      return;
    }

    checkoutSubmittingRef.current = true;

    setCheckoutError(null);

    setIsCheckoutSubmitting(true);

    try {
      const formData = new FormData();

      formData.set("cardId", card.id);

      formData.set("language", currentLanguage);

      formData.set(
        "draft",
        JSON.stringify(
          serializeEditorDraft({
            ...draft,

            side: "inside",

            previewMode:
              draft.previewMode === "full" ? "clean" : draft.previewMode,
          }),
        ),
      );

      /*
       * Checkout gebruikt momenteel één binnenfoto.
       * Geef voorrang aan de fysieke linker binnenpagina.
       */
      const photo = draft.insideLeft.photo ?? draft.inside.photo;

      if (photo) {
        if (photo.requiresReselection || !photo.src) {
          throw new Error(text.reselectPhoto);
        }

        const sourceFile = photoFilesRef.current.get(photo.src);

        if (!sourceFile) {
          throw new Error(text.reselectPhoto);
        }

        formData.set("photoInside", await compressPhotoForOrder(sourceFile));
      }

      const response = await fetch("/api/orders", {
        method: "POST",

        body: formData,
      });

      const result: unknown = await response.json().catch(() => null);

      if (
        !response.ok ||
        !result ||
        typeof result !== "object" ||
        !("checkoutUrl" in result) ||
        typeof result.checkoutUrl !== "string"
      ) {
        const message =
          result &&
          typeof result === "object" &&
          "error" in result &&
          typeof result.error === "string"
            ? result.error
            : "Checkout could not be started. Please try again later.";

        throw new Error(message);
      }

      const checkoutUrl = new URL(result.checkoutUrl);

      const isStripeCheckout =
        checkoutUrl.protocol === "https:" &&
        checkoutUrl.hostname === "checkout.stripe.com" &&
        !checkoutUrl.username &&
        !checkoutUrl.password;

      const isDevelopmentOrder =
        process.env.NODE_ENV === "development" &&
        checkoutUrl.origin === window.location.origin;

      if (!isStripeCheckout && !isDevelopmentOrder) {
        throw new Error("The secure checkout URL was not valid");
      }

      window.location.assign(checkoutUrl.toString());
    } catch (error) {
      checkoutSubmittingRef.current = false;

      setCheckoutError(
        error instanceof Error
          ? error.message
          : "Checkout could not be started. Please try again later.",
      );

      setIsCheckoutSubmitting(false);
    }
  };

  const handleToolSelect = (tool: EditorTool) => {
    const editingFront = activeStagePosition === "front";

    if (editingFront) {
      setActivePage("front");

      if (draft.side !== "front") {
        commitAction({
          type: "SET_SIDE",
          side: "front",
        });
      }
    } else if (
      activeStagePosition === "inside-left" ||
      activeStagePosition === "inside-right"
    ) {
      setActivePage("inside");

      if (draft.side !== "inside") {
        commitAction({
          type: "SET_SIDE",
          side: "inside",
        });
      }

      const targetInsidePage =
        activeStagePosition === "inside-left" ? "left" : "right";

      if (draft.insidePage !== targetInsidePage) {
        commitAction({
          type: "SET_INSIDE_PAGE",
          page: targetInsidePage,
        });
      }
    }

    setActiveTool(tool);

    if (tool === "layout") {
      setSelectedTextBoxId(null);
      setSelectedStickerId(null);
      setSelectedLayer("text");
      return;
    }
    if (tool === "text") {
      /*
       * Greetz-achtige flow:
       * iedere klik op Tekst maakt een zelfstandig
       * tekstobject op de actieve fysieke kaart.
       */
      handleAddTextBox();

      return;
    }

    if (tool === "photo") {
      setSelectedTextBoxId(null);
      setSelectedLayer("photo");
      setSelectedStickerId(null);
      return;
    }

    if (tool === "stickers") {
      setSelectedTextBoxId(null);
      setSelectedLayer("sticker");
    }
  };
  const handlePageChange = (page: EditorPage) => {
    setActivePage(page);
    setSelectedStickerId(null);

    if (page === "front") {
      setActiveStagePosition("front");
      setActiveTool(null);
      return;
    }

    if (page === "back") {
      setActiveStagePosition("back");
      setActiveTool(null);
      return;
    }

    setActiveStagePosition("inside-left");
    setActiveTool(null);

    if (draft.side !== "inside") {
      commitAction({
        type: "SET_SIDE",
        side: "inside",
      });
    }
  };

  const handleStagePositionChange = (position: EditorStagePosition) => {
    setActiveStagePosition(position);
    setActiveTool(null);
    setSelectedStickerId(null);

    if (position === "front") {
      setActivePage("front");
      setSelectedLayer("text");

      if (draft.side !== "front") {
        commitAction({
          type: "SET_SIDE",
          side: "front",
        });
      }

      return;
    }

    if (position === "back") {
      setActivePage("back");
      setSelectedLayer("text");
      return;
    }

    setActivePage("inside");
    setSelectedLayer("text");

    if (draft.side !== "inside") {
      commitAction({
        type: "SET_SIDE",
        side: "inside",
      });
    }

    const targetInsidePage = position === "inside-left" ? "left" : "right";

    if (draft.insidePage !== targetInsidePage) {
      commitAction({
        type: "SET_INSIDE_PAGE",
        page: targetInsidePage,
      });
    }
  };
  const handleContinueFromTopBar = () => {
    if (activeStagePosition === "front") {
      handleStagePositionChange("inside-left");
      return;
    }

    if (activeStagePosition === "inside-left") {
      handleStagePositionChange("inside-right");
      return;
    }

    if (activeStagePosition === "inside-right") {
      handleStagePositionChange("back");
      return;
    }

    setCheckoutError(null);
    setSelectedStickerId(null);
    setIsCheckoutOpen(true);
  };

  const renderInsidePreview = () => (
    <OpenCardPreview
      card={card}
      language={currentLanguage}
      inside={draft.inside}
      isOpen={true}
      interactive={draft.previewMode === "edit"}
      showEditGuides={draft.previewMode === "edit"}
      activeTextLayer={activeTextLayer}
      selectedLayer={selectedLayer}
      selectedStickerId={selectedStickerId}
      activeInsidePage={
        activeStagePosition === "inside-right" ? "right" : "left"
      }
      onClose={() => handlePageChange("front")}
      onRequestPhoto={() => {
        setSelectedLayer("photo");
        setSelectedStickerId(null);
      }}
      onTextSelect={(layer) => {
        setActiveTextLayer(layer);
        setSelectedLayer("text");
        setSelectedStickerId(null);
      }}
      onTextPositionChange={(layer, position, recordHistory) => {
        dispatch({
          type: "SET_TEXT_POSITION",

          layer,

          position,

          recordHistory: false,
        });

        setHasUnsavedChanges(true);

        if (recordHistory) {
          dispatch({
            type: "COMMIT_DRAFT",
          });
        }
      }}
      onPhotoSelect={() => {
        setSelectedLayer("photo");
        setSelectedStickerId(null);
      }}
      onPhotoPositionChange={(position, recordHistory) => {
        dispatch({
          type: "ADJUST_PHOTO",

          changes: position,

          recordHistory: false,
        });

        setHasUnsavedChanges(true);

        if (recordHistory) {
          dispatch({
            type: "COMMIT_DRAFT",
          });
        }
      }}
      onStickerSelect={handleSelectSticker}
      onStickerChange={handleStickerChange}
      onStickerRemove={handleRemoveSticker}
    />
  );

  const pageTitle =
    activePage === "front"
      ? text.front
      : activePage === "inside"
        ? text.inside
        : text.back;

  const pageDescription =
    activePage === "front"
      ? text.frontDescription
      : activePage === "inside"
        ? text.insideDescription
        : text.backDescription;

  const renderActiveToolPanel = () => {
    if (activeTool === "photo") {
      return (
        <PhotoControls
          hasPhoto={Boolean(
            activeSideData.photo && !activeSideData.photo.requiresReselection,
          )}
          inputRef={photoInputRef}
          onUpload={handleImageUpload}
          onRemove={() =>
            commitAction({
              type: "REMOVE_PHOTO",
            })
          }
          onFrameSizeChange={handleFrameSizeChange}
          frameSize={activeSideData.photo?.frameSize ?? "large"}
          onResetTransform={() =>
            commitAction({
              type: "RESET_PHOTO_TRANSFORM",

              position: {
                x: 50,

                y: 50,
              },
            })
          }
          labels={{
            photo: text.changePhoto,

            remove: text.remove,

            adjust: text.adjustPhoto,

            size: text.photoSize,

            small: text.small,

            medium: text.medium,

            large: text.large,

            reset: text.resetTransform,

            drag: text.dragPhoto,
          }}
        />
      );
    }

    if (activeTool === "layout") {
      return (
        <LayoutControls
          activeLayout={activePageLayout}
          onSelect={handleApplyPageLayout}
          onClose={() => setActiveTool(null)}
        />
      );
    }
    if (activeTool === "stickers") {
      return (
        <StickerControls
          language={currentLanguage}
          stickers={activeSideData.stickers}
          selectedStickerId={selectedStickerId}
          onAddSticker={handleAddSticker}
          onSelectSticker={handleSelectSticker}
          onScaleChange={(stickerId, scale) =>
            commitAction({
              type: "UPDATE_STICKER",

              stickerId,

              changes: {
                scale,
              },
            })
          }
          onRotationChange={(stickerId, rotation) =>
            commitAction({
              type: "UPDATE_STICKER",

              stickerId,

              changes: {
                rotation,
              },
            })
          }
          onBringForward={(stickerId) =>
            commitAction({
              type: "BRING_STICKER_FORWARD",

              stickerId,
            })
          }
          onSendBackward={(stickerId) =>
            commitAction({
              type: "SEND_STICKER_BACKWARD",

              stickerId,
            })
          }
          onBringToFront={(stickerId) =>
            commitAction({
              type: "BRING_STICKER_TO_FRONT",

              stickerId,
            })
          }
          onSendToBack={(stickerId) =>
            commitAction({
              type: "SEND_STICKER_TO_BACK",

              stickerId,
            })
          }
          onDuplicate={handleDuplicateSticker}
          onRemove={handleRemoveSticker}
        />
      );
    }

    return (
      <FreeTextControls
        textBox={selectedTextBox}
        colorOptions={editorColorOptions}
        onChange={(changes) => {
          if (!selectedTextBoxId) {
            return;
          }

          commitAction({
            type: "UPDATE_TEXT_BOX",
            textBoxId: selectedTextBoxId,
            changes,
          });
        }}
        onRemove={() => {
          if (!selectedTextBoxId) {
            return;
          }

          commitAction({
            type: "REMOVE_TEXT_BOX",
            textBoxId: selectedTextBoxId,
          });

          setSelectedTextBoxId(null);
          setActiveTool(null);
        }}
        onDone={() => {
          setSelectedTextBoxId(null);
          setActiveTool(null);
        }}
      />
    );
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex h-[100dvh] flex-col overflow-hidden bg-[#eeeae3]">
        <EditorTopBar
          language={currentLanguage}
          canUndo={editorState.historyIndex > 0}
          canRedo={editorState.historyIndex < editorState.history.length - 1}
          isSubmitting={isCheckoutSubmitting}
          onClose={onClose}
          onUndo={() =>
            dispatch({
              type: "UNDO",
            })
          }
          onRedo={() =>
            dispatch({
              type: "REDO",
            })
          }
          onContinue={handleContinueFromTopBar}
        />

        <main className="relative min-h-0 flex-1 overflow-hidden">
          <div
            ref={dialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal={!isCheckoutOpen}
            aria-hidden={isCheckoutOpen}
            aria-labelledby="card-editor-heading"
            className="h-full min-h-0 w-full overflow-hidden"
          >
            <h2 id="card-editor-heading" className="sr-only">
              {pageTitle}
            </h2>

            <EditorStage
              activePosition={activeStagePosition}
              orientation={card.orientation}
              front={
                <EditorFrontPage
                  card={card}
                  language={currentLanguage}
                  onOpen={() => handleStagePositionChange("inside-left")}
                />
              }
              contextToolRail={
                activeTool === "text" && selectedTextBox ? (
                  <EditorTextToolRail
                    textBox={selectedTextBox}
                    colorOptions={editorColorOptions}
                    onChange={(changes) => {
                      if (!selectedTextBoxId) {
                        return;
                      }

                      commitAction({
                        type: "UPDATE_TEXT_BOX",
                        textBoxId: selectedTextBoxId,
                        changes,
                      });
                    }}
                    onRemove={() => {
                      if (!selectedTextBoxId) {
                        return;
                      }

                      commitAction({
                        type: "REMOVE_TEXT_BOX",
                        textBoxId: selectedTextBoxId,
                      });

                      setSelectedTextBoxId(null);
                      setActiveTool(null);
                    }}
                    onDone={() => {
                      setSelectedTextBoxId(null);
                      setActiveTool(null);
                    }}
                  />
                ) : null
              }
              insideLeft={
                <EditorInsideLeftPage
                  card={card}
                  language={currentLanguage}
                  inside={draft.insideLeft}
                  interactive={
                    draft.previewMode === "edit" &&
                    activeStagePosition === "inside-left"
                  }
                  showEditGuides={
                    draft.previewMode === "edit" &&
                    activeStagePosition === "inside-left"
                  }
                  activeTextLayer={activeTextLayer}
                  selectedLayer={selectedLayer}
                  selectedStickerId={selectedStickerId}
                  selectedTextBoxId={selectedTextBoxId}
                  onTextBoxSelect={(textBoxId) => {
                    setSelectedTextBoxId(textBoxId);
                    setSelectedStickerId(null);
                    setSelectedLayer("text");
                    setActiveTool("text");
                  }}
                  onTextBoxChange={(textBoxId, changes, recordHistory) => {
                    dispatch({
                      type: "UPDATE_TEXT_BOX",
                      textBoxId,
                      changes,
                      recordHistory: false,
                    });

                    setSelectedTextBoxId(textBoxId);
                    setSelectedStickerId(null);
                    setSelectedLayer("text");
                    setHasUnsavedChanges(true);

                    if (recordHistory) {
                      dispatch({
                        type: "COMMIT_DRAFT",
                      });
                    }
                  }}
                  onTextBoxRemove={(textBoxId) => {
                    commitAction({
                      type: "REMOVE_TEXT_BOX",
                      textBoxId,
                    });

                    setSelectedTextBoxId(null);
                    setActiveTool(null);
                  }}
                  onRequestLayoutText={handleAddLayoutText}
                  onRequestPhoto={() => {
                    setActiveTool("photo");
                    setSelectedLayer("photo");
                    setSelectedStickerId(null);

                    window.requestAnimationFrame(() => {
                      window.requestAnimationFrame(() => {
                        photoInputRef.current?.click();
                      });
                    });
                  }}
                  onRequestSticker={(position) => {
                    pendingStickerPositionRef.current = position;

                    pendingStickerSlotRef.current =
                      position.y < 50 ? "top" : "bottom";

                    setActiveTool("stickers");
                    setSelectedLayer("sticker");
                    setSelectedStickerId(null);
                  }}
                  onRemoveStickerSlot={(slot) => {
                    commitAction({
                      type: "HIDE_STICKER_SLOT",
                      slot,
                    });
                  }}
                  onTextSelect={(layer) => {
                    setActiveTextLayer(layer);
                    setSelectedLayer("text");
                    setSelectedStickerId(null);
                  }}
                  onTextPositionChange={(layer, position, recordHistory) => {
                    dispatch({
                      type: "SET_TEXT_POSITION",
                      layer,
                      position,
                      recordHistory: false,
                    });

                    setHasUnsavedChanges(true);

                    if (recordHistory) {
                      dispatch({
                        type: "COMMIT_DRAFT",
                      });
                    }
                  }}
                  onPhotoSelect={() => {
                    setSelectedLayer("photo");
                    setSelectedStickerId(null);
                  }}
                  onPhotoPositionChange={(position, recordHistory) => {
                    dispatch({
                      type: "ADJUST_PHOTO",
                      changes: position,
                      recordHistory: false,
                    });

                    setHasUnsavedChanges(true);

                    if (recordHistory) {
                      dispatch({
                        type: "COMMIT_DRAFT",
                      });
                    }
                  }}
                  onPhotoRemove={() => {
                    commitAction({
                      type: "REMOVE_PHOTO",
                    });

                    setSelectedLayer("text");
                    setSelectedStickerId(null);
                  }}
                  onStickerSelect={handleSelectSticker}
                  onStickerChange={handleStickerChange}
                  onStickerRemove={handleRemoveSticker}
                />
              }
              insideRight={
                <EditorInsideRightPage
                  card={card}
                  language={currentLanguage}
                  inside={draft.inside}
                  interactive={
                    draft.previewMode === "edit" &&
                    activeStagePosition === "inside-right"
                  }
                  showEditGuides={
                    draft.previewMode === "edit" &&
                    activeStagePosition === "inside-right"
                  }
                  activeTextLayer={activeTextLayer}
                  selectedLayer={selectedLayer}
                  selectedStickerId={selectedStickerId}
                  selectedTextBoxId={selectedTextBoxId}
                  onTextBoxSelect={(textBoxId) => {
                    setSelectedTextBoxId(textBoxId);
                    setSelectedStickerId(null);
                    setSelectedLayer("text");
                    setActiveTool("text");
                  }}
                  onTextBoxChange={(textBoxId, changes, recordHistory) => {
                    dispatch({
                      type: "UPDATE_TEXT_BOX",
                      textBoxId,
                      changes,
                      recordHistory: false,
                    });

                    setSelectedTextBoxId(textBoxId);
                    setSelectedStickerId(null);
                    setSelectedLayer("text");
                    setHasUnsavedChanges(true);

                    if (recordHistory) {
                      dispatch({
                        type: "COMMIT_DRAFT",
                      });
                    }
                  }}
                  onTextBoxRemove={(textBoxId) => {
                    commitAction({
                      type: "REMOVE_TEXT_BOX",
                      textBoxId,
                    });

                    setSelectedTextBoxId(null);
                    setActiveTool(null);
                  }}
                  onRequestLayoutText={handleAddLayoutText}
                  onRequestPhoto={() => {
                    setActiveTool("photo");
                    setSelectedLayer("photo");
                    setSelectedStickerId(null);

                    window.requestAnimationFrame(() => {
                      window.requestAnimationFrame(() => {
                        photoInputRef.current?.click();
                      });
                    });
                  }}
                  onRequestSticker={(position) => {
                    pendingStickerPositionRef.current = position;

                    pendingStickerSlotRef.current =
                      position.y < 50 ? "top" : "bottom";

                    setActiveTool("stickers");
                    setSelectedLayer("sticker");
                    setSelectedStickerId(null);
                  }}
                  onTextSelect={(layer) => {
                    setActiveTextLayer(layer);
                    setSelectedLayer("text");
                    setSelectedStickerId(null);
                  }}
                  onTextPositionChange={(layer, position, recordHistory) => {
                    dispatch({
                      type: "SET_TEXT_POSITION",
                      layer,
                      position,
                      recordHistory: false,
                    });

                    setHasUnsavedChanges(true);

                    if (recordHistory) {
                      dispatch({
                        type: "COMMIT_DRAFT",
                      });
                    }
                  }}
                  onPhotoSelect={() => {
                    setSelectedLayer("photo");
                    setSelectedStickerId(null);
                  }}
                  onPhotoPositionChange={(position, recordHistory) => {
                    dispatch({
                      type: "ADJUST_PHOTO",
                      changes: position,
                      recordHistory: false,
                    });

                    setHasUnsavedChanges(true);

                    if (recordHistory) {
                      dispatch({
                        type: "COMMIT_DRAFT",
                      });
                    }
                  }}
                  onPhotoRemove={() => {
                    commitAction({
                      type: "REMOVE_PHOTO",
                    });

                    setSelectedLayer("text");
                    setSelectedStickerId(null);
                  }}
                  onStickerSelect={handleSelectSticker}
                  onStickerChange={handleStickerChange}
                  onStickerRemove={handleRemoveSticker}
                />
              }
              back={
                <div className="flex h-full w-full items-center justify-center overflow-hidden border border-[#ded5c8] bg-white shadow-xl">
                  <div className="px-8 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#d8bd8d] bg-[#faf5eb] font-serif text-base font-bold text-[#9a7441]">
                      MH
                    </div>
                  </div>
                </div>
              }
              toolRail={
                activeStagePosition === "back" ? null : (
                  <EditorToolRail
                    language={currentLanguage}
                    surface={
                      activeStagePosition === "front" ? "front" : "inside"
                    }
                    activeTool={activeTool}
                    hasPhoto={Boolean(
                      activeSideData.photo &&
                      !activeSideData.photo.requiresReselection,
                    )}
                    stickerCount={activeSideData.stickers.length}
                    onToolSelect={handleToolSelect}
                  />
                )
              }
              toolPanel={
                activeTool === "stickers" || activeTool === "layout" ? (
                  <div className="h-full min-h-0 overflow-y-auto px-4 pb-5 pt-4">
                    {renderActiveToolPanel()}
                  </div>
                ) : (
                  <div className="space-y-4 p-3.5 sm:p-4">
                    <PreviewControls
                      activeMode={draft.previewMode}
                      onSelect={(mode: EditorPreviewMode) =>
                        commitAction({
                          type: "SET_PREVIEW_MODE",
                          mode,
                        })
                      }
                      labels={{
                        edit: text.editing,
                        clean: text.preview,
                        full: text.full,
                      }}
                    />

                    {renderActiveToolPanel()}

                    <details className="rounded-2xl border border-stone-200 bg-white">
                      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-xs font-semibold text-stone-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#285347]">
                        <span>{text.moreOptions}</span>
                        <span aria-hidden="true" className="text-stone-400">
                          ↓
                        </span>
                      </summary>

                      <div className="border-t border-stone-100 p-3">
                        <ResetControls
                          onResetActiveSide={() => {
                            commitAction({
                              type: "RESET_ACTIVE_SIDE",
                              card,
                              currentLanguage,
                            });

                            setActiveTool(null);
                            setSelectedLayer("text");
                            setSelectedStickerId(null);
                          }}
                          onResetCard={handleResetCard}
                          labels={{
                            activeSide: text.resetSide,
                            card: text.resetCard,
                          }}
                        />
                      </div>
                    </details>

                    <EditorStatus
                      currentLanguage={currentLanguage}
                      shareNotice={null}
                      photoRequiresReselection={Boolean(
                        activeSideData.photo?.requiresReselection,
                      )}
                    />
                  </div>
                )
              }
              isToolPanelOpen={Boolean(activeTool && activeTool !== "text")}
              closePanelLabel={text.closePanel}
              onCloseToolPanel={() => setActiveTool(null)}
            />
          </div>
        </main>

        <EditorPageNavigation
          card={card}
          language={currentLanguage}
          inside={draft.inside}
          activePosition={activeStagePosition}
          onPositionChange={handleStagePositionChange}
        />
      </div>

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onEdit={() => setIsCheckoutOpen(false)}
        selectedOccasion={card}
        draft={{
          ...draft,

          side: "inside",

          previewMode:
            draft.previewMode === "full" ? "clean" : draft.previewMode,
        }}
        cardPrice={2}
        initialLanguage={currentLanguage}
        isSubmitting={isCheckoutSubmitting}
        error={checkoutError}
        onPay={handleCheckout}
      />
    </>
  );
}
