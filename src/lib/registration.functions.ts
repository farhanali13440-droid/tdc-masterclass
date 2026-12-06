import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const BASE_PRICE = 499;

/**
 * Built-in fixed-price coupons (no database row needed). Keep in sync with the
 * sales-page discount popup (src/components/tdc/discount-popup.tsx).
 */
const FIXED_PRICE_COUPONS: Record<string, number> = {
  TDC280: 280,
};

const leadSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  whatsapp: z.string().trim().min(10).max(20).regex(/^[0-9+\-\s()]+$/),
  email: z.string().trim().email().max(255),
  // City and learning goal are no longer asked on checkout; kept optional for older clients.
  city: z.string().trim().max(80).optional().default(""),
  learningGoal: z.string().trim().max(500).nullable().optional().default(null),
  couponCode: z.string().trim().max(40).nullable().optional(),
});

async function requireAdmin(context: { claims?: Record<string, unknown> }) {
  const claims = context.claims ?? {};
  const appMetadata = (claims['app_metadata'] ?? {}) as Record<string, unknown>;
  if (appMetadata['role'] !== "admin") throw new Error("Forbidden");
}

/**
 * Single server-side source of truth for coupon pricing. The browser never
 * decides the payable amount — it only displays what this returns.
 */
async function priceWithCoupon(rawCode: string | null | undefined) {
  const code = rawCode?.trim().toUpperCase();
  const base = BASE_PRICE;
  if (!code) return { code: null, discountPercent: 0, discount: 0, total: base, base };

  const fixedTotal = FIXED_PRICE_COUPONS[code];
  if (fixedTotal !== undefined) {
    const discount = Math.max(0, base - fixedTotal);
    return {
      code,
      discountPercent: Math.round((discount / base) * 100),
      discount,
      total: Math.min(base, fixedTotal),
      base,
    };
  }

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: coupon } = await supabaseAdmin
    .from("coupons")
    .select("code, discount_percent, expires_at, active")
    .eq("code", code)
    .maybeSingle();

  if (!coupon || !coupon.active) throw new Error("This coupon code is not valid.");
  if (coupon.expires_at && new Date(coupon.expires_at).getTime() < Date.now()) {
    throw new Error("This coupon code has expired.");
  }
  const discount = Math.round((base * coupon.discount_percent) / 100);
  return {
    code: coupon.code,
    discountPercent: coupon.discount_percent,
    discount,
    total: Math.max(0, base - discount),
    base,
  };
}

/** Public check used by the "Apply Coupon" button. */
export const validateCoupon = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ code: z.string().trim().min(1).max(40) }).parse(input))
  .handler(async ({ data }) => {
    try {
      const priced = await priceWithCoupon(data.code);
      return { valid: true as const, ...priced };
    } catch (error) {
      return {
        valid: false as const,
        message: error instanceof Error ? error.message : "This coupon code is not valid.",
      };
    }
  });

export const createCheckoutLead = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => leadSchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const priced = await priceWithCoupon(data.couponCode ?? null);
    const id = crypto.randomUUID();
    const checkoutToken = crypto.randomUUID();
    const { error } = await supabaseAdmin.from("masterclass_registrations").insert({
      id,
      full_name: data.fullName,
      whatsapp: data.whatsapp,
      email: data.email,
      city: data.city,
      learning_goal: data.learningGoal,
      amount_pkr: priced.total,
      original_amount_pkr: priced.base,
      discount_amount_pkr: priced.discount,
      coupon_code: priced.code,
      payment_proof_path: "",
      status: "Opted In",
      lead_status: "Checkout Started",
      payment_status: "Payment Pending",
      registration_status: "Opted In",
      checkout_token: checkoutToken,
    });
    if (error) throw new Error("Unable to save your details. Please try again.");
    // GHL CRM: the lead now exists in Supabase, so it is safe to send. Server-only,
    // idempotent per registration id, time-boxed, and never throws into checkout.
    try {
      const { syncLeadToGhl } = await import("./ghl.server");
      await syncLeadToGhl(id);
    } catch (crmError) {
      console.error(
        "[ghl] lead sync could not start",
        crmError instanceof Error ? crmError.message : crmError,
      );
    }
    return { id, checkoutToken, amountPkr: priced.total, discountPkr: priced.discount, couponCode: priced.code };
  });


/** Issues a one-time upload URL inside the registration's own folder, only for its checkout token holder. */
export const createProofUploadUrl = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) =>
    z.object({
      registrationId: z.string().uuid(),
      checkoutToken: z.string().uuid(),
      ext: z.enum(["jpg", "jpeg", "png", "pdf"]),
    }).parse(input),
  )
  .handler(async ({ data }) => {
    const { getOwnedRegistration } = await import("./registration-token.server");
    if (!(await getOwnedRegistration(data.registrationId, data.checkoutToken))) {
      throw new Error("This checkout session is no longer valid. Please start again.");
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const path = data.registrationId + "/" + crypto.randomUUID() + "." + data.ext;
    const { data: signed, error } = await supabaseAdmin.storage.from("payment-proofs").createSignedUploadUrl(path);
    if (error || !signed) throw new Error("Unable to prepare the upload. Please try again.");
    return { path: signed.path, token: signed.token };
  });

export const submitPaymentProof = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) =>
    z.object({
      registrationId: z.string().uuid(),
      checkoutToken: z.string().uuid(),
      paymentProofPath: z.string().max(500),
    }).parse(input),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: registration, error: lookupError } = await supabaseAdmin
      .from("masterclass_registrations")
      .select("id, checkout_token, amount_pkr, payment_submitted_at")
      .eq("id", data.registrationId)
      .maybeSingle();
    if (lookupError || !registration || registration.checkout_token !== data.checkoutToken) {
      throw new Error("This checkout session is no longer valid. Please start again.");
    }
    // A fully discounted (free) registration needs no payment screenshot.
    const isFree = registration.amount_pkr === 0;
    if (!isFree && !data.paymentProofPath.startsWith(data.registrationId + "/")) {
      throw new Error("Invalid payment proof.");
    }
    const { error } = await supabaseAdmin.from("masterclass_registrations").update({
      payment_proof_path: data.paymentProofPath,
      payment_submitted_at: new Date().toISOString(),
      payment_status: isFree ? "Free (100% Coupon)" : "Payment Submitted",
      registration_status: isFree ? "Confirmed" : "Payment Pending",
      lead_status: isFree ? "Free Registration" : "Payment Submitted",
      status: isFree ? "Free Registration" : "Payment Submitted",
    }).eq("id", data.registrationId);
    if (error) throw new Error("Unable to submit your payment proof. Please try again.");
    // GHL CRM: payment proof (or free registration) is saved, so notify GHL once
    // per registration id. Never throws into the registration flow.
    try {
      const { syncPaymentSubmittedToGhl } = await import("./ghl.server");
      await syncPaymentSubmittedToGhl(data.registrationId, {
        previouslySubmitted: Boolean(registration.payment_submitted_at),
      });
    } catch (crmError) {
      console.error(
        "[ghl] payment sync could not start",
        crmError instanceof Error ? crmError.message : crmError,
      );
    }
    // Meta Purchase is reported once per PERSON: a repeat screenshot from the
    // same WhatsApp number / email on a newer registration is saved but not counted.
    let countPurchase = true;
    try {
      const { isRepeatPaidRegistration } = await import("./registration-token.server");
      const { data: saved } = await supabaseAdmin
        .from("masterclass_registrations")
        .select("id, whatsapp, email, payment_submitted_at")
        .eq("id", data.registrationId)
        .maybeSingle();
      if (saved) countPurchase = !(await isRepeatPaidRegistration(saved));
    } catch (dupError) {
      console.error("[meta] repeat-purchase check failed", dupError instanceof Error ? dupError.message : dupError);
    }
    return { ok: true, countPurchase, amountPkr: registration.amount_pkr };
  });

/**
 * Thank-you page gate: only the browser that holds this registration's checkout
 * token, AND whose payment screenshot (or free registration) is saved, may see it.
 */
export const getThankYouAccess = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) =>
    z.object({ registrationId: z.string().uuid(), checkoutToken: z.string().uuid() }).parse(input),
  )
  .handler(async ({ data }) => {
    try {
      const { getOwnedRegistration } = await import("./registration-token.server");
      const owned = await getOwnedRegistration(data.registrationId, data.checkoutToken);
      return { allowed: Boolean(owned?.payment_submitted_at) };
    } catch {
      return { allowed: false };
    }
  });

export const listAdminRegistrations = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ query: z.string().max(100).optional() }).parse(input))
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    let query = supabaseAdmin.from("masterclass_registrations")
      .select("id, full_name, whatsapp, email, city, age, has_diabetes, diabetes_type, learning_goal, lead_status, payment_status, registration_status, created_at, payment_submitted_at, payment_proof_path, amount_pkr")
      .order("created_at", { ascending: false })
      .limit(500);
    if (data.query?.trim()) {
      const value = data.query.trim().replace(/[,%()]/g, "");
      query = query.or("full_name.ilike.%"+value+"%,whatsapp.ilike.%"+value+"%,email.ilike.%"+value+"%");
    }
    const { data: rows, error } = await query;
    if (error) throw new Error("Unable to load registrations.");
    const result = await Promise.all((rows ?? []).map(async (row) => {
      // Legacy registrations may have a screenshot without their status column
      // being updated. A submitted proof is the authoritative payment signal.
      const hasProof = Boolean(row.payment_proof_path?.trim());
      const payment_status = hasProof ? "Payment Submitted" : (row.payment_status || "Payment Pending");
      const normalized = { ...row, payment_status };
      if (!hasProof) return { ...normalized, proofUrl: null };
      const { data: signed } = await supabaseAdmin.storage.from("payment-proofs").createSignedUrl(row.payment_proof_path, 60);
      return { ...normalized, proofUrl: signed?.signedUrl ?? null };
    }));
    return result;
  });
