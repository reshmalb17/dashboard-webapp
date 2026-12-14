"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import StepWizard from "./StepWizard";
import { useDashboardSession } from "../DashboardSessionProvider";

/**
 * The first-registration wizard (domain → plan → install) as a full-screen layer, for
 * someone invited to another account who has no site of their own yet. They already see
 * the shared sites, so the /dashboard wizard never opens for them.
 */
export default function OwnSiteWizard({ onClose }: { onClose: () => void }) {
  const { user, organizations, refresh } = useDashboardSession();
  const ownOrg: any = (Array.isArray(organizations) ? organizations : [])[0] ?? null;
  const ownOrganizationId = String(ownOrg?.id ?? ownOrg?.organizationId ?? "") || null;

  // Leaving the page from inside the wizard (dashboard, banner, upgrade) closes it.
  const pathname = usePathname();
  const openedOn = useRef(pathname);
  useEffect(() => {
    if (pathname !== openedOn.current) onClose();
  }, [pathname, onClose]);

  return (
    <div className="fixed inset-0 z-[9999] overflow-y-auto bg-[#E6F1FD] px-4 pb-8">
      <div className="flex justify-between items-center px-4 py-6">
        <img src="/images/ConsentBit-logo-Dark.png" alt="ConsentBit" className="h-6" />
        <button
          type="button"
          onClick={() => {
            void refresh({ showLoading: false });
            onClose();
          }}
          className="px-3 py-2.5 rounded-lg bg-white border border-gray-200 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer"
        >
          Close
        </button>
      </div>
      <StepWizard
        userName={user?.name || user?.email || undefined}
        organizationId={ownOrganizationId}
        onWizardComplete={async () => {
          await refresh({ showLoading: false });
          onClose();
        }}
      />
    </div>
  );
}
