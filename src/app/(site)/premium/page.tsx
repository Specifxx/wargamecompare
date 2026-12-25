import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SitePlans } from "@/components/premium/SitePlans";
import { planPhotos } from "@/lib/plan-photos";
import { PREMIUM_PRICE_LINE } from "@/lib/premium-member";
import { CONTACT_EMAIL, SITE_NAME, SITE_URL } from "@/lib/site";

// Premium (owner, 2026-12-25: Bronze, Silver, Gold and Diamond, one page of plans; DECISIONS.md). One CDN copy; the browser asks the
// shared account service who is signed in. Every price, the cheapest row and the deals stay free, and Premium never hides a price row
// or a buy button. Only what really ships is listed (lib/plan-config.ts).
const DESCRIPTION = `Premium for ${SITE_NAME}: 200 price alerts, a watch list, and Gold tools that show what is selling out. ${PREMIUM_PRICE_LINE}.`;
export const metadata: Metadata = {
  title: `Premium: Silver, Gold and Diamond plans`,
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/premium` },
};

export default function PremiumPage() {
  return (
    <div className="page py-8">
      <Breadcrumbs items={[{ path: "/", label: SITE_NAME }, { path: "/premium", label: "Premium" }]} />
      <div className="mt-4">
        <SitePlans photos={planPhotos()} />
      </div>
      <p className="mx-auto mt-6 max-w-2xl text-center text-sm text-muted">
        Free for everyone: price alerts and back-in-stock emails. Premium does not change which stores are shown or in what order. One account
        for all our price comparison sites. Questions?{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="underline">{CONTACT_EMAIL}</a>
      </p>
    </div>
  );
}
