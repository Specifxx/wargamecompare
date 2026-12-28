"use client";

import { useSoftRegion } from "@/components/SoftRegion";
import { MemberPlans } from "@/components/plans/MemberPlans";

/** /premium on this site: the shared plan page, for the visitor's own market. */
export function SitePlans() {
  return <MemberPlans region={useSoftRegion()} views={[{ href: "/watches", label: "My watches" }]} />;
}
