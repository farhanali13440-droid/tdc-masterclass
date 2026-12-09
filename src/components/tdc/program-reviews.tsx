import { Quote } from "lucide-react";

import r1 from "@/assets/reviews/r1-zartash.jpg";
import r2 from "@/assets/reviews/r2-aijaz.jpg";
import r3 from "@/assets/reviews/r3-qabil-complete.jpg";
import r4 from "@/assets/reviews/r4-suleman.jpg";
import r5 from "@/assets/reviews/r5-qabil-fasting.jpg";
import r6 from "@/assets/reviews/r6-saeed.jpg";
import r7 from "@/assets/reviews/r7-zeeshan.jpg";
import r8 from "@/assets/reviews/r8-hba1c14.jpg";

/**
 * Real WhatsApp messages from TDC 90-day program patients (screenshots supplied by TDC).
 * Phone numbers and chat headers are cropped out.
 */
const REVIEWS = [
  { img: r2, name: "Haji Aijaz Ali Mehr", result: "HbA1c 12.7% se 5.89% — 90 din mein" },
  {
    img: r8,
    name: "90 din program member",
    result: "HbA1c 14 se 5.9, fasting 270 se 89 — 71 din mein",
  },
  {
    img: r6,
    name: "Muhammad Saeed",
    result: "Rozana ~70 units insulin band — ab diet aur goliyon se control, 5 kg wazan kam",
  },
  { img: r5, name: "Qabil Khan", result: "Fasting 135–145 se 110–120 — dawai barhaye baghair" },
  { img: r7, name: "Zeeshan Iqbal", result: '"TDC ki team ki zabardast nigrani aur rehnumai"' },
  {
    img: r1,
    name: "Zartash Shahid",
    result: '"Diet aur sugar control ki rehnumai — aaj report bohat achhi aayi"',
  },
  {
    img: r3,
    name: "Qabil Khan",
    result: '90 din ka safar mukammal — "entire guidance" ka shukriya',
  },
  { img: r4, name: "Suleman Akbar", result: 'Personal diet plan — "a very productive session"' },
] as const;

export function ProgramReviews() {
  return (
    <div className="mx-auto max-w-6xl">
      <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
        {REVIEWS.map((r, i) => (
          <figure
            key={i}
            className="mb-4 break-inside-avoid overflow-hidden rounded-3xl bg-card shadow-card"
          >
            <figcaption className="flex items-start gap-2 p-4">
              <Quote className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
              <div>
                <p className="font-extrabold leading-snug text-navy">{r.result}</p>
                <p className="mt-1 text-sm font-semibold text-muted-foreground">— {r.name}</p>
              </div>
            </figcaption>
            <img
              src={r.img}
              alt={`${r.name} ka WhatsApp message: ${r.result}`}
              loading="lazy"
              className="w-full border-t border-border"
            />
          </figure>
        ))}
      </div>
      <p className="mx-auto mt-4 max-w-3xl text-center text-xs text-muted-foreground">
        Yeh TDC ke 90 din program ke asal mareezon ke WhatsApp messages hain. Har shakhs ke nataij
        mukhtalif ho sakte hain. Dawai mein koi bhi kami ya tabdeeli sirf apne doctor ke mashware se
        karein.
      </p>
    </div>
  );
}
