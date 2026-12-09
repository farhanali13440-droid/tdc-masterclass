import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/** Answer options shared by the giveaway page, the server and the admin view. */
export const GIVEAWAY_CAMPAIGN = "tdc-90-day-program";

/** Winner announcement: Sunday 20 December 2026, 6:00 PM PKT (13:00 UTC). Applications close then. */
export const ANNOUNCE_AT_MS = Date.UTC(2026, 11, 20, 13, 0, 0);

export const DIABETES_TYPES = [
  "Type 2",
  "Type 1",
  "Pre-diabetes (borderline)",
  "Pata nahi",
] as const;
export const DIABETES_DURATIONS = [
  "1 saal se kam",
  "1 se 5 saal",
  "5 se 10 saal",
  "10 saal se zyada",
] as const;
export const MEDICATIONS = [
  "Koi dawai nahi",
  "Sirf goliyan",
  "Sirf insulin",
  "Goliyan aur insulin dono",
] as const;
export const CHALLENGES = [
  "Khana / diet control nahi hota",
  "Exercise nahi kar pata/pati",
  "Dawai ke bawajood sugar high rehti hai",
  "Wazan zyada hai",
  "Thakan aur kamzori",
  "Sahi rehnumai (guidance) nahi milti",
] as const;
export const HBA1C_OPTIONS = [
  "7 se kam",
  "7 se 8",
  "8 se 10",
  "10 se zyada",
  "Yaad nahi / kabhi test nahi karwaya",
] as const;
export const COMMITMENTS = [
  "Haan, main 90 din poori tarah follow karunga/karungi",
  "Koshish karunga/karungi",
] as const;
export const JOIN_ANSWERS = ["Haan, zaroor", "Shayad", "Nahi"] as const;

/** Pakistani mobile numbers in any common format → 923XXXXXXXXX. */
export function normalizePkWhatsapp(raw: string): string | null {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("0092")) d = d.slice(2);
  if (d.startsWith("03") && d.length === 11) d = "92" + d.slice(1);
  if (d.startsWith("3") && d.length === 10) d = "92" + d;
  if (/^923\d{9}$/.test(d)) return d;
  // Overseas Pakistanis: accept any plausible international number.
  if (d.length >= 10 && d.length <= 15 && !d.startsWith("0")) return d;
  return null;
}

const applicationSchema = z.object({
  fullName: z.string().trim().min(2).max(80),
  whatsapp: z.string().trim().min(7).max(25),
  city: z.string().trim().min(2).max(60),
  age: z.number().int().min(10).max(100),
  gender: z.enum(["Mard", "Aurat"]),
  diabetesType: z.enum(DIABETES_TYPES),
  diabetesDuration: z.enum(DIABETES_DURATIONS),
  medication: z.enum(MEDICATIONS),
  hba1c: z.enum(HBA1C_OPTIONS),
  lastSugarReading: z.string().trim().max(80).optional(),
  biggestChallenges: z.array(z.enum(CHALLENGES)).min(1).max(CHALLENGES.length),
  commitment: z.enum(COMMITMENTS),
  whySelectYou: z.string().trim().min(20).max(1500),
  joinIfNotWinner: z.enum(JOIN_ANSWERS),
  consent: z.literal(true),
  sourceUrl: z.string().max(1000).optional(),
  utm: z.record(z.string(), z.string().max(200)).optional(),
});

export type GiveawayApplicationInput = z.infer<typeof applicationSchema>;

export const submitGiveawayApplication = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => applicationSchema.parse(input))
  .handler(async ({ data }) => {
    if (Date.now() >= ANNOUNCE_AT_MS) return { ok: false as const, reason: "closed" as const };
    const normalized = normalizePkWhatsapp(data.whatsapp);
    if (!normalized) return { ok: false as const, reason: "invalid_whatsapp" as const };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("giveaway_applications").insert({
      campaign: GIVEAWAY_CAMPAIGN,
      full_name: data.fullName,
      whatsapp: data.whatsapp,
      whatsapp_normalized: normalized,
      city: data.city,
      age: data.age,
      gender: data.gender,
      diabetes_type: data.diabetesType,
      diabetes_duration: data.diabetesDuration,
      medication: data.medication,
      hba1c: data.hba1c,
      last_sugar_reading: data.lastSugarReading?.trim() || null,
      biggest_challenges: data.biggestChallenges,
      commitment: data.commitment,
      why_select_you: data.whySelectYou,
      join_if_not_winner: data.joinIfNotWinner,
      consent: true,
      source_url: data.sourceUrl ?? null,
      utm: data.utm && Object.keys(data.utm).length ? data.utm : null,
    });
    if (error) {
      // 23505 = unique violation: this WhatsApp number already applied.
      if (error.code === "23505") return { ok: false as const, reason: "duplicate" as const };
      console.error("[giveaway] insert failed", error.message);
      return { ok: false as const, reason: "error" as const };
    }
    return { ok: true as const };
  });

export const listGiveawayApplications = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const claims = (context as { claims?: Record<string, unknown> }).claims ?? {};
    const appMetadata = (claims["app_metadata"] ?? {}) as Record<string, unknown>;
    if (appMetadata["role"] !== "admin") throw new Error("Forbidden");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("giveaway_applications")
      .select("*")
      .eq("campaign", GIVEAWAY_CAMPAIGN)
      .order("created_at", { ascending: false })
      .limit(5000);
    if (error) throw new Error("Unable to load giveaway applications.");
    return data ?? [];
  });
