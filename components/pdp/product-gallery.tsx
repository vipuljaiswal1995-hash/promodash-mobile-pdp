"use client";

import { ArrowLeft, ArrowRight, Box, Droplets, FileCheck, Layers, ShieldCheck, Snowflake, Star } from "lucide-react";
import { useRef, useState } from "react";
import { usePdp } from "@/components/pdp/pdp-provider";
import { ProductSpin } from "@/components/pdp/product-spin";
import { ProductStage } from "@/components/pdp/product-stage";
import { PdImage } from "@/components/ui/pd-image";
import { product } from "@/lib/pdp/product-fixture";

const galleryImages = ["", "pdp/customer-trio.webp", "pdp/detail-close-up.webp", "pdp/detail-lifestyle.webp", "pdp/customer-desk.webp"];
const featureIcons = [Snowflake, Layers, ShieldCheck, Droplets];

export function ProductGallery() {
  const { selection, price, leaveToListing, openSheet } = usePdp();
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeImage, setActiveImage] = useState(0);
  const [isShowingThreeD, setIsShowingThreeD] = useState(false);
  const leavePage = () => (selection.artworkElements.length ? openSheet("leave-page") : leaveToListing());
  const showImage = (imageIndex: number) => trackRef.current?.scrollTo({ left: imageIndex * trackRef.current.clientWidth, behavior: "smooth" });

  return (
    <>
      <nav className="pd-breadcrumb" aria-label="Breadcrumb"><button type="button" onClick={leavePage}>Home</button>›<button type="button" onClick={leavePage}>Drinkware</button>›<span>{product.name}</span></nav>
      <div className="pd-product-title">
        <p className="pd-product-brand">{product.brand}</p>
        <h1 className="pd-h3">{product.name}</h1>
        <p><span className="pd-chip pd-chip-rating"><Star size={13} fill="currentColor" strokeWidth={0} />{product.rating} <small>{product.ratingCount}</small></span><span className="pd-chip pd-chip-proof"><FileCheck size={13} />Free digital proof</span></p>
      </div>
      <div className="pd-pdp-mobile-gallery">
        <div className="pd-pdp-mobile-gallery-stage">
          {isShowingThreeD ? (
            <ProductSpin onViewPhotos={() => setIsShowingThreeD(false)} />
          ) : (
            <>
              <div className="pd-pdp-mobile-gallery-track" ref={trackRef} onScroll={(event) => setActiveImage(Math.round(event.currentTarget.scrollLeft / event.currentTarget.clientWidth))}>
                {galleryImages.map((imagePath, imageIndex) => <div key={imageIndex}>{imagePath ? <PdImage src={imagePath} alt="" /> : <ProductStage isTapToEdit canZoomProduct />}</div>)}
              </div>
              <button type="button" aria-label="Previous photo" className="pd-gallery-arrow" disabled={activeImage === 0} onClick={() => showImage(activeImage - 1)}><ArrowLeft size={16} /></button>
              <button type="button" aria-label="Next photo" className="pd-gallery-arrow" data-side="right" disabled={activeImage === galleryImages.length - 1} onClick={() => showImage(activeImage + 1)}><ArrowRight size={16} /></button>
              <button type="button" className="pd-gallery-three-d" onClick={() => setIsShowingThreeD(true)}><Box size={22} strokeWidth={1.25} />3D View</button>
            </>
          )}
        </div>
        <div className="pd-pdp-mobile-gallery-thumbs">{galleryImages.map((imagePath, imageIndex) => <button key={imageIndex} type="button" aria-label={`Photo ${imageIndex + 1}`} aria-pressed={imageIndex === activeImage} onClick={() => showImage(imageIndex)}><PdImage src={imagePath || `pdp/tumbler-${selection.colorId}.webp`} data-contain={!imagePath} /></button>)}</div>
      </div>
      <div className="pd-product-price">
        <p><strong>${price.basePrice.toFixed(2)}</strong>/ea</p>
        <ul>{product.features.map((feature, featureIndex) => { const Icon = featureIcons[featureIndex]; return <li key={feature}><i><Icon size={16} strokeWidth={1.5} /></i>{feature}</li>; })}</ul>
      </div>
      <div className="pd-pdp-guide"><h2 className="pd-h5">Make it yours in 5 steps</h2><p className="pd-muted">Build it from top to bottom. Your price updates as you go, and nothing prints until you approve your free digital proof.</p></div>
    </>
  );
}
