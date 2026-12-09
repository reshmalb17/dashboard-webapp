
import type React from "react";
import Script from "next/script";
import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DashboardSessionProvider } from "./DashboardSessionProvider";
import PostSetupOverlay from "./components/PostSetupOverlay";
import SetPasswordPrompt from "./components/SetPasswordPrompt";
// Black Friday offer (ended 2026-12-01) — commented out, re-enable for the next offer.
// import DashboardPromoPopup from "./components/DashboardPromoPopup";
// import DashboardBlackFridayBar from "./components/DashboardBlackFridayBar";
import DashboardYearEndPopup from "./components/DashboardYearEndPopup";
import DashboardYearEndBar from "./components/DashboardYearEndBar";
import Footer from "@/components/auth/Footer";
import Header from "./components/header";
import DashboardTabs from "./components/DashboardTabs";
import PendingTeamInviteRedirect from "./components/PendingTeamInviteRedirect";

// Never cache this layout — it contains authenticated user data.
export const dynamic = "force-dynamic";
export const revalidate = 0;
export const runtime = "nodejs";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const sid = cookieStore.get("sid")?.value;

  if (!sid) {
    redirect("/login");
  }

  return (
    <DashboardSessionProvider>
      <Script id="intercom-loader" strategy="afterInteractive">
        {`window.intercomSettings = { app_id: 'ypfnknbn' };
(function(){var w=window;var ic=w.Intercom;if(typeof ic==="function"){ic('reattach_activator');ic('update',w.intercomSettings);}else{var d=document;var i=function(){i.c(arguments);};i.q=[];i.c=function(args){i.q.push(args);};w.Intercom=i;var l=function(){var s=d.createElement('script');s.type='text/javascript';s.async=true;s.src='https://widget.intercom.io/widget/ypfnknbn';var x=d.getElementsByTagName('script')[0];x.parentNode.insertBefore(s,x);};if(document.readyState==='complete'){l();}else if(w.attachEvent){w.attachEvent('onload',l);}else{w.addEventListener('load',l,false);}}})();`}
      </Script>
      <div className="min-h-screen flex flex-col">
        {/* Black Friday banner → the site's upgrade page. Commented out with the offer. */}
        {/* <DashboardBlackFridayBar /> */}
        <DashboardYearEndBar />
        {/* <Header />
        <div className="max-w-[1148px] mx-auto pb-4.25 w-full">
          <DashboardTabs />
        </div> */}
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
      <Suspense>
        <PostSetupOverlay />
      </Suspense>
      <SetPasswordPrompt />
      {/* Black Friday popup, once per login. Commented out with the offer. */}
      {/* <DashboardPromoPopup /> */}
      {/* Year-End Sale popup — self-gated by date (live from 2026-12-10). */}
      <DashboardYearEndPopup />
      <PendingTeamInviteRedirect />
    </DashboardSessionProvider>
  );
}
