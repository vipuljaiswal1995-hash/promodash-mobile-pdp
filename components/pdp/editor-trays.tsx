"use client";

import { AlignCenter, AlignLeft, AlignRight, ArrowRight, Ban, Minus, Plus, RectangleEllipsis, Repeat } from "lucide-react";
import type { ReactNode } from "react";
import { usePdp } from "@/components/pdp/pdp-provider";
import { Sheet } from "@/components/ui/sheet";
import { printSafeColors } from "@/lib/pdp/product-fixture";
import type { TextAlignment, WrapMode } from "@/lib/pdp/types";

function NumberControl({ label, text, onLess, onMore }: { label: string; text: string; onLess: () => void; onMore: () => void }) {
  return (
    <div className="pd-tray-row"><span>{label}</span>
      <div className="pd-number-control">
        <button type="button" aria-label={`${label}, less`} onClick={onLess}><Minus size={16} /></button><b>{text}</b>
        <button type="button" aria-label={`${label}, more`} onClick={onMore}><Plus size={16} /></button>
      </div>
    </div>
  );
}

const textAlignments: { alignment: TextAlignment; icon: ReactNode }[] = [
  { alignment: "left", icon: <AlignLeft size={20} /> }, { alignment: "center", icon: <AlignCenter size={20} /> }, { alignment: "right", icon: <AlignRight size={20} /> },
];
const horizontalPositions = [["Left", -0.1], ["Center", 0], ["Right", 0.1]] as const;
const verticalPositions = [["Top", -0.34], ["Middle", 0], ["Bottom", 0.34]] as const;
const wrapModes: { mode: WrapMode; label: string; icon: ReactNode; note: string }[] = [
  { mode: "none", label: "None", icon: <Ban size={18} />, note: "Prints once, where you placed it on the front." },
  { mode: "single", label: "Single Wrap", icon: <RectangleEllipsis size={18} />, note: "Stretches once all the way round." },
  { mode: "pattern", label: "Pattern Wrap", icon: <Repeat size={18} />, note: "Repeats all the way round." },
];

export function EditorTrays() {
  const { activeTray, openTray, selectedElement, updateSelectedElement, enlargedStageHeight, showToast } = usePdp();
  if (!activeTray || !selectedElement) return null;
  const closeTray = () => openTray(null);
  const trayProps = { onClose: closeTray, scrimTop: enlargedStageHeight + 68 };

  if (activeTray === "font") return (
    <Sheet title="Font" {...trayProps}>
      <div className="pd-tray">
        <button type="button" className="pd-font-row" onClick={() => showToast("Font list: see Figma MD05")}><b>Aa</b><strong>Bricolage Grotesque</strong><span>48 fonts</span><ArrowRight size={18} /></button>
        <NumberControl label="Size" text={`${selectedElement.fontSize} pt`} onLess={() => updateSelectedElement({ fontSize: Math.max(10, selectedElement.fontSize - 2) })} onMore={() => updateSelectedElement({ fontSize: Math.min(40, selectedElement.fontSize + 2) })} />
        <div className="pd-tray-row"><span>Style</span><div className="pd-toggle-group">
          <button type="button" aria-label="Bold" aria-pressed={selectedElement.isBold} onClick={() => updateSelectedElement({ isBold: !selectedElement.isBold })}><b>B</b></button>
          <button type="button" aria-label="Italic" aria-pressed={selectedElement.isItalic} onClick={() => updateSelectedElement({ isItalic: !selectedElement.isItalic })}><i>I</i></button>
          <button type="button" aria-label="Underline" aria-pressed={selectedElement.isUnderlined} onClick={() => updateSelectedElement({ isUnderlined: !selectedElement.isUnderlined })}><u>U</u></button>
        </div></div>
        <div className="pd-tray-row"><span>Align text</span><div className="pd-toggle-group">
          {textAlignments.map(({ alignment, icon }) => <button key={alignment} type="button" aria-label={`Align ${alignment}`} aria-pressed={selectedElement.textAlignment === alignment} onClick={() => updateSelectedElement({ textAlignment: alignment })}>{icon}</button>)}
        </div></div>
        <NumberControl label="Letter spacing" text={`${selectedElement.letterSpacing}`} onLess={() => updateSelectedElement({ letterSpacing: Math.max(0, selectedElement.letterSpacing - 1) })} onMore={() => updateSelectedElement({ letterSpacing: Math.min(8, selectedElement.letterSpacing + 1) })} />
      </div>
    </Sheet>
  );

  if (activeTray === "color") return (
    <Sheet title="Color" {...trayProps}>
      <div className="pd-tray">
        <div className="pd-swatches pd-swatches-tray">
          {printSafeColors.map((hex) => <button key={hex} type="button" className="pd-swatch" aria-label={`Color ${hex}`} aria-pressed={selectedElement.textColor === hex} onClick={() => updateSelectedElement({ textColor: hex })}><span style={{ background: hex }} /></button>)}
        </div>
        <p className="pd-note">Print-safe colors. Need an exact brand color? We match it on your free proof.</p>
      </div>
    </Sheet>
  );

  if (activeTray === "position") return (
    <Sheet title="Position" {...trayProps}>
      <div className="pd-tray">
        <p className="pd-muted">Where the element sits inside the print area</p>
        <div className="pd-position-group"><span>Horizontal</span><div>{horizontalPositions.map(([label, horizontalPosition]) => <button key={label} type="button" aria-pressed={selectedElement.horizontalPosition === horizontalPosition} onClick={() => updateSelectedElement({ horizontalPosition })}>{label}</button>)}</div></div>
        <div className="pd-position-group"><span>Vertical</span><div>{verticalPositions.map(([label, verticalPosition]) => <button key={label} type="button" aria-pressed={selectedElement.verticalPosition === verticalPosition} onClick={() => updateSelectedElement({ verticalPosition })}>{label}</button>)}</div></div>
      </div>
    </Sheet>
  );

  return (
    <Sheet title="Wrap" {...trayProps}>
      <div className="pd-tray">
        {wrapModes.map(({ mode, label, icon }) => (
          <div key={mode} className="pd-wrap-row" data-selected={selectedElement.wrapMode === mode}>
            <button type="button" aria-pressed={selectedElement.wrapMode === mode} onClick={() => updateSelectedElement({ wrapMode: mode })}><span>{icon}</span>{label}</button>
            {mode === "pattern" && <div className="pd-number-control">
              <button type="button" aria-label="Fewer repeats" onClick={() => updateSelectedElement({ wrapMode: "pattern", patternCount: Math.max(2, selectedElement.patternCount - 1) })}><Minus size={16} /></button><b>{selectedElement.patternCount}</b>
              <button type="button" aria-label="More repeats" onClick={() => updateSelectedElement({ wrapMode: "pattern", patternCount: Math.min(6, selectedElement.patternCount + 1) })}><Plus size={16} /></button>
            </div>}
          </div>
        ))}
        <p className="pd-note">{wrapModes.find(({ mode }) => mode === selectedElement.wrapMode)?.note}</p>
      </div>
    </Sheet>
  );
}

export function TextEntryBar() {
  const { isTypingText, selectedElement, updateSelectedElement, finishTyping, keyboard } = usePdp();
  if (!isTypingText || !selectedElement) return null;
  return (
    <form className="pd-text-entry-bar" style={{ bottom: keyboard.keyboardInset }} onSubmit={(event) => { event.preventDefault(); finishTyping(); }}>
      <input autoFocus aria-label="Your text" placeholder="Your text" maxLength={24} enterKeyHint="done" value={selectedElement.label} onChange={(event) => updateSelectedElement({ label: event.target.value }, { isLiveGesture: true })} />
      <button type="submit" className="pd-button pd-button-primary pd-button-sm">Done</button>
    </form>
  );
}

export function SimulatedKeyboard() {
  const { keyboard } = usePdp();
  return (
    <div className="pd-simulated-keyboard" data-visible={keyboard.isSimulated} aria-hidden="true">
      {[10, 9, 7].map((keyCount) => <div key={keyCount}>{Array.from({ length: keyCount }, (_, keyIndex) => <span key={keyIndex} />)}</div>)}
      <div><span className="pd-simulated-keyboard-space" /></div>
    </div>
  );
}
