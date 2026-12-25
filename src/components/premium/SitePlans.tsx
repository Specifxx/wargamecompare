"use client";

import { useSoftRegion } from "@/components/SoftRegion";
import { MemberPlans } from "@/components/plans/MemberPlans";

/** /premium on this site: the shared plan page, for the visitor's own market. */
export function SitePlans({ photos }: { photos: { src: string; name: string }[] }) {
  return <MemberPlans photos={photos} region={useSoftRegion()} views={[{ href: "/watches", label: "My watches" }]} />;
}
