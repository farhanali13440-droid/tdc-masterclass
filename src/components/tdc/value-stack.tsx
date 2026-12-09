import { CheckCircle2, Gift } from "lucide-react";
import type { ReactNode } from "react";

import doctorImage from "@/assets/hero-diabetes.jpg";
import dietImage from "@/assets/food-plate.jpg";
import exerciseImage from "@/assets/walking-family.jpg";

/**
 * Value stack for the TDC 90-day program giveaway (Brunson / Hormozi style).
 * Values are what each part is WORTH — the program's actual fee is never shown.
 * Total must stay Rs 1,00,000.
 */
type StackItem = {
  title: string;
  description: string;
  bullets: string[];
  value: number;
  thumb: ReactNode;
};

const formatPkr = (n: number) => "Rs " + n.toLocaleString("en-IN");

function PhotoThumb({
  src,
  alt,
  position = "center",
}: {
  src: string;
  alt: string;
  position?: string;
}) {
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      className="h-full w-full object-cover"
      style={{ objectPosition: position }}
    />
  );
}

/** Designed thumbnail: a phone showing a coach's daily WhatsApp check-in. */
function WhatsAppThumb() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-[#d9fdd3]">
      <div className="w-[62%] rounded-[14px] border-4 border-navy bg-[#efeae2] p-1.5 shadow-card">
        <div className="mb-1 rounded-md bg-[#075e54] px-1.5 py-1 text-[8px] font-bold text-white">
          TDC Coach
        </div>
        <div className="space-y-1">
          <div className="w-[85%] rounded-md bg-white px-1.5 py-1 text-[7px] leading-tight text-navy">
            Aaj ki fasting reading bhejein
          </div>
          <div className="ml-auto w-[70%] rounded-md bg-[#d9fdd3] px-1.5 py-1 text-[7px] leading-tight text-navy">
            Fasting 128 ✓
          </div>
          <div className="w-[90%] rounded-md bg-white px-1.5 py-1 text-[7px] leading-tight text-navy">
            Shabash! Aaj dinner mein…
          </div>
        </div>
      </div>
    </div>
  );
}

/** Designed thumbnail: a weekly progress report sheet. */
function ReportThumb() {
  const bars = [78, 70, 64, 60, 55, 52];
  return (
    <div className="flex h-full w-full items-center justify-center bg-tint">
      <div className="w-[66%] rounded-lg bg-white p-2 shadow-card">
        <div className="text-[8px] font-extrabold uppercase tracking-wide text-brand">
          Weekly Report
        </div>
        <div className="mt-1 h-1 w-3/4 rounded bg-navy/15" />
        <div className="mt-0.5 h-1 w-1/2 rounded bg-navy/15" />
        <div className="mt-2 flex h-10 items-end gap-1">
          {bars.map((h, i) => (
            <div
              key={i}
              className="flex-1 rounded-sm bg-brand-gradient"
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
        <div className="mt-1.5 flex items-center gap-1 text-[7px] font-bold text-emerald-600">
          <CheckCircle2 className="h-2.5 w-2.5" /> Hafta 1 se 12
        </div>
      </div>
    </div>
  );
}

const ITEMS: StackItem[] = [
  {
    title: "Diabetologist se Consultation",
    description: "Program ki shuruaat diabetes ke specialist doctor ke saath consultation se.",
    bullets: ["Aap ki reports aur dawaiyon ka jaiza", "90 din ka plan aap ki sehat ke mutabiq"],
    value: 10000,
    thumb: <PhotoThumb src={doctorImage} alt="Diabetologist consultation" position="70% 30%" />,
  },
  {
    title: "Nutritionist Consultation + Personal Diet Plan",
    description: "Nutritionist aap se baat kar ke aap ka apna diet plan bana kar deta hai.",
    bullets: ["Ghar ke desi khanon ke saath", "Aap ki pasand aur routine ke mutabiq"],
    value: 15000,
    thumb: <PhotoThumb src={dietImage} alt="Sehatmand desi khana — diet plan" />,
  },
  {
    title: "90 Din Rozana WhatsApp Coaching",
    description:
      "Aap ko WhatsApp community mein shamil kiya jata hai, jahan nutrition coach rozana aap ki report leta hai.",
    bullets: ["Rozana report aur feedback", "Har sawal ka jawab, poore 90 din"],
    value: 45000,
    thumb: <WhatsAppThumb />,
  },
  {
    title: "Har Hafte Progress Report",
    description:
      "Har hafte aap ko aap ki progress ki report di jati hai — taake pata chale aap kahan khade hain.",
    bullets: ["12 hafte, 12 reports", "Kya behtar hua, aage kya karna hai"],
    value: 15000,
    thumb: <ReportThumb />,
  },
  {
    title: "Exercise mein Madad",
    description: "Exercise shuru karne aur jaari rakhne mein poori rehnumai aur madad.",
    bullets: ["Aap ki umar aur sehat ke mutabiq", "Aasan qadmon se shuruaat"],
    value: 15000,
    thumb: (
      <PhotoThumb src={exerciseImage} alt="Family ke saath walk — exercise" position="center 35%" />
    ),
  },
];

export const STACK_TOTAL = ITEMS.reduce((sum, item) => sum + item.value, 0);

export function ValueStack({ onApply }: { onApply: () => void }) {
  return (
    <div className="mx-auto max-w-3xl">
      <ol className="space-y-4">
        {ITEMS.map((item, i) => (
          <li
            key={item.title}
            className="flex flex-col overflow-hidden rounded-3xl bg-card shadow-card sm:flex-row"
          >
            <div className="relative aspect-[16/9] w-full shrink-0 overflow-hidden sm:aspect-auto sm:w-48">
              {item.thumb}
              <span className="absolute left-3 top-3 rounded-full bg-navy px-2.5 py-1 text-xs font-extrabold text-white">
                #{i + 1}
              </span>
            </div>
            <div className="flex flex-1 flex-col gap-3 p-5 sm:flex-row sm:items-center">
              <div className="flex-1">
                <h3 className="text-lg font-extrabold leading-snug text-navy">{item.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>
                <ul className="mt-2 space-y-1">
                  {item.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-1.5 text-sm text-navy">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="shrink-0 rounded-2xl bg-tint px-4 py-3 text-center sm:w-36">
                <p className="text-[0.7rem] font-bold uppercase tracking-wider text-muted-foreground">
                  Value
                </p>
                <p className="whitespace-nowrap text-xl font-extrabold text-navy">
                  {formatPkr(item.value)}
                </p>
              </div>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-6 overflow-hidden rounded-3xl border-2 border-brand bg-card shadow-card">
        <div className="divide-y divide-border px-6 py-4">
          {ITEMS.map((item, i) => (
            <div key={item.title} className="flex items-center justify-between gap-4 py-2 text-sm">
              <span className="text-navy">
                #{i + 1} {item.title}
              </span>
              <span className="shrink-0 font-bold text-navy">{formatPkr(item.value)}</span>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 bg-tint px-6 py-4">
          <span className="text-lg font-extrabold text-navy">Kul Value</span>
          <span className="text-3xl font-extrabold text-navy">{formatPkr(STACK_TOTAL)}</span>
        </div>
        <div className="flex flex-col items-center gap-3 bg-brand-gradient px-6 py-6 text-center text-primary-foreground">
          <Gift className="h-8 w-8" />
          <p className="text-2xl font-extrabold sm:text-3xl">Winner ke liye: Bilkul Muft</p>
          <p className="text-sm opacity-90">
            Sirf 1 khush naseeb winner — elaan 20 December, shaam 6 baje
          </p>
          <button
            type="button"
            onClick={onApply}
            className="mt-1 inline-flex min-h-13 items-center justify-center rounded-2xl bg-white px-8 py-3.5 text-lg font-extrabold text-navy shadow-card"
          >
            Abhi Apply Karein
          </button>
        </div>
      </div>
    </div>
  );
}
