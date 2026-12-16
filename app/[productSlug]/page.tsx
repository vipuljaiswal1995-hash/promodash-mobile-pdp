import { notFound } from "next/navigation";
import { PdpProvider } from "@/components/pdp/pdp-provider";
import { PdpScreen } from "@/components/pdp/pdp-screen";
import { product } from "@/lib/pdp/product-fixture";

export function generateStaticParams() {
  return [{ productSlug: product.slug }];
}

export default async function ProductPage({ params }: { params: Promise<{ productSlug: string }> }) {
  const { productSlug } = await params;
  if (productSlug !== product.slug) notFound();
  return <PdpProvider><PdpScreen /></PdpProvider>;
}
