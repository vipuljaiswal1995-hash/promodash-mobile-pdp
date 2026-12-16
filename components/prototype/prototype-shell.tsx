"use client";

import { Info, X } from "lucide-react";
import { useEffect, useState } from "react";
import { PdpProvider, usePdp } from "@/components/pdp/pdp-provider";
import { PdpScreen } from "@/components/pdp/pdp-screen";
import { LiveStatus, MomentList, RuleTables } from "@/components/prototype/prototype-notes";

const LISTING_PAUSE = 1000;

function PrototypeLayout() {
  const { enterFromListing } = usePdp();
  const [areNotesOpen, setAreNotesOpen] = useState(false);

  useEffect(() => {
    const arrivalTimer = setTimeout(enterFromListing, LISTING_PAUSE);
    return () => clearTimeout(arrivalTimer);
  }, [enterFromListing]);

  return (
    <div className="prototype-shell" data-notes-open={areNotesOpen}>
      <aside className="prototype-left">
        <h1>PromoDash mobile PDP</h1>
        <p>Use the phone like a real page, or pick a moment and it plays from the start.</p>
        <MomentList onPlay={() => setAreNotesOpen(false)} />
        <h2>On screen now</h2>
        <LiveStatus />
      </aside>
      <div className="prototype-phone" inert={areNotesOpen}><PdpScreen /></div>
      <aside className="prototype-right"><RuleTables /></aside>
      <button type="button" className="prototype-notes-toggle" aria-label={areNotesOpen ? "Close notes" : "Open notes"} onClick={() => setAreNotesOpen(!areNotesOpen)}>{areNotesOpen ? <X size={20} /> : <Info size={18} />}</button>
    </div>
  );
}

export function PrototypeShell() {
  return <PdpProvider startsOnListingPage><PrototypeLayout /></PdpProvider>;
}
