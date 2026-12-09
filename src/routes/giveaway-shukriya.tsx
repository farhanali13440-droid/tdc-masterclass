import { createFileRoute } from "@tanstack/react-router";
import { CalendarDays, CheckCircle2, Share2, Trophy } from "lucide-react";
import { useEffect, useState } from "react";

import { TdcLogo } from "@/components/tdc/brand";
import { EVENT_DATE, EVENT_FEE, EVENT_TIME, WhatsAppIcon } from "@/components/tdc/event";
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

/** Pre-written WhatsApp message applicants forward to family and friends with diabetes. */
const SHARE_TEXT =
  "Assalam-o-Alaikum! The Diabetes Centre (TDC) naye saal ki khushi mein apna Rs 1,00,000 ki value ka 90 din ka Diabetes Control Program (doctor aur nutritionist consultation, diet plan, rozana WhatsApp coaching, weekly report aur exercise guidance) ek khush naseeb winner ko bilkul muft de raha hai. Agar aap ko ya ghar mein kisi ko sugar hai to 2 minute mein apply karein: https://tdcmasterclass.com/giveaway?utm_source=whatsapp&utm_medium=share&utm_campaign=giveaway";
const SHARE_LINK = `https://wa.me/?text=${encodeURIComponent(SHARE_TEXT)}`;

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

          <div className="mt-8 rounded-2xl bg-tint p-5 text-left">
            <p className="flex items-center gap-2 font-extrabold text-navy">
              <Share2 className="h-5 w-5 text-brand" /> Kisi apne ki madad karein
            </p>
            <p className="mt-1 text-sm text-navy">
              Ghar ya khandan mein kisi aur ko bhi sugar hai? Unhein bhi apply karne ka mauqa dein —
              yeh message WhatsApp par bhejein.
            </p>
            <a
              href={SHARE_LINK}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => void trackFBCustom("ShareGiveaway")}
              className="mt-3 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#25D366] bg-background px-5 py-3 font-bold text-navy"
            >
              <WhatsAppIcon className="h-5 w-5" /> Giveaway WhatsApp par share karein
            </a>
          </div>

          <div className="mt-4 rounded-2xl bg-tint p-5 text-left">
            <p className="flex items-center gap-2 font-extrabold text-navy">
              <CalendarDays className="h-5 w-5 text-brand" /> Isi din: Diabetes Control Masterclass
            </p>
            <p className="mt-1 text-sm text-navy">
              {EVENT_DATE}, {EVENT_TIME} — winner ke elaan ke baad TDC ki live masterclass. Sugar
              control karne ka poora tareeqa seekhein ({EVENT_FEE}).
            </p>
            <a
              href="/"
              className="mt-3 inline-flex min-h-12 w-full items-center justify-center rounded-2xl bg-brand-gradient px-5 py-3 font-bold text-primary-foreground"
            >
              Masterclass ki tafseel dekhein
            </a>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
