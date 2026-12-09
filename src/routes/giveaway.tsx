import { createFileRoute } from "@tanstack/react-router";
import {
  Apple,
  ArrowDown,
  CheckCircle2,
  ClipboardList,
  Dumbbell,
  Gift,
  HeartHandshake,
  Loader2,
  ShieldCheck,
  Sparkles,
  PartyPopper,
  Target,
  Trophy,
  UserCheck,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import afterImage from "@/assets/hero-diabetes.jpg";
import beforeImage from "@/assets/story-ahmed.jpg";
import { TdcLogo } from "@/components/tdc/brand";
import { FloatingWhatsApp, WHATSAPP_COMMUNITY_LINK, WhatsAppIcon } from "@/components/tdc/event";
import { SiteFooter } from "@/components/tdc/site";
import {
  ANNOUNCE_AT_MS,
  CHALLENGES,
  COMMITMENTS,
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
          "2027 ko sugar control ka saal banayein. The Diabetes Centre ka 90 din ka Diabetes Control Program muft jeetne ka mauqa — winner ka elaan 20 December ko.",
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

const ANNOUNCE_LABEL = "Itwar, 20 December — shaam 6 baje";

function useTimeLeft(target: number) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  if (now === null) return null;
  const ms = Math.max(0, target - now);
  const sec = Math.floor(ms / 1000);
  return {
    ended: ms === 0,
    days: Math.floor(sec / 86400),
    hours: Math.floor((sec % 86400) / 3600),
    minutes: Math.floor((sec % 3600) / 60),
    seconds: sec % 60,
  };
}

function GiveawayCountdown({ inverse = false }: { inverse?: boolean }) {
  const left = useTimeLeft(ANNOUNCE_AT_MS);
  if (left?.ended)
    return (
      <p className={"text-lg font-extrabold " + (inverse ? "text-white" : "text-navy")}>
        Winner ka elaan ho chuka hai 🎉
      </p>
    );
  const units = [
    ["Din", left?.days],
    ["Ghante", left?.hours],
    ["Minute", left?.minutes],
    ["Second", left?.seconds],
  ] as const;
  return (
    <div className="w-full max-w-md">
      <p
        className={
          "mb-2 text-xs font-bold uppercase tracking-[0.16em] " +
          (inverse ? "text-white/85" : "text-brand")
        }
      >
        Winner ka elaan: {ANNOUNCE_LABEL}
      </p>
      <div className="grid grid-cols-4 gap-2" role="timer" aria-live="off">
        {units.map(([label, value]) => (
          <div
            key={label}
            className={
              "rounded-2xl px-2 py-3 text-center " +
              (inverse ? "bg-white/15 ring-1 ring-white/25" : "bg-tint ring-1 ring-brand/15")
            }
          >
            <span
              className={
                "block text-2xl font-extrabold tabular-nums leading-none sm:text-3xl " +
                (inverse ? "text-white" : "text-navy")
              }
            >
              {value === undefined ? "--" : String(value).padStart(2, "0")}
            </span>
            <span
              className={
                "mt-1 block text-[0.65rem] font-bold uppercase tracking-wider " +
                (inverse ? "text-white/75" : "text-muted-foreground")
              }
            >
              {label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

type Form = {
  fullName: string;
  whatsapp: string;
  city: string;
  age: string;
  gender: "" | "Mard" | "Aurat";
  diabetesType: string;
  diabetesDuration: string;
  medication: string;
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
  const [form, setForm] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const set = <K extends keyof Form>(key: K, value: Form[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined, form: undefined }));
  };

  const toggleChallenge = (c: string) =>
    set(
      "biggestChallenges",
      form.biggestChallenges.includes(c)
        ? form.biggestChallenges.filter((x) => x !== c)
        : [...form.biggestChallenges, c],
    );

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const found = validate(form);
    if (Object.keys(found).length) {
      setErrors(found);
      const first = Object.keys(found)[0];
      document
        .getElementById(`q-${first}`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setSubmitting(true);
    try {
      const res = await submitGiveawayApplication({
        data: {
          fullName: form.fullName,
          whatsapp: form.whatsapp,
          city: form.city,
          age: Number(form.age),
          gender: form.gender as "Mard" | "Aurat",
          diabetesType: form.diabetesType as (typeof DIABETES_TYPES)[number],
          diabetesDuration: form.diabetesDuration as (typeof DIABETES_DURATIONS)[number],
          medication: form.medication as (typeof MEDICATIONS)[number],
          ...(form.lastSugarReading.trim() ? { lastSugarReading: form.lastSugarReading } : {}),
          biggestChallenges: form.biggestChallenges as (typeof CHALLENGES)[number][],
          commitment: form.commitment as (typeof COMMITMENTS)[number],
          whySelectYou: form.whySelectYou,
          joinIfNotWinner: form.joinIfNotWinner as (typeof JOIN_ANSWERS)[number],
          consent: true,
          sourceUrl: window.location.href.slice(0, 1000),
          utm: readUtm(),
        },
      });
      if (res.ok) {
        void trackMetaConversion("Lead", { sessionKey: "tdc_giveaway_application" });
        void trackFBCustomOnce("GiveawayApplication", "custom:giveaway_application", "persistent");
        setDone(true);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (res.reason === "closed") {
        setErrors({ form: "Applications band ho chuki hain — winner ka elaan ho chuka hai." });
      } else if (res.reason === "duplicate") {
        setErrors({
          form: "Is WhatsApp number se pehle hi application jama ho chuki hai. Har shakhs sirf ek dafa apply kar sakta hai.",
        });
      } else if (res.reason === "invalid_whatsapp") {
        setErrors({ whatsapp: "Sahi WhatsApp number likhein (maslan 0300 1234567)" });
      } else {
        setErrors({ form: "Kuch masla aa gaya. Barah-e-karam dobara koshish karein." });
      }
    } catch {
      setErrors({ form: "Kuch masla aa gaya. Internet check kar ke dobara koshish karein." });
    } finally {
      setSubmitting(false);
    }
  };

  const closed = useTimeLeft(ANNOUNCE_AT_MS)?.ended ?? false;

  if (done) return <SuccessScreen name={form.fullName.trim().split(" ")[0] ?? ""} />;

  return (
    <div className="flex min-h-screen flex-col bg-tint">
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
          <TdcLogo />
          <a
            href="#apply"
            className="hidden rounded-full bg-brand-gradient px-5 py-2 text-sm font-bold text-primary-foreground sm:inline-block"
          >
            Abhi Apply Karein
          </a>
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
              personal coaching ke saath, poore 90 din.
            </p>
            <SplitHero />
            <div className="flex flex-wrap justify-center gap-2 text-sm font-semibold">
              {[
                "100% Muft",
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
            <a
              href="#apply"
              className="mt-2 inline-flex items-center gap-2 rounded-2xl bg-white px-8 py-4 text-lg font-extrabold text-navy shadow-card"
            >
              Form Bharein aur Apply Karein <ArrowDown className="h-5 w-5" />
            </a>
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
              Yeh sirf ek diet chart nahi — 90 din tak TDC ki team aap ke saath qadam ba qadam
              chalegi.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Feature icon={<HeartHandshake className="h-6 w-6" />} title="Personal Coaching">
                90 din tak TDC ki team ki rehnumai aur hosla afzai.
              </Feature>
              <Feature icon={<Apple className="h-6 w-6" />} title="Diet ki Rehnumai">
                Pakistani khanon ke saath kya khayein, kitna khayein aur kab khayein.
              </Feature>
              <Feature icon={<Dumbbell className="h-6 w-6" />} title="Exercise Plan">
                Aap ki umar aur sehat ke mutabiq aasan aur mehfooz exercise.
              </Feature>
              <Feature icon={<Sparkles className="h-6 w-6" />} title="Lifestyle Tabdeeli">
                Neend, stress aur rozana ki aadaton mein chhoti magar asar daar tabdeeliyan.
              </Feature>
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

        {/* Form */}
        <section id="apply" className="scroll-mt-4 px-5 pb-16">
          <div className="mx-auto max-w-2xl rounded-3xl bg-card p-6 shadow-card sm:p-10">
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-tint text-brand">
                <ClipboardList className="h-6 w-6" />
              </span>
              <div>
                <h2 className="text-2xl font-extrabold text-navy">Giveaway Application Form</h2>
                <p className="text-sm font-semibold text-brand">
                  Sirf 1 winner — apne jawabat dil se likhein.
                </p>
                <p className="text-sm text-muted-foreground">
                  Sirf 2–3 minute lagenge. * wale sawal zaroori hain. Aakhri mauqa: {ANNOUNCE_LABEL}
                  .
                </p>
              </div>
            </div>

            {closed ? (
              <p className="mt-8 rounded-2xl bg-tint p-6 text-center text-lg font-semibold text-navy">
                Applications band ho chuki hain aur winner ka elaan ho chuka hai. Shirkat ka bohat
                shukriya!
              </p>
            ) : (
              <form className="mt-8 space-y-8" onSubmit={submit} noValidate>
                <Group title="1. Aap ki maloomat">
                  <TextQ
                    id="fullName"
                    label="Poora naam"
                    value={form.fullName}
                    onChange={(v) => set("fullName", v)}
                    error={errors.fullName}
                    autoComplete="name"
                  />
                  <TextQ
                    id="whatsapp"
                    label="WhatsApp number"
                    hint="Isi number par winner ka elaan aur rabta hoga"
                    value={form.whatsapp}
                    onChange={(v) => set("whatsapp", v)}
                    error={errors.whatsapp}
                    inputMode="tel"
                    placeholder="0300 1234567"
                    autoComplete="tel"
                  />
                  <div className="grid gap-5 sm:grid-cols-2">
                    <TextQ
                      id="city"
                      label="Shehar"
                      value={form.city}
                      onChange={(v) => set("city", v)}
                      error={errors.city}
                      placeholder="Maslan Karachi"
                    />
                    <TextQ
                      id="age"
                      label="Umar (saal)"
                      value={form.age}
                      onChange={(v) => set("age", v.replace(/\D/g, "").slice(0, 3))}
                      error={errors.age}
                      inputMode="numeric"
                      placeholder="Maslan 45"
                    />
                  </div>
                  <ChoiceQ
                    id="gender"
                    label="Aap"
                    options={["Mard", "Aurat"]}
                    value={form.gender}
                    onChange={(v) => set("gender", v as Form["gender"])}
                    error={errors.gender}
                  />
                </Group>

                <Group title="2. Aap ki sugar ke baare mein">
                  <ChoiceQ
                    id="diabetesType"
                    label="Aap ko kis qisam ki sugar hai?"
                    options={DIABETES_TYPES}
                    value={form.diabetesType}
                    onChange={(v) => set("diabetesType", v)}
                    error={errors.diabetesType}
                  />
                  <ChoiceQ
                    id="diabetesDuration"
                    label="Sugar kitne arse se hai?"
                    options={DIABETES_DURATIONS}
                    value={form.diabetesDuration}
                    onChange={(v) => set("diabetesDuration", v)}
                    error={errors.diabetesDuration}
                  />
                  <ChoiceQ
                    id="medication"
                    label="Abhi sugar ki kaun si dawai le rahe hain?"
                    options={MEDICATIONS}
                    value={form.medication}
                    onChange={(v) => set("medication", v)}
                    error={errors.medication}
                  />
                  <TextQ
                    id="lastSugarReading"
                    label="Aakhri HbA1c ya fasting sugar kitni thi?"
                    optional
                    hint="Agar yaad nahi to khaali chhor dein"
                    value={form.lastSugarReading}
                    onChange={(v) => set("lastSugarReading", v)}
                    placeholder="Maslan HbA1c 8.5 ya fasting 180"
                  />
                  <div id="q-biggestChallenges">
                    <Label>Sugar control karne mein sab se bari mushkil kya hai?</Label>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Ek se zyada chun sakte hain
                    </p>
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      {CHALLENGES.map((c) => {
                        const on = form.biggestChallenges.includes(c);
                        return (
                          <button
                            key={c}
                            type="button"
                            onClick={() => toggleChallenge(c)}
                            aria-pressed={on}
                            className={
                              "flex min-h-12 items-center gap-2 rounded-2xl border-2 px-4 py-3 text-left font-semibold transition " +
                              (on
                                ? "border-brand bg-tint text-navy"
                                : "border-border bg-background text-foreground hover:border-brand/50")
                            }
                          >
                            <span
                              className={
                                "grid h-5 w-5 shrink-0 place-items-center rounded-md border-2 " +
                                (on
                                  ? "border-brand bg-brand text-primary-foreground"
                                  : "border-border")
                              }
                            >
                              {on ? <CheckCircle2 className="h-4 w-4" /> : null}
                            </span>
                            {c}
                          </button>
                        );
                      })}
                    </div>
                    <ErrorText>{errors.biggestChallenges}</ErrorText>
                  </div>
                </Group>

                <Group title="3. Aap kyun?">
                  <ChoiceQ
                    id="commitment"
                    label="Kya aap 90 din tak program follow karne ke liye tayyar hain?"
                    options={COMMITMENTS}
                    value={form.commitment}
                    onChange={(v) => set("commitment", v)}
                    error={errors.commitment}
                  />
                  <div id="q-whySelectYou">
                    <Label>Hum aap ko hi kyun select karein?</Label>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Apni kahani apne alfaaz mein likhein — sugar ne aap ki zindagi par kya asar
                      dala hai aur aap yeh program kyun jeetna chahte hain. Yahi sawal winner chunne
                      mein sab se ahem hai.
                    </p>
                    <textarea
                      rows={5}
                      value={form.whySelectYou}
                      onChange={(e) => set("whySelectYou", e.target.value.slice(0, 1500))}
                      className="mt-3 w-full rounded-2xl border-2 border-input bg-background px-4 py-3 text-base outline-none focus:border-brand"
                      placeholder="Yahan likhein... (Urdu, Roman Urdu ya English — jis mein aasani ho)"
                    />
                    <div className="mt-1 flex justify-between text-xs text-muted-foreground">
                      <ErrorText>{errors.whySelectYou}</ErrorText>
                      <span>{form.whySelectYou.length}/1500</span>
                    </div>
                  </div>
                  <ChoiceQ
                    id="joinIfNotWinner"
                    label="Agar aap winner na ban sakein, to kya aap phir bhi yeh program join karna chahenge?"
                    options={JOIN_ANSWERS}
                    value={form.joinIfNotWinner}
                    onChange={(v) => set("joinIfNotWinner", v)}
                    error={errors.joinIfNotWinner}
                  />
                </Group>

                <div id="q-consent">
                  <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-tint p-4">
                    <input
                      type="checkbox"
                      checked={form.consent}
                      onChange={(e) => set("consent", e.target.checked)}
                      className="mt-1 h-5 w-5 accent-[var(--brand)]"
                    />
                    <span className="text-sm font-medium text-navy">
                      Main ijazat deta/deti hoon ke The Diabetes Centre ki team giveaway aur program
                      ke silsile mein mujh se WhatsApp par rabta kare.
                    </span>
                  </label>
                  <ErrorText>{errors.consent}</ErrorText>
                </div>

                {errors.form ? (
                  <p className="rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-sm font-semibold text-destructive">
                    {errors.form}
                  </p>
                ) : null}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-brand-gradient px-6 py-4 text-lg font-extrabold text-primary-foreground shadow-card disabled:opacity-70"
                >
                  {submitting ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <Gift className="h-5 w-5" />
                  )}
                  {submitting ? "Jama ho raha hai..." : "Meri Application Jama Karein"}
                </button>

                <p className="flex items-start gap-2 text-xs text-muted-foreground">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
                  Aap ki maloomat mehfooz rahegi aur sirf TDC ki team dekhegi. Yeh program aap ke
                  doctor ke ilaj ki jagah nahi leta — apni dawai doctor ke mashware ke baghair band
                  na karein.
                </p>
              </form>
            )}
          </div>
        </section>
      </main>

      <FloatingWhatsApp />
      <SiteFooter />
    </div>
  );
}

function SuccessScreen({ name }: { name: string }) {
  return (
    <div className="flex min-h-screen flex-col bg-tint">
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex max-w-5xl items-center px-5 py-4">
          <TdcLogo />
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-5 py-16">
        <div className="w-full max-w-xl rounded-3xl bg-card p-8 text-center shadow-card sm:p-10">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-9 w-9" />
          </span>
          <h1 className="mt-5 text-3xl font-extrabold text-navy">
            Shukriya{name ? `, ${name}` : ""}!
          </h1>
          <p className="mt-3 text-lg text-muted-foreground">
            Aap ki giveaway application humein mil gayi hai. TDC ki team har application khud
            parhegi, aur winner ka elaan {ANNOUNCE_LABEL} ko kiya jayega.
          </p>
          <p className="mt-3 font-semibold text-navy">
            Apna WhatsApp on rakhein — hum aap se jald rabta karenge.
          </p>
          <div className="mt-6 flex justify-center">
            <GiveawayCountdown />
          </div>
          <a
            href={WHATSAPP_COMMUNITY_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-7 inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-6 py-4 text-lg font-bold text-white"
          >
            <WhatsAppIcon className="h-5 w-5" /> TDC WhatsApp Community Join Karein
          </a>
          <p className="mt-3 text-sm text-muted-foreground">
            Sugar control ki muft maloomat aur giveaway ki updates ke liye.
          </p>
        </div>
      </main>
      <SiteFooter />
    </div>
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
  children,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-3xl bg-card p-6 shadow-card">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-tint text-brand">
        {icon}
      </span>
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

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="space-y-5">
      <legend className="mb-1 text-lg font-extrabold text-brand">{title}</legend>
      {children}
    </fieldset>
  );
}

function Label({ children, optional }: { children: ReactNode; optional?: boolean | undefined }) {
  return (
    <span className="block text-base font-bold text-navy">
      {children}
      {optional ? (
        <span className="ml-1 text-sm font-normal text-muted-foreground">(ikhtiyari)</span>
      ) : (
        <span className="text-destructive"> *</span>
      )}
    </span>
  );
}

function ErrorText({ children }: { children?: ReactNode }) {
  return children ? (
    <p className="mt-1.5 text-sm font-semibold text-destructive">{children}</p>
  ) : null;
}

function TextQ({
  id,
  label,
  hint,
  value,
  onChange,
  error,
  optional,
  ...input
}: {
  id: string;
  label: string;
  hint?: string;
  value: string;
  onChange: (v: string) => void;
  error?: string | undefined;
  optional?: boolean;
  placeholder?: string;
  inputMode?: "tel" | "numeric" | "text";
  autoComplete?: string;
}) {
  return (
    <label id={`q-${id}`} className="block">
      <Label optional={optional}>{label}</Label>
      {hint ? <span className="mt-1 block text-sm text-muted-foreground">{hint}</span> : null}
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={
          "mt-2 min-h-12 w-full rounded-2xl border-2 bg-background px-4 py-3 text-base outline-none focus:border-brand " +
          (error ? "border-destructive" : "border-input")
        }
        {...input}
      />
      <ErrorText>{error}</ErrorText>
    </label>
  );
}

function ChoiceQ({
  id,
  label,
  options,
  value,
  onChange,
  error,
}: {
  id: string;
  label: string;
  options: readonly string[];
  value: string;
  onChange: (v: string) => void;
  error?: string | undefined;
}) {
  return (
    <div id={`q-${id}`} role="radiogroup" aria-label={label}>
      <Label>{label}</Label>
      <div className={"mt-3 grid gap-2 " + (options.length > 2 ? "sm:grid-cols-2" : "grid-cols-2")}>
        {options.map((o) => {
          const on = value === o;
          return (
            <button
              key={o}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(o)}
              className={
                "flex min-h-12 items-center gap-2 rounded-2xl border-2 px-4 py-3 text-left font-semibold transition " +
                (on
                  ? "border-brand bg-tint text-navy"
                  : "border-border bg-background text-foreground hover:border-brand/50")
              }
            >
              <span
                className={
                  "grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 " +
                  (on ? "border-brand" : "border-border")
                }
              >
                {on ? <span className="h-2.5 w-2.5 rounded-full bg-brand" /> : null}
              </span>
              {o}
            </button>
          );
        })}
      </div>
      <ErrorText>{error}</ErrorText>
    </div>
  );
}
