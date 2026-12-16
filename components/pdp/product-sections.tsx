"use client";

import { ArrowRight, Brush, ChevronDown, Download, GlassWater, Heart, Layers, Lock, Ruler, Sparkles, Star, Truck } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { usePdp } from "@/components/pdp/pdp-provider";
import { PdImage } from "@/components/ui/pd-image";
import { crossSellProducts, frequentQuestions, ratingBreakdown, reviews, specifications } from "@/lib/pdp/product-fixture";

const sections = [
  { id: "overview", label: "Overview" }, { id: "specifications", label: "Specifications" }, { id: "reviews", label: "Reviews" }, { id: "other-products", label: "Other Products" }, { id: "faqs", label: "FAQs" },
];
const HEADER_HEIGHT = 56;
const TABS_HEIGHT = 44;
const specificationIcons = [Layers, GlassWater, Ruler, Lock, Sparkles, Brush];

function SectionTabs() {
  const { chrome, scrollContainerRef, scrollToMarker } = usePdp();
  const [activeSection, setActiveSection] = useState("overview");
  const tabListRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const findActiveSection = () => {
      const readingLine = container.getBoundingClientRect().top + HEADER_HEIGHT + TABS_HEIGHT + 24;
      const passedSections = sections.filter(({ id }) => (container.querySelector(`[data-pdp-marker="${id}"]`)?.getBoundingClientRect().top ?? Infinity) <= readingLine);
      setActiveSection(passedSections.at(-1)?.id ?? "overview");
    };
    container.addEventListener("scroll", findActiveSection, { passive: true });
    return () => container.removeEventListener("scroll", findActiveSection);
  }, [scrollContainerRef]);

  useEffect(() => {
    const activeTab = tabListRef.current?.querySelector<HTMLElement>('[aria-current="true"]');
    if (activeTab) tabListRef.current?.scrollTo({ left: activeTab.offsetLeft - 48, behavior: "smooth" });
  }, [activeSection]);

  return (
    <nav className="pd-section-tabs" aria-label="On this page" data-header-visible={chrome.header.isVisible}>
      <div ref={tabListRef}>{sections.map(({ id, label }) => <button key={id} type="button" aria-current={id === activeSection} onClick={() => scrollToMarker(id, HEADER_HEIGHT + TABS_HEIGHT + 16, "content")}>{label}</button>)}</div>
    </nav>
  );
}

function Stars() {
  return <span className="pd-stars" aria-hidden="true">{[1, 2, 3, 4, 5].map((starNumber) => <Star key={starNumber} size={15} fill="currentColor" strokeWidth={0} />)}</span>;
}

export function ProductSections() {
  const { showToast, openSheet } = usePdp();
  const [openQuestion, setOpenQuestion] = useState(0);
  return (
    <div className="pd-product-sections">
      <span data-pdp-marker="content-start" />
      <SectionTabs />
      <section data-pdp-marker="overview">
        <h2 className="pd-h3">Everything about the Ridgeline</h2>
        <figure><PdImage src="pdp/detail-lifestyle.webp" alt="Four tumblers with printed logos. Double-wall vacuum, 24 h cold, 12 h hot" /></figure>
        <div className="pd-specifications" data-pdp-marker="specifications">{specifications.map(({ label, text }, specificationIndex) => { const Icon = specificationIcons[specificationIndex]; return <div key={label}><Icon size={22} strokeWidth={1.25} /><span>{label}</span><strong>{text}</strong></div>; })}</div>
        <figure><PdImage src="pdp/detail-close-up.webp" alt="Full color print, close-up" /></figure>
        <div className="pd-template-card"><h3 className="pd-h5">Print template</h3><p>Set your artwork up at exact size — safe area and wrap seam marked.</p><button type="button" className="pd-button pd-button-secondary pd-button-sm" onClick={() => showToast("The template downloads from here")}><Download size={16} />Download PDF · 220 KB</button></div>
      </section>
      <section data-pdp-marker="reviews">
        <div className="pd-section-title"><h2 className="pd-h3">Ratings & reviews</h2><button type="button" className="pd-link" onClick={() => showToast("Write a review opens from here")}>Write a review</button></div>
        <div className="pd-rating-card">
          <p><b>4.8</b><Stars /></p><strong>2,431 ratings · 312 written reviews</strong><small>By verified customers · 96% would order again</small>
          {ratingBreakdown.map((percentage, rowIndex) => <div key={rowIndex}><span>{5 - rowIndex} ★</span><i><em style={{ width: `${percentage}%` }} /></i><small>{percentage}%</small></div>)}
          <button type="button" className="pd-button pd-button-secondary pd-button-sm" onClick={() => showToast("All reviews open from here")}>Read all 312 reviews</button>
        </div>
        <div className="pd-scroll-row">{reviews.map((review) => <article key={review.name} className="pd-review-card"><header><i>{review.name[0]}</i><p><strong>{review.name}</strong>{review.meta}</p><span className="pd-badge pd-badge-success">VERIFIED</span></header><Stars /><h3>{review.title}</h3><p>{review.body}</p><footer>{review.order}</footer></article>)}</div>
      </section>
      <section data-pdp-marker="other-products" className="pd-section-tinted">
        <div className="pd-section-title"><h2 className="pd-h3">Print the same logo on these</h2><PdImage src="pdp/mascot-sit.svg" className="pd-mascot" /></div>
        <p className="pd-muted">Your artwork carries over — same ink, same proof, one checkout.</p>
        <div className="pd-scroll-row">{crossSellProducts.map((crossSellProduct) => (
          <article key={crossSellProduct.name} className="pd-cross-sell-card">
            <div><PdImage src={crossSellProduct.imagePath} alt={crossSellProduct.name} /><span><Truck size={13} />Ships in 3–5 days</span><button type="button" aria-label={`Save ${crossSellProduct.name}`}><Heart size={18} strokeWidth={1.5} /></button></div>
            <small>{crossSellProduct.category}</small><h3>{crossSellProduct.name}</h3><p>{crossSellProduct.detail}</p>
            <p className="pd-cross-sell-price"><span>from <b>{crossSellProduct.price}</b><br />{crossSellProduct.bulkPrice}</span><span><Star size={13} fill="currentColor" strokeWidth={0} /> <b>{crossSellProduct.rating}</b> {crossSellProduct.ratingCount}</span></p>
            <button type="button" className="pd-button pd-button-secondary pd-button-sm" onClick={() => showToast(`${crossSellProduct.name} opens from here`)}>Add with my logo</button>
          </article>
        ))}</div>
      </section>
      <section data-pdp-marker="faqs">
        <div className="pd-section-title"><h2 className="pd-h3">Questions buyers actually ask</h2><PdImage src="pdp/mascot-sniff.svg" className="pd-mascot" /></div>
        <p className="pd-muted">Everything here comes from real pre-order conversations with our print team. Still unsure? A human replies within the hour.</p>
        <div className="pd-questions">{frequentQuestions.map(({ question, answer }, questionIndex) => (
          <div key={question} data-open={openQuestion === questionIndex}>
            <button type="button" aria-expanded={openQuestion === questionIndex} onClick={() => answer ? setOpenQuestion(openQuestion === questionIndex ? -1 : questionIndex) : showToast("This answer isn't written in Figma yet")}>{question}<ChevronDown size={18} strokeWidth={1.5} /></button>
            {answer && <div><p>{answer}</p></div>}
          </div>
        ))}</div>
      </section>
      <section className="pd-sample-banner">
        <div className="pd-section-title"><h2 className="pd-h3">Not sure yet?<br />Start with a sample</h2><PdImage src="pdp/mascot-beg.svg" className="pd-mascot" /></div>
        <p className="pd-muted">See exactly how your design looks and feels in hand before you place the full order. A printed sample is $12 — credited back on your first order.</p>
        <button type="button" className="pd-button pd-button-primary pd-button-sm" onClick={() => openSheet("printed-sample")}>Order a printed sample</button>
        <button type="button" className="pd-link" onClick={() => showToast("How samples work opens from here")}>How samples work <ArrowRight size={14} /></button>
        <PdImage src="pdp/customer-desk.webp" alt="Printed tumbler on a desk" className="pd-sample-photo" />
      </section>
    </div>
  );
}
