import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  Apple,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardList,
  Dumbbell,
  Gift,
  MessageCircle,
  Stethoscope,
  Loader2,
  ShieldCheck,
  PartyPopper,
  Target,
  Trophy,
  UserCheck,
  X,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import afterImage from "@/assets/hero-diabetes.jpg";
import beforeImage from "@/assets/story-ahmed.jpg";
import { TdcLogo } from "@/components/tdc/brand";
import {
  ANNOUNCE_LABEL,
  GiveawayCountdown,
  useTimeLeft,
} from "@/components/tdc/giveaway-countdown";
import { FloatingWhatsApp } from "@/components/tdc/event";
import { SiteFooter } from "@/components/tdc/site";
import {
  ANNOUNCE_AT_MS,
  CHALLENGES,
  COMMITMENTS,
  HBA1C_OPTIONS,
  DIABETES_DURATIONS,
  DIABETES_TYPES,
  JOIN_ANSWERS,
  MEDICATIONS,
  normalizePkWhatsapp,
  submitGiveawayApplication,
} from "@/lib/giveaway.functions";
import { trackFBCustomOnce, trackMetaConversion } from "@/lib/meta-tracking";

export const Route = createFileRoute("/giveaway")({
  head: () => ({
    meta: [
      { title: "Naye Saal ki Khushi mein TDC ka 90 Din ka Diabetes Control Program Muft Jeetein" },
      {
        name: "description",
        content:
          "2027 ko sugar control ka saal banayein. The Diabetes Centre ka Rs 1,00,000 ki value ka 90 din ka Diabetes Control Program muft jeetne ka mauqa — winner ka elaan 20 December ko.",
      },
      { property: "og:title", content: "Naya Saal, Nayi Sehat — TDC 90 Din Program Muft Jeetein" },
      {
        property: "og:description",
        content:
          "Sirf 2–3 minute ka form bharein aur TDC ka 90 din ka coaching program muft jeetne ka mauqa payein.",
      },
    ],
  }),
  component: GiveawayPage,
});

type Form = {
  fullName: string;
  whatsapp: string;
  city: string;
  age: string;
  gender: "" | "Mard" | "Aurat";
  diabetesType: string;
  diabetesDuration: string;
  medication: string;
  hba1c: string;
  lastSugarReading: string;
  biggestChallenges: string[];
  commitment: string;
  whySelectYou: string;
  joinIfNotWinner: string;
  consent: boolean;
};

const EMPTY: Form = {
  fullName: "",
  whatsapp: "",
  city: "",
  age: "",
  gender: "",
  diabetesType: "",
  diabetesDuration: "",
  medication: "",
  hba1c: "",
  lastSugarReading: "",
  biggestChallenges: [],
  commitment: "",
  whySelectYou: "",
  joinIfNotWinner: "",
  consent: false,
};

type Errors = Partial<Record<keyof Form | "form", string | undefined>>;

function validate(f: Form): Errors {
  const e: Errors = {};
  if (f.fullName.trim().length < 2) e.fullName = "Apna poora naam likhein";
  if (!normalizePkWhatsapp(f.whatsapp))
    e.whatsapp = "Sahi WhatsApp number likhein (maslan 0300 1234567)";
  if (f.city.trim().length < 2) e.city = "Apne shehar ka naam likhein";
  const age = Number(f.age);
  if (!Number.isInteger(age) || age < 10 || age > 100) e.age = "Apni umar likhein (sirf number)";
  if (!f.gender) e.gender = "Ek option chunein";
  if (!f.diabetesType) e.diabetesType = "Ek option chunein";
  if (!f.diabetesDuration) e.diabetesDuration = "Ek option chunein";
  if (!f.medication) e.medication = "Ek option chunein";
  if (!f.hba1c) e.hba1c = "Ek option chunein";
  if (f.biggestChallenges.length === 0) e.biggestChallenges = "Kam az kam ek mushkil chunein";
  if (!f.commitment) e.commitment = "Ek option chunein";
  if (f.whySelectYou.trim().length < 20)
    e.whySelectYou = "Thora tafseel se likhein (kam az kam 2–3 lines) — yahi sab se ahem sawal hai";
  if (!f.joinIfNotWinner) e.joinIfNotWinner = "Ek option chunein";
  if (!f.consent) e.consent = "Aage barhne ke liye ijazat zaroori hai";
  return e;
}

function readUtm(): Record<string, string> {
  const out: Record<string, string> = {};
  try {
    const params = new URLSearchParams(window.location.search);
    for (const key of [
      "utm_source",
      "utm_medium",
      "utm_campaign",
      "utm_content",
      "utm_term",
      "fbclid",
    ]) {
      const v = params.get(key);
      if (v) out[key] = v.slice(0, 200);
    }
  } catch {
    /* ignore */
  }
  return out;
}

function GiveawayPage() {
  const [wizardOpen, setWizardOpen] = useState(false);
  const closed = useTimeLeft(ANNOUNCE_AT_MS)?.ended ?? false;
  const start = () => setWizardOpen(true);

  return (
    <div className="flex min-h-screen flex-col bg-tint">
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
          <TdcLogo />
          <button
            type="button"
            onClick={start}
            className="hidden rounded-full bg-brand-gradient px-5 py-2 text-sm font-bold text-primary-foreground sm:inline-block"
          >
            Abhi Apply Karein
          </button>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="bg-brand-gradient px-5 py-14 text-navy-foreground sm:py-20">
          <div className="mx-auto flex max-w-4xl flex-col items-center gap-5 text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-sm font-bold uppercase tracking-wider ring-1 ring-white/30">
              <PartyPopper className="h-4 w-4" /> Naya Saal Giveaway 2027
            </span>
            <h1 className="text-balance text-3xl font-extrabold leading-tight sm:text-5xl">
              Naye Saal ki Khushi mein TDC ka 90 Din ka Diabetes Control Program Muft Jeetein
            </h1>
            <p className="max-w-2xl text-lg opacity-95 sm:text-xl">
              Is saal sirf resolution na banayein — 2027 ki shuruaat sugar control se karein. Sahi
              khana, exercise aur behtar lifestyle ke zariye, The Diabetes Centre ki team ki
              personal coaching ke saath, poore 90 din. Is program ki value{" "}
              <strong className="font-extrabold">Rs 1,00,000</strong> hai — winner ke liye bilkul
              muft.
            </p>
            <SplitHero />
            <div className="flex flex-wrap justify-center gap-2 text-sm font-semibold">
              {[
                "Rs 1,00,000 ki value — 100% Muft",
                "Sirf 1 Khush Naseeb Winner",
                "Sirf 2–3 minute ka form",
                "Winner ka elaan 20 December",
              ].map((t) => (
                <span
                  key={t}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5"
                >
                  <CheckCircle2 className="h-4 w-4" /> {t}
                </span>
              ))}
            </div>
            <GiveawayCountdown inverse />
            <button
              type="button"
              onClick={start}
              className="mt-2 inline-flex items-center gap-2 rounded-2xl bg-white px-8 py-4 text-lg font-extrabold text-navy shadow-card"
            >
              Form Bharein aur Apply Karein <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </section>

        {/* New Year framing */}
        <section className="px-5 pt-14">
          <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 rounded-3xl bg-card p-7 text-center shadow-card sm:p-10">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-tint text-brand">
              <Target className="h-7 w-7" />
            </span>
            <h2 className="text-2xl font-extrabold text-navy sm:text-3xl">
              Har saal "is baar sehat ka khayal rakhunga" — aur phir?
            </h2>
            <p className="text-lg text-muted-foreground">
              Naye saal par hum sab goals banate hain: wazan kam karna, walk shuru karna, meetha
              chhorna, sugar control karna. Lekin January guzarte hi zyada tar irade toot jate hain
              — kyunki akele karna mushkil hai aur sahi rehnumai nahi hoti.
            </p>
            <p className="text-lg font-semibold text-navy">
              Is dafa 2027 ka sehat ka goal akele poora na karein. Yeh giveaway jeetein aur naye
              saal ke pehle 90 din TDC ki team ke saath sugar control par lagayein.
            </p>
          </div>
        </section>

        {/* What the program includes */}
        <section className="px-5 py-14">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-center text-2xl font-extrabold text-navy sm:text-3xl">
              Program mein kya milega?
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-center text-muted-foreground">
              Yeh sirf ek diet chart nahi — doctor, nutritionist aur coach, poore 90 din aap ke
              saath.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Feature
                step={1}
                icon={<Stethoscope className="h-6 w-6" />}
                title="Diabetologist se Consultation"
              >
                Program ki shuruaat diabetes ke specialist doctor ke saath consultation se hoti hai.
              </Feature>
              <Feature
                step={2}
                icon={<Apple className="h-6 w-6" />}
                title="Nutritionist aur Diet Plan"
              >
                Nutritionist se consultation, jo aap ke liye aap ka apna diet plan bana kar deta
                hai.
              </Feature>
              <Feature
                step={3}
                icon={<MessageCircle className="h-6 w-6" />}
                title="Rozana WhatsApp Coaching"
              >
                Aap ko WhatsApp community mein shamil kiya jata hai, jahan nutrition coach rozana
                aap ki report leta hai, aap ko feedback deta hai aur coaching karta hai.
              </Feature>
              <Feature
                step={4}
                icon={<ClipboardList className="h-6 w-6" />}
                title="Har Hafte Progress Report"
              >
                Har hafte aap ko aap ki progress ki report di jati hai.
              </Feature>
              <Feature step={5} icon={<Dumbbell className="h-6 w-6" />} title="Exercise mein Madad">
                Exercise shuru karne aur jaari rakhne mein poori rehnumai aur madad.
              </Feature>
              <div className="flex flex-col justify-center rounded-3xl bg-brand-gradient p-6 text-primary-foreground shadow-card">
                <Gift className="h-8 w-8" />
                <p className="mt-3 text-sm font-semibold uppercase tracking-wider opacity-90">
                  In sab ki kul value
                </p>
                <p className="text-3xl font-extrabold">Rs 1,00,000</p>
                <p className="mt-2 text-lg font-bold">Winner ke liye: bilkul muft</p>
              </div>
            </div>
          </div>
        </section>

        {/* Who + how */}
        <section className="px-5 pb-14">
          <div className="mx-auto grid max-w-5xl gap-4 md:grid-cols-2">
            <InfoCard icon={<UserCheck className="h-6 w-6" />} title="Kaun apply kar sakta hai?">
              <li>Jin ko Type 2, Type 1 ya borderline (pre-diabetes) sugar hai</li>
              <li>Pakistan mein rehne wale</li>
              <li>Jo 90 din tak program sanjeedgi se follow kar sakein</li>
              <li>Ghar ke kisi fard ke liye bhi apply kar sakte hain (unki maloomat likhein)</li>
            </InfoCard>
            <InfoCard icon={<Trophy className="h-6 w-6" />} title="Winner kaise chuna jayega?">
              <li>
                <strong>Sirf ek (1) winner</strong> chuna jayega — jo yeh poora program bilkul muft
                hasil karega
              </li>
              <li>TDC ki team har application khud parhegi</li>
              <li>
                Aap ke jawabat — khaas taur par "Hum aap ko kyun select karein?" — ki buniyad par
                faisla hoga
              </li>
              <li>Winner ka elaan {ANNOUNCE_LABEL} ko hoga, aur WhatsApp par bhi bataya jayega</li>
              <li>Applications elaan se pehle tak hi qubool hongi</li>
              <li>Har shakhs sirf ek dafa apply kar sakta hai</li>
            </InfoCard>
          </div>
        </section>

        {/* Apply */}
        <section id="apply" className="px-5 pb-16">
          <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 rounded-3xl bg-card p-7 text-center shadow-card sm:p-10">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-tint text-brand">
              <ClipboardList className="h-7 w-7" />
            </span>
            <h2 className="text-2xl font-extrabold text-navy sm:text-3xl">
              Giveaway Application Form
            </h2>
            <p className="font-semibold text-brand">
              Rs 1,00,000 ki value ka program, sirf 1 winner — apne jawabat dil se likhein.
            </p>
            <p className="text-muted-foreground">
              Ek waqt mein ek sawal — sirf 2–3 minute lagenge. Aakhri mauqa: {ANNOUNCE_LABEL}.
            </p>
            {closed ? (
              <p className="rounded-2xl bg-tint p-5 text-lg font-semibold text-navy">
                Applications band ho chuki hain aur winner ka elaan ho chuka hai. Shirkat ka bohat
                shukriya!
              </p>
            ) : (
              <button
                type="button"
                onClick={start}
                className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-brand-gradient px-6 py-4 text-lg font-extrabold text-primary-foreground shadow-card"
              >
                <Gift className="h-5 w-5" /> Form Shuru Karein
              </button>
            )}
          </div>
        </section>
      </main>

      {wizardOpen && !closed ? <ApplicationWizard onClose={() => setWizardOpen(false)} /> : null}
      {wizardOpen ? null : <FloatingWhatsApp />}
      <SiteFooter />
    </div>
  );
}

type StepKey = keyof Form;
type Step =
  | {
      key: StepKey;
      kind: "text";
      label: string;
      hint?: string;
      placeholder?: string;
      inputMode?: "tel" | "numeric" | "text";
      autoComplete?: string;
      optional?: boolean;
    }
  | { key: StepKey; kind: "choice"; label: string; hint?: string; options: readonly string[] }
  | { key: StepKey; kind: "multi"; label: string; hint?: string; options: readonly string[] }
  | { key: StepKey; kind: "long"; label: string; hint?: string; placeholder?: string }
  | { key: StepKey; kind: "consent"; label: string };

const STEPS: Step[] = [
  {
    key: "fullName",
    kind: "text",
    label: "Aap ka poora naam kya hai?",
    placeholder: "Apna naam likhein",
    autoComplete: "name",
  },
  {
    key: "whatsapp",
    kind: "text",
    label: "Aap ka WhatsApp number?",
    hint: "Isi number par winner ka elaan aur rabta hoga",
    placeholder: "0300 1234567",
    inputMode: "tel",
    autoComplete: "tel",
  },
  {
    key: "city",
    kind: "text",
    label: "Aap kis shehar mein rehte hain?",
    placeholder: "Maslan Karachi",
  },
  {
    key: "age",
    kind: "text",
    label: "Aap ki umar kitni hai?",
    placeholder: "Maslan 45",
    inputMode: "numeric",
  },
  { key: "gender", kind: "choice", label: "Aap mard hain ya aurat?", options: ["Mard", "Aurat"] },
  {
    key: "diabetesType",
    kind: "choice",
    label: "Aap ko kis qisam ki sugar hai?",
    options: DIABETES_TYPES,
  },
  {
    key: "diabetesDuration",
    kind: "choice",
    label: "Sugar kitne arse se hai?",
    options: DIABETES_DURATIONS,
  },
  {
    key: "medication",
    kind: "choice",
    label: "Abhi sugar ki kaun si dawai le rahe hain?",
    options: MEDICATIONS,
  },
  {
    key: "hba1c",
    kind: "choice",
    label: "Aap ki aakhri HbA1c kitni thi?",
    hint: "HbA1c 3 mahine ki average sugar ka test hai",
    options: HBA1C_OPTIONS,
  },
  {
    key: "lastSugarReading",
    kind: "text",
    label: "Aakhri fasting sugar kitni thi?",
    hint: "Agar yaad nahi to 'Aage' daba dein",
    placeholder: "Maslan 180",
    optional: true,
  },
  {
    key: "biggestChallenges",
    kind: "multi",
    label: "Sugar control karne mein sab se bari mushkil kya hai?",
    hint: "Ek se zyada chun sakte hain",
    options: CHALLENGES,
  },
  {
    key: "commitment",
    kind: "choice",
    label: "Kya aap 90 din tak program follow karne ke liye tayyar hain?",
    options: COMMITMENTS,
  },
  {
    key: "whySelectYou",
    kind: "long",
    label: "Hum aap ko hi kyun select karein?",
    hint: "Apni kahani apne alfaaz mein likhein — sugar ne aap ki zindagi par kya asar dala hai aur aap yeh program kyun jeetna chahte hain. Yahi sawal winner chunne mein sab se ahem hai.",
    placeholder: "Yahan likhein... (Urdu, Roman Urdu ya English — jis mein aasani ho)",
  },
  {
    key: "joinIfNotWinner",
    kind: "choice",
    label: "Agar aap winner na ban sakein, to kya aap phir bhi yeh program join karna chahenge?",
    options: JOIN_ANSWERS,
  },
  { key: "consent", kind: "consent", label: "Aakhri qadam" },
];

function ApplicationWizard({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const [form, setForm] = useState<Form>(EMPTY);
  const [i, setI] = useState(0);
  const [error, setError] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);
  const step = STEPS[i]!;
  const last = i === STEPS.length - 1;

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const set = <K extends keyof Form>(key: K, value: Form[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setError(undefined);
  };

  const goNext = (f: Form = form) => {
    const err = validate(f)[step.key];
    if (err) return setError(err);
    setError(undefined);
    if (last) void submit(f);
    else setI((n) => n + 1);
  };
  const goBack = () => {
    setError(undefined);
    if (i === 0) onClose();
    else setI((n) => n - 1);
  };

  const pick = (value: string) => {
    const next = { ...form, [step.key]: value } as Form;
    setForm(next);
    setError(undefined);
    // Single-choice answers move on automatically after a short beat.
    window.setTimeout(() => setI((n) => (n === i && !last ? n + 1 : n)), 250);
  };

  const submit = async (f: Form) => {
    setSubmitting(true);
    try {
      const res = await submitGiveawayApplication({
        data: {
          fullName: f.fullName,
          whatsapp: f.whatsapp,
          city: f.city,
          age: Number(f.age),
          gender: f.gender as "Mard" | "Aurat",
          diabetesType: f.diabetesType as (typeof DIABETES_TYPES)[number],
          diabetesDuration: f.diabetesDuration as (typeof DIABETES_DURATIONS)[number],
          medication: f.medication as (typeof MEDICATIONS)[number],
          hba1c: f.hba1c as (typeof HBA1C_OPTIONS)[number],
          ...(f.lastSugarReading.trim() ? { lastSugarReading: f.lastSugarReading } : {}),
          biggestChallenges: f.biggestChallenges as (typeof CHALLENGES)[number][],
          commitment: f.commitment as (typeof COMMITMENTS)[number],
          whySelectYou: f.whySelectYou,
          joinIfNotWinner: f.joinIfNotWinner as (typeof JOIN_ANSWERS)[number],
          consent: true,
          sourceUrl: window.location.href.slice(0, 1000),
          utm: readUtm(),
        },
      });
      if (res.ok) {
        try {
          window.sessionStorage.setItem("tdc_giveaway_name", f.fullName.trim().split(" ")[0] ?? "");
        } catch {
          /* ignore */
        }
        await Promise.race([
          trackMetaConversion("Lead", { sessionKey: "tdc_giveaway_application" }),
          new Promise((r) => window.setTimeout(r, 1500)),
        ]);
        void trackFBCustomOnce("GiveawayApplication", "custom:giveaway_application", "persistent");
        await navigate({ to: "/giveaway-shukriya" });
        return;
      }
      if (res.reason === "duplicate") {
        setError(
          "Is WhatsApp number se pehle hi application jama ho chuki hai. Har shakhs sirf ek dafa apply kar sakta hai.",
        );
      } else if (res.reason === "invalid_whatsapp") {
        setI(STEPS.findIndex((s) => s.key === "whatsapp"));
        setError("Sahi WhatsApp number likhein (maslan 0300 1234567)");
      } else if (res.reason === "closed") {
        setError("Applications band ho chuki hain — winner ka elaan ho chuka hai.");
      } else {
        setError("Kuch masla aa gaya. Barah-e-karam dobara koshish karein.");
      }
    } catch {
      setError("Kuch masla aa gaya. Internet check kar ke dobara koshish karein.");
    } finally {
      setSubmitting(false);
    }
  };

  const progress = Math.round(((i + 1) / STEPS.length) * 100);
  const value = form[step.key];

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col bg-tint"
      role="dialog"
      aria-modal="true"
      aria-label="Giveaway application form"
    >
      <div className="border-b border-border bg-background">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-5 py-3">
          <button
            type="button"
            onClick={goBack}
            className="inline-flex items-center gap-1 text-sm font-bold text-navy"
          >
            <ArrowLeft className="h-4 w-4" /> {i === 0 ? "Wapas" : "Pichla"}
          </button>
          <span className="text-sm font-bold text-muted-foreground">
            Sawal {i + 1} / {STEPS.length}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Band karein"
            className="grid h-9 w-9 place-items-center rounded-full hover:bg-tint"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="h-1.5 bg-tint">
          <div
            className="h-full bg-brand-gradient transition-all"
            style={{ width: progress + "%" }}
          />
        </div>
      </div>

      <form
        className="flex flex-1 overflow-y-auto"
        onSubmit={(e) => {
          e.preventDefault();
          goNext();
        }}
        noValidate
      >
        <div
          key={step.key}
          className="mx-auto flex w-full max-w-2xl flex-col justify-center px-5 py-8 animate-in fade-in slide-in-from-right-4 duration-300"
        >
          <h2 className="text-2xl font-extrabold leading-snug text-navy sm:text-3xl">
            {step.kind === "consent" ? "Bas aakhri qadam!" : step.label}
            {"optional" in step && step.optional ? (
              <span className="ml-2 align-middle text-base font-semibold text-muted-foreground">
                (ikhtiyari)
              </span>
            ) : null}
          </h2>
          {"hint" in step && step.hint ? (
            <p className="mt-2 text-muted-foreground">{step.hint}</p>
          ) : null}

          <div className="mt-6">
            {step.kind === "text" ? (
              <input
                autoFocus
                value={value as string}
                onChange={(e) =>
                  set(
                    step.key,
                    (step.key === "age"
                      ? e.target.value.replace(/\D/g, "").slice(0, 3)
                      : e.target.value) as never,
                  )
                }
                placeholder={step.placeholder}
                inputMode={step.inputMode}
                autoComplete={step.autoComplete}
                className={
                  "min-h-14 w-full rounded-2xl border-2 bg-background px-4 py-3 text-lg outline-none focus:border-brand " +
                  (error ? "border-destructive" : "border-input")
                }
              />
            ) : null}

            {step.kind === "long" ? (
              <>
                <textarea
                  autoFocus
                  rows={6}
                  value={value as string}
                  onChange={(e) => set(step.key, e.target.value.slice(0, 1500) as never)}
                  placeholder={step.placeholder}
                  className={
                    "w-full rounded-2xl border-2 bg-background px-4 py-3 text-lg outline-none focus:border-brand " +
                    (error ? "border-destructive" : "border-input")
                  }
                />
                <p className="mt-1 text-right text-xs text-muted-foreground">
                  {(value as string).length}/1500
                </p>
              </>
            ) : null}

            {step.kind === "choice" ? (
              <div className="grid gap-3" role="radiogroup" aria-label={step.label}>
                {step.options.map((o) => (
                  <OptionButton key={o} on={value === o} radio onClick={() => pick(o)}>
                    {o}
                  </OptionButton>
                ))}
              </div>
            ) : null}

            {step.kind === "multi" ? (
              <div className="grid gap-3">
                {step.options.map((o) => {
                  const list = value as string[];
                  const on = list.includes(o);
                  return (
                    <OptionButton
                      key={o}
                      on={on}
                      onClick={() =>
                        set(step.key, (on ? list.filter((x) => x !== o) : [...list, o]) as never)
                      }
                    >
                      {o}
                    </OptionButton>
                  );
                })}
              </div>
            ) : null}

            {step.kind === "consent" ? (
              <label className="flex cursor-pointer items-start gap-3 rounded-2xl border-2 border-border bg-background p-5">
                <input
                  type="checkbox"
                  checked={form.consent}
                  onChange={(e) => set("consent", e.target.checked)}
                  className="mt-1 h-6 w-6 accent-[var(--brand)]"
                />
                <span className="text-lg font-semibold text-navy">
                  Main ijazat deta/deti hoon ke The Diabetes Centre ki team giveaway aur program ke
                  silsile mein mujh se WhatsApp par rabta kare.
                </span>
              </label>
            ) : null}
          </div>

          {error ? (
            <p className="mt-4 rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-sm font-semibold text-destructive">
              {error}
            </p>
          ) : null}

          {step.kind !== "choice" ? (
            <button
              type="submit"
              disabled={submitting}
              className="mt-6 inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-brand-gradient px-6 py-4 text-lg font-extrabold text-primary-foreground shadow-card disabled:opacity-70"
            >
              {submitting ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
              {submitting
                ? "Jama ho raha hai..."
                : last
                  ? "Meri Application Jama Karein"
                  : step.kind === "text" && step.optional && !(value as string).trim()
                    ? "Chhor dein / Aage"
                    : "Aage"}
              {!submitting && !last ? <ArrowRight className="h-5 w-5" /> : null}
            </button>
          ) : null}

          {last ? (
            <p className="mt-4 flex items-start gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
              Aap ki maloomat mehfooz rahegi aur sirf TDC ki team dekhegi. Yeh program aap ke doctor
              ke ilaj ki jagah nahi leta — apni dawai doctor ke mashware ke baghair band na karein.
            </p>
          ) : null}
        </div>
      </form>
    </div>
  );
}

function OptionButton({
  on,
  radio,
  onClick,
  children,
}: {
  on: boolean;
  radio?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      role={radio ? "radio" : "checkbox"}
      aria-checked={on}
      onClick={onClick}
      className={
        "flex min-h-14 items-center gap-3 rounded-2xl border-2 px-5 py-3 text-left text-lg font-semibold transition " +
        (on
          ? "border-brand bg-background text-navy shadow-card"
          : "border-border bg-background text-foreground hover:border-brand/50")
      }
    >
      <span
        className={
          "grid h-6 w-6 shrink-0 place-items-center border-2 " +
          (radio ? "rounded-full " : "rounded-md ") +
          (on ? "border-brand bg-brand text-primary-foreground" : "border-border")
        }
      >
        {on ? (
          radio ? (
            <span className="h-2.5 w-2.5 rounded-full bg-white" />
          ) : (
            <Check className="h-4 w-4" />
          )
        ) : null}
      </span>
      {children}
    </button>
  );
}

function SplitHero() {
  return (
    <div className="w-full overflow-hidden rounded-3xl bg-white/10 shadow-2xl ring-1 ring-white/25">
      <div className="grid grid-cols-2">
        <figure className="relative">
          <img
            src={beforeImage}
            alt="Pareshan aadmi jis ki sugar control mein nahi, medical reports dekhte hue"
            className="aspect-[4/5] h-full w-full object-cover object-[35%_center] grayscale-[35%] sm:aspect-[4/3]"
            loading="eager"
          />
          <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent px-3 pb-3 pt-10 text-left sm:px-5 sm:pb-5">
            <span className="inline-block rounded-full bg-red-600 px-2.5 py-1 text-[0.65rem] font-extrabold uppercase tracking-wider text-white sm:text-xs">
              Sugar control nahi
            </span>
            <p className="mt-1.5 text-sm font-bold leading-snug text-white sm:text-lg">
              Thakan, fikar, barhti dawaiyan
            </p>
          </figcaption>
        </figure>
        <figure className="relative border-l-4 border-white">
          <img
            src={afterImage}
            alt="Khush aur sehatmand aadmi jis ki sugar control mein hai, sehatmand khane ke saath"
            className="aspect-[4/5] h-full w-full object-cover object-[60%_center] sm:aspect-[4/3]"
            loading="eager"
          />
          <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent px-3 pb-3 pt-10 text-left sm:px-5 sm:pb-5">
            <span className="inline-block rounded-full bg-emerald-500 px-2.5 py-1 text-[0.65rem] font-extrabold uppercase tracking-wider text-white sm:text-xs">
              Sugar control mein
            </span>
            <p className="mt-1.5 text-sm font-bold leading-snug text-white sm:text-lg">
              Sehatmand, khush aur active zindagi
            </p>
          </figcaption>
        </figure>
      </div>
    </div>
  );
}

function Feature({
  icon,
  title,
  step,
  children,
}: {
  icon: ReactNode;
  title: string;
  step: number;
  children: ReactNode;
}) {
  return (
    <div className="rounded-3xl bg-card p-6 shadow-card">
      <div className="flex items-center justify-between">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-tint text-brand">
          {icon}
        </span>
        <span className="text-sm font-extrabold text-muted-foreground">Qadam {step}</span>
      </div>
      <h3 className="mt-4 text-lg font-extrabold text-navy">{title}</h3>
      <p className="mt-1 text-muted-foreground">{children}</p>
    </div>
  );
}

function InfoCard({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-3xl bg-card p-6 shadow-card sm:p-8">
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-tint text-brand">
          {icon}
        </span>
        <h3 className="text-xl font-extrabold text-navy">{title}</h3>
      </div>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-foreground marker:text-brand">
        {children}
      </ul>
    </div>
  );
}
