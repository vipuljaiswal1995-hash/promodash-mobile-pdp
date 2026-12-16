"use client";

import { useState, type ImgHTMLAttributes } from "react";

const assetBase = process.env.NEXT_PUBLIC_ASSET_BASE ?? "/";

export function PdImage({ src, alt = "", className = "", ...imageProps }: ImgHTMLAttributes<HTMLImageElement> & { src: string }) {
  const [hasFailed, setHasFailed] = useState(false);
  if (!src || hasFailed) return <span className={`pd-image-fallback ${className}`} role="img" aria-label={alt} />;
  return <img src={`${assetBase}${src}`} alt={alt} className={className} data-pd-image draggable={false} onError={() => setHasFailed(true)} {...imageProps} />;
}
