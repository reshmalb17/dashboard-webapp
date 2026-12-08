"use client";

import { usePathname } from "next/navigation";
import DashboardYearEndBar from "@/app/dashboard/components/DashboardYearEndBar";

/**
 * Year-End Sale bar for every page OUTSIDE /dashboard (login, signup, checkout, verify-email…).
 * The dashboard layout renders its own copy inside DashboardSessionProvider, so skip it here
 * to avoid showing two bars.
 */
export default function YearEndSiteBar() {
  const pathname = usePathname() || "";
  if (pathname === "/dashboard" || pathname.startsWith("/dashboard/")) return null;
  // Checkout pages get the plain blue bar (no ice-break animation).
  const plain = pathname.startsWith("/checkout");
  return <DashboardYearEndBar plain={plain} />;
}
