"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { useArtworkHistory } from "@/hooks/use-artwork-history";
import { useKeyboardInset } from "@/hooks/use-keyboard-inset";
import { COMPACT_BAND_HEIGHT, usePdpScroll } from "@/hooks/use-pdp-scroll";
import { addToCart } from "@/lib/api/storefront-service";
import { calculatePrice } from "@/lib/pdp/calculate-price";
import { product } from "@/lib/pdp/product-fixture";
import { resolvePdpChrome, type PdpChrome } from "@/lib/pdp/resolve-pdp-chrome";
import type {
  ActiveSheet, ArtworkElement, EditorTray, PriceBreakdown, PrintMethodId, PrintSide, ProductSelection, ShippingSpeed, StepNumber,
} from "@/lib/pdp/types";

const UPLOAD_DURATION = 1600;

interface PdpContextValue {
  scrollContainerRef: RefObject<HTMLDivElement | null>;
  chrome: PdpChrome;
  selection: ProductSelection;
  price: PriceBreakdown;
  activeStep: StepNumber;
  activeSide: PrintSide;
  activeSheet: ActiveSheet | null;
  activeTray: EditorTray | null;
  selectedElement: ArtworkElement | null;
  isOnListingPage: boolean;
  isEditing: boolean;
  isTypingText: boolean;
  isKeyboardOpen: boolean;
  keyboard: ReturnType<typeof useKeyboardInset>;
  enlargedStageHeight: number;
  uploadProgress: number | null;
  isAddingToCart: boolean;
  cartItemCount: number;
  toastMessage: string | null;
  canUndo: boolean;
  canRedo: boolean;
  updateSelection: (changes: Partial<Omit<ProductSelection, "artworkElements">>) => void;
  openStep: (step: StepNumber) => void;
  setActiveSide: (side: PrintSide) => void;
  openSheet: (sheet: ActiveSheet) => void;
  closeSheet: () => void;
  openTray: (tray: EditorTray | null) => void;
  startUpload: () => void;
  cancelUpload: () => void;
  startTyping: () => void;
  finishTyping: () => void;
  selectElement: (elementId: string) => void;
  updateSelectedElement: (changes: Partial<ArtworkElement>, options?: { isLiveGesture?: boolean }) => void;
  duplicateSelectedElement: () => void;
  moveSelectedElement: (placement: "front" | "back") => void;
  deleteElement: (elementId: string) => void;
  recordCheckpoint: () => void;
  undo: () => void;
  redo: () => void;
  togglePreviewSize: () => void;
  deselectElement: () => void;
  endEditing: () => void;
  setIsFieldFocused: (isFocused: boolean) => void;
  submitAddToCart: () => void;
  leaveToListing: () => void;
  enterFromListing: () => void;
  scrollToMarker: ReturnType<typeof usePdpScroll>["scrollToMarker"];
  scrollToPosition: ReturnType<typeof usePdpScroll>["scrollToPosition"];
  showToast: (message: string) => void;
  resetPrototype: () => void;
}

const PdpContext = createContext<PdpContextValue | null>(null);

export function usePdp() {
  const context = useContext(PdpContext);
  if (!context) throw new Error("usePdp must be used inside PdpProvider");
  return context;
}

const initialOptions: Omit<ProductSelection, "artworkElements"> = {
  colorId: "sunset-orange",
  size: "20 oz",
  printMethodId: "full-color" as PrintMethodId,
  shippingSpeed: "standard" as ShippingSpeed,
  quantity: 1,
};

const createArtworkElement = (changes: Partial<ArtworkElement> & Pick<ArtworkElement, "kind" | "side" | "label">): ArtworkElement => ({
  id: crypto.randomUUID(), textColor: "#ffffff", fontSize: 24, letterSpacing: 0, isBold: true, isItalic: false, isUnderlined: false,
  textAlignment: "center", horizontalPosition: 0, verticalPosition: 0, scale: 1, rotation: 0, wrapMode: "none", patternCount: 3, ...changes,
});

export function PdpProvider({ children, startsOnListingPage = false }: { children: ReactNode; startsOnListingPage?: boolean }) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [options, setOptions] = useState(initialOptions);
  const history = useArtworkHistory();
  const [activeStep, setActiveStep] = useState<StepNumber>(1);
  const [activeSide, setActiveSide] = useState<PrintSide>("front");
  const [activeSheet, setActiveSheet] = useState<ActiveSheet | null>(null);
  const [activeTray, setActiveTray] = useState<EditorTray | null>(null);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [isPreviewEnlarged, setIsPreviewEnlarged] = useState(false);
  const [isTypingText, setIsTypingText] = useState(false);
  const [isFieldFocused, setIsFieldFocused] = useState(false);
  const [isOnListingPage, setIsOnListingPage] = useState(startsOnListingPage);
  // The print method has a sensible default, so track the moment they actually settle on one:
  // the Add to cart bar stays out of the way until then.
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [cartItemCount, setCartItemCount] = useState(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [enlargedStageHeight, setEnlargedStageHeight] = useState(358);
  const uploadTimer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const selection = useMemo<ProductSelection>(() => ({ ...options, artworkElements: history.artworkElements }), [options, history.artworkElements]);
  const price = useMemo(() => calculatePrice(selection), [selection]);
  const selectedElement = history.artworkElements.find((element) => element.id === selectedElementId) ?? null;
  const isEditing = selectedElement !== null;
  const isKeyboardOpen = isTypingText || isFieldFocused;
  const keyboard = useKeyboardInset(isKeyboardOpen);
  const enlargedBandHeight = enlargedStageHeight + 68;

  const clearEditingState = useCallback(() => {
    setSelectedElementId(null);
    setActiveTray(null);
    setIsTypingText(false);
    setIsPreviewEnlarged(false);
  }, []);

  const scroll = usePdpScroll({
    containerRef: scrollContainerRef,
    bandHeight: isEditing || isPreviewEnlarged ? enlargedBandHeight : COMPACT_BAND_HEIGHT,
    isEditing,
    onLeaveEditingArea: clearEditingState,
  });
  const { scrollToMarker, scrollToPosition } = scroll;

  const chrome = resolvePdpChrome({
    isOnListingPage,
    scrollZone: scroll.scrollZone,
    scrollDirection: scroll.scrollDirection,
    isEditing,
    isPreviewEnlarged,
    isKeyboardOpen,
    isInlineAddToCartVisible: scroll.isInlineAddToCartVisible,
    isAtTop: scroll.isAtTop,
    activeSheet,
  });

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const updateStageHeight = () => setEnlargedStageHeight(Math.round(Math.min(358, container.clientHeight * 0.46)));
    const resizeObserver = new ResizeObserver(updateStageHeight);
    resizeObserver.observe(container);
    return () => resizeObserver.disconnect();
  }, []);

  useEffect(() => () => {
    clearInterval(uploadTimer.current);
    clearTimeout(toastTimer.current);
  }, []);

  const showToast = useCallback((message: string) => {
    clearTimeout(toastTimer.current);
    setToastMessage(message);
    toastTimer.current = setTimeout(() => setToastMessage(null), 2600);
  }, []);

  const scrollToEditingPosition = useCallback(
    // Step 2 itself, so the artwork they are working on is the first thing below the preview.
    () => scrollToMarker("step-2", enlargedBandHeight + 6, "steps"),
    [enlargedBandHeight, scrollToMarker],
  );

  const startEditing = useCallback((elementId: string) => {
    setActiveStep(2);
    setActiveSheet(null);
    setSelectedElementId(elementId);
    scrollToEditingPosition();
  }, [scrollToEditingPosition]);

  const openStep = useCallback((step: StepNumber) => {
    clearEditingState();
    // Reaching shipping or quantity means the print method behind them is settled.
    setActiveStep(step);
    scrollToMarker(`step-${step}`, COMPACT_BAND_HEIGHT + 7, "steps");
  }, [clearEditingState, scrollToMarker]);

  const endEditing = useCallback(() => {
    clearEditingState();
    scrollToMarker(`step-${activeStep}`, COMPACT_BAND_HEIGHT + 7, "steps");
  }, [activeStep, clearEditingState, scrollToMarker]);

  const cancelUpload = useCallback(() => {
    clearInterval(uploadTimer.current);
    setUploadProgress(null);
  }, []);

  const startUpload = useCallback(() => {
    clearInterval(uploadTimer.current);
    setActiveSheet(null);
    setActiveStep(2);
    setUploadProgress(0);
    const startTime = Date.now();
    uploadTimer.current = setInterval(() => {
      const progress = Math.min(100, Math.round(((Date.now() - startTime) / UPLOAD_DURATION) * 100));
      setUploadProgress(progress);
      if (progress < 100) return;
      clearInterval(uploadTimer.current);
      setUploadProgress(null);
      const logo = createArtworkElement({ kind: "logo", side: activeSide, label: "promodash-logo.svg" });
      history.commit((elements) => [...elements, logo]);
      startEditing(logo.id);
    }, 60);
  }, [activeSide, history, startEditing]);

  const startTyping = useCallback(() => {
    if (selectedElement?.kind === "text") {
      setActiveTray(null);
      setIsTypingText(true);
      return;
    }
    const text = createArtworkElement({ kind: "text", side: activeSide, label: "" });
    history.commit((elements) => [...elements, text]);
    startEditing(text.id);
    setIsTypingText(true);
  }, [activeSide, history, selectedElement, startEditing]);

  const deleteElement = useCallback((elementId: string) => {
    history.commit((elements) => elements.filter((element) => element.id !== elementId));
    setActiveSheet(null);
    if (elementId === selectedElementId) endEditing();
  }, [endEditing, history, selectedElementId]);

  /**
   * Clear the selection but keep the product big: they tapped the frame to see the whole
   * preview, not to leave it. clearEditingState would collapse the band back down.
   */
  const deselectElement = useCallback(() => {
    // Tapping away from a text box they never filled in abandons it, the same as finishing
    // typing does. deleteElement tidies up the rest, so there is nothing left to clear here.
    if (selectedElement?.kind === "text" && !selectedElement.label.trim()) {
      deleteElement(selectedElement.id);
      return;
    }
    setSelectedElementId(null);
    setActiveTray(null);
    setIsTypingText(false);
    setIsPreviewEnlarged(true);
  }, [deleteElement, selectedElement]);

  const finishTyping = useCallback(() => {
    setIsTypingText(false);
    if (selectedElement && !selectedElement.label.trim()) deleteElement(selectedElement.id);
  }, [deleteElement, selectedElement]);

  const updateSelectedElement = useCallback((changes: Partial<ArtworkElement>, { isLiveGesture = false } = {}) => {
    const applyChanges = (elements: ArtworkElement[]) =>
      elements.map((element) => (element.id === selectedElementId ? { ...element, ...changes } : element));
    if (isLiveGesture) history.replacePresent(applyChanges);
    else history.commit(applyChanges);
  }, [history, selectedElementId]);

  const duplicateSelectedElement = useCallback(() => {
    if (!selectedElement) return;
    const copy = { ...selectedElement, id: crypto.randomUUID(), verticalPosition: Math.min(selectedElement.verticalPosition + 0.22, 0.4) };
    history.commit((elements) => [...elements, copy]);
    startEditing(copy.id);
  }, [history, selectedElement, startEditing]);

  const moveSelectedElement = useCallback((placement: "front" | "back") => {
    if (!selectedElement) return;
    history.commit((elements) => {
      const otherElements = elements.filter((element) => element.id !== selectedElement.id);
      return placement === "front" ? [...otherElements, selectedElement] : [selectedElement, ...otherElements];
    });
    setActiveSheet(null);
  }, [history, selectedElement]);

  const togglePreviewSize = useCallback(() => {
    if (isEditing || isPreviewEnlarged) {
      endEditing();
      return;
    }
    const elementOnSide = history.artworkElements.findLast((element) => element.side === activeSide);
    if (activeStep === 2 && elementOnSide) {
      startEditing(elementOnSide.id);
      return;
    }
    setIsPreviewEnlarged(true);
    scrollToMarker(`step-${activeStep}`, enlargedBandHeight + 6, "steps");
  }, [activeSide, activeStep, endEditing, enlargedBandHeight, history.artworkElements, isEditing, isPreviewEnlarged, scrollToMarker, startEditing]);

  const submitAddToCart = useCallback(async () => {
    if (isAddingToCart) return;
    if (price.piecesBelowMinimum > 0) {
      openStep(5);
      return;
    }
    setIsAddingToCart(true);
    try {
      const response = await addToCart(product.sku, selection);
      setCartItemCount((count) => count + response.cartItemCount);
      setActiveSheet("added-to-cart");
    } catch {
      showToast("That didn't go through. Try again.");
    } finally {
      setIsAddingToCart(false);
    }
  }, [isAddingToCart, openStep, price.piecesBelowMinimum, selection, showToast]);

  const resetPrototype = useCallback(() => {
    cancelUpload();
    clearEditingState();
    setActiveSheet(null);
    setOptions(initialOptions);
    setActiveStep(1);
    setActiveSide("front");
    setCartItemCount(0);
    setIsFieldFocused(false);
    history.reset();
  }, [cancelUpload, clearEditingState, history]);

  const leaveToListing = useCallback(() => {
    clearEditingState();
    setActiveSheet(null);
    setIsOnListingPage(true);
  }, [clearEditingState]);

  const enterFromListing = useCallback(() => {
    setIsOnListingPage(false);
    if (scrollContainerRef.current) scrollContainerRef.current.scrollTop = 0;
  }, []);

  const contextValue: PdpContextValue = {
    scrollContainerRef, chrome, selection, price, activeStep, activeSide, activeSheet, activeTray, selectedElement, isOnListingPage, isEditing,
    isTypingText, isKeyboardOpen, keyboard, enlargedStageHeight, uploadProgress, isAddingToCart, cartItemCount, toastMessage,
    canUndo: history.canUndo, canRedo: history.canRedo,
    updateSelection: (changes) => {
      setOptions((current) => ({ ...current, ...changes }));
    },
    openStep, setActiveSide, openSheet: setActiveSheet, closeSheet: () => setActiveSheet(null), openTray: setActiveTray,
    startUpload, cancelUpload, startTyping, finishTyping, selectElement: startEditing, updateSelectedElement, duplicateSelectedElement,
    moveSelectedElement, deleteElement, recordCheckpoint: history.recordCheckpoint, undo: history.undo, redo: history.redo, togglePreviewSize,
    deselectElement, endEditing, setIsFieldFocused, submitAddToCart, leaveToListing, enterFromListing, scrollToMarker, scrollToPosition, showToast, resetPrototype,
  };

  return <PdpContext.Provider value={contextValue}>{children}</PdpContext.Provider>;
}
