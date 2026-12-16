"use client";

import { useRef } from "react";
import { usePdp } from "@/components/pdp/pdp-provider";
import { chromeRules, gestureReference, handoffNotes, previewBandDescriptions, reasonDescriptions, scrollNumbers } from "@/lib/pdp/chrome-descriptions";

const SETTLE_DELAY = 520;
const wait = (milliseconds: number) => new Promise((resolve) => setTimeout(resolve, milliseconds));

export function usePrototypeMoments() {
  const pdp = usePdp();
  const latestPdp = useRef(pdp);
  latestPdp.current = pdp;
  const runNumber = useRef(0);

  const startMoment = (play: (isCurrent: () => boolean) => Promise<void>) => async () => {
    const currentRun = ++runNumber.current;
    latestPdp.current.resetPrototype();
    latestPdp.current.enterFromListing();
    await wait(60);
    await play(() => currentRun === runNumber.current);
  };

  return [
    { label: "Arrive from the listing", play: async () => { runNumber.current++; latestPdp.current.resetPrototype(); latestPdp.current.leaveToListing(); await wait(1100); latestPdp.current.enterFromListing(); } },
    { label: "Scroll into the steps", play: startMoment(async () => latestPdp.current.openStep(1)) },
    { label: "Upload a logo and edit it", play: startMoment(async (isCurrent) => { latestPdp.current.openStep(2); await wait(SETTLE_DELAY); if (isCurrent()) latestPdp.current.startUpload(); }) },
    {
      label: "Type text with the keyboard open",
      play: startMoment(async (isCurrent) => {
        latestPdp.current.openStep(2);
        await wait(SETTLE_DELAY);
        if (!isCurrent()) return;
        latestPdp.current.startTyping();
        await wait(SETTLE_DELAY);
        for (let length = 1; length <= "TEAM OFFSITE 2026".length && isCurrent(); length++) {
          latestPdp.current.updateSelectedElement({ label: "TEAM OFFSITE 2026".slice(0, length) }, { isLiveGesture: true });
          await wait(55);
        }
      }),
    },
    {
      label: "Customize, then settle the print method",
      play: startMoment(async (isCurrent) => {
        latestPdp.current.openStep(2);
        await wait(SETTLE_DELAY);
        if (!isCurrent()) return;
        latestPdp.current.openStep(3);
        await wait(SETTLE_DELAY * 2);
        if (isCurrent()) latestPdp.current.updateSelection({ printMethodId: "one-color" });
      }),
    },
    { label: "Reach Add to cart in step 5", play: startMoment(async (isCurrent) => { latestPdp.current.openStep(5); await wait(SETTLE_DELAY); if (isCurrent()) latestPdp.current.scrollToMarker("inline-add-to-cart", 420, "steps"); }) },
    { label: "Read below the steps", play: startMoment(async () => latestPdp.current.scrollToMarker("overview", 60, "content")) },
    {
      label: "Scroll back up",
      play: startMoment(async (isCurrent) => {
        latestPdp.current.scrollToMarker("reviews", 60, "content");
        await wait(900);
        const container = latestPdp.current.scrollContainerRef.current;
        if (isCurrent() && container) { const target = container.scrollTop - 180; latestPdp.current.scrollToPosition(() => target, "content"); }
      }),
    },
  ];
}

export function MomentList({ onPlay }: { onPlay?: () => void }) {
  const moments = usePrototypeMoments();
  return <div className="prototype-moments">{moments.map((moment) => <button key={moment.label} type="button" onClick={() => { onPlay?.(); void moment.play(); }}>{moment.label}</button>)}</div>;
}

export function LiveStatus() {
  const { chrome } = usePdp();
  const rows = [
    { name: "Header", state: chrome.header.isVisible ? "Showing" : "Hidden", description: reasonDescriptions[chrome.header.reason] },
    { name: "Preview band", state: { hidden: "Hidden", compact: "Small", enlarged: "Big" }[chrome.previewBand.mode], description: previewBandDescriptions[chrome.previewBand.mode] },
    { name: "Add to cart bar", state: chrome.commerceBar.isVisible ? "Showing" : "Hidden", description: reasonDescriptions[chrome.commerceBar.reason] },
    { name: "Bottom nav", state: chrome.bottomNavigation.isVisible ? "Showing" : "Hidden", description: reasonDescriptions[chrome.bottomNavigation.reason] },
    { name: "Section tabs", state: chrome.sectionTabs.isVisible ? "Showing" : "Hidden", description: reasonDescriptions[chrome.sectionTabs.reason] },
  ];
  return <dl className="prototype-status">{rows.map((row) => <div key={row.name} data-on={row.state !== "Hidden"}><dt>{row.name}<b>{row.state}</b></dt><dd>{row.description}</dd></div>)}</dl>;
}

export function RuleTables() {
  return (
    <>
      <h2>Rules</h2>
      <div className="prototype-rules">
        {chromeRules.map((rule) => (
          <section key={rule.moment}><h3>{rule.moment}</h3>
            <p><span>Header</span>{rule.header}</p><p><span>Preview band</span>{rule.previewBand}</p><p><span>Add to cart bar</span>{rule.addToCartBar}</p><p><span>Bottom nav</span>{rule.bottomNav}</p>
          </section>
        ))}
      </div>
      <h2>Scroll and timing</h2>
      <dl className="prototype-numbers">{scrollNumbers.map(({ label, amount }) => <div key={label}><dt>{label}</dt><dd>{amount}</dd></div>)}</dl>
      <h2>Touch</h2>
      <div className="prototype-gestures">
        {gestureReference.map((entry) => (
          <section key={entry.gesture + entry.where}>
            <h3>{entry.gesture}</h3>
            <p><span>Where</span>{entry.where}</p>
            <p><span>Does</span>{entry.does}</p>
            <p><span>Number</span>{entry.number}</p>
          </section>
        ))}
      </div>
      <h2>For the developers</h2>
      <dl className="prototype-numbers">{handoffNotes.map(({ area, note }) => <div key={area}><dt>{area}</dt><dd>{note}</dd></div>)}</dl>
      <h2>How editing starts and ends</h2>
      <p>It starts when an upload finishes, when they add text, or when they tap artwork they already placed. The header and the Add to cart bar go away together.</p>
      <p>It ends when they tap Minimise, delete the last artwork, open another step, or scroll away from step 2 in either direction. Add to cart comes back once a print method is settled.</p>
      <p>Prices, names and dates are sample data.</p>
    </>
  );
}
