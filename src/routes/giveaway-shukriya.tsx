import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, Trophy } from "lucide-react";
import { useEffect, useState } from "react";

import { TdcLogo } from "@/components/tdc/brand";
import { WhatsAppIcon } from "@/components/tdc/event";
import { ANNOUNCE_LABEL, GiveawayCountdown } from "@/components/tdc/giveaway-countdown";
import { SiteFooter } from "@/components/tdc/site";
import { trackFBCustom } from "@/lib/meta-tracking";

export const Route = createFileRoute("/giveaway-shukriya")({
  head: () => ({
    meta: [
      { title: "Shukriya! Giveaway Application Mil Gayi | TDC" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: GiveawayThankYouPage,
});

/** WhatsApp group where the giveaway winner is announced. */
const GIVEAWAY_GROUP_LINK = "https://chat.whatsapp.com/Jqtq1X3QzVX7QjNRP6sqXQ";

function GiveawayThankYouPage() {
  const [name, setName] = useState("");
  useEffect(() => {
    try {
      setName(window.sessionStorage.getItem("tdc_giveaway_name") ?? "");
    } catch {
      /* ignore */
    }
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-tint">
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex max-w-5xl items-center px-5 py-4">
          <TdcLogo />
        </div>
      </header>
      <main className="flex flex-1 items-start justify-center px-5 py-10 sm:items-center sm:py-16">
        <div className="w-full max-w-xl rounded-3xl bg-card p-7 text-center shadow-card sm:p-10">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-9 w-9" />
          </span>
          <h1 className="mt-5 text-3xl font-extrabold text-navy">
            Shukriya{name ? `, ${name}` : ""}! Aap ki application mil gayi.
          </h1>

          <div className="mt-6 rounded-2xl border-2 border-[#25D366] bg-[#25D366]/10 p-5">
            <p className="flex items-center justify-center gap-2 text-lg font-extrabold text-navy">
              <Trophy className="h-5 w-5 text-brand" /> Ek aakhri zaroori qadam
            </p>
            <p className="mt-2 text-base font-semibold text-navy">
              Neeche diya gaya WhatsApp group abhi join karein — giveaway ke winner ka elaan isi
              group mein kiya jayega.
            </p>
            <a
              href={GIVEAWAY_GROUP_LINK}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => void trackFBCustom("JoinGiveawayGroup")}
              className="mt-4 inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-6 py-4 text-lg font-extrabold text-white shadow-card"
            >
              <WhatsAppIcon className="h-6 w-6" /> WhatsApp Group Join Karein
            </a>
          </div>

          <p className="mt-6 text-muted-foreground">
            TDC ki team har application khud parhegi. Winner ka elaan{" "}
            <strong className="text-navy">{ANNOUNCE_LABEL}</strong> ko group mein hoga.
          </p>
          <div className="mt-5 flex justify-center">
            <GiveawayCountdown />
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
