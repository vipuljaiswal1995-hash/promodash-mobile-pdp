import { PdImage } from "@/components/ui/pd-image";

const footerColumns = [
  { title: "Company", links: ["About us", "Privacy Policy", "Terms and Conditions", "Contact Us"] },
  { title: "Categories", links: ["Apparel", "Print", "Promotional", "Wall Format"] },
  { title: "Services", links: ["Print Catalog", "Pricing", "Shipping", "Return/Refund Policy"] },
  { title: "Resources", links: ["Blog", "Decoration Methods", "Distributor Opportunities", "Price Match Guarantee"] },
];

export function MobileFooter() {
  return (
    <footer className="pd-footer">
      <div className="pd-footer-offer"><h2 className="pd-h5">Up to 20% Off All Products*<br />Use Code: FIRSTPROMO</h2><h3 className="pd-h5">Get the Good Stuff</h3><p>Stay up-to-date on new products, merch inspiration, exclusive deals, and much more.</p></div>
      <div className="pd-footer-links">
        {footerColumns.map((column) => <div key={column.title}><strong>{column.title}</strong>{column.links.map((link) => <span key={link}>{link}</span>)}</div>)}
        <div className="pd-footer-contact"><strong>Contact us</strong><span>7 Mathias Court, Norwalk, Connecticut 06851</span><span>Call us: (877) 866-0578</span><span>print@promodashgraphics.com</span></div>
      </div>
      <div className="pd-footer-base"><PdImage src="pdp/promodash-logo-inverse.svg" alt="PromoDash" width={110} height={22} /></div>
    </footer>
  );
}
