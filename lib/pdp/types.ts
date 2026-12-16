export type PrintSide = "front" | "back" | "left" | "right";
export type StepNumber = 1 | 2 | 3 | 4 | 5;
export type PrintMethodId = "full-color" | "one-color" | "laser" | "deboss";
export type ShippingSpeed = "standard" | "priority";
export type WrapMode = "none" | "single" | "pattern";
export type TextAlignment = "left" | "center" | "right";

export interface ArtworkElement {
  id: string;
  kind: "logo" | "text";
  side: PrintSide;
  label: string;
  textColor: string;
  fontSize: number;
  letterSpacing: number;
  isBold: boolean;
  isItalic: boolean;
  isUnderlined: boolean;
  textAlignment: TextAlignment;
  horizontalPosition: number;
  verticalPosition: number;
  scale: number;
  rotation: number;
  wrapMode: WrapMode;
  patternCount: number;
}

export interface ProductSelection {
  colorId: string;
  size: string;
  printMethodId: PrintMethodId;
  shippingSpeed: ShippingSpeed;
  quantity: number;
  artworkElements: ArtworkElement[];
}

export interface PriceBreakdown {
  basePrice: number;
  printedSides: number;
  printPricePerPiece: number;
  unitPrice: number;
  productTotal: number;
  printTotal: number;
  shippingTotal: number;
  orderTotal: number;
  piecesBelowMinimum: number;
}

export type ActiveSheet =
  | "quantity"
  | "upload"
  | "add-text"
  | "print-help"
  | "price-breakdown"
  | "added-to-cart"
  | "printed-sample"
  | "leave-page"
  | "element-menu";

export type EditorTray = "font" | "color" | "position" | "wrap";
