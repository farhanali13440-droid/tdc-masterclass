/** Returns the registration row only when the caller holds its checkout token. */
export async function getOwnedRegistration(registrationId: string, checkoutToken: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data } = await supabaseAdmin
    .from("masterclass_registrations")
    .select("id, checkout_token, amount_pkr, payment_submitted_at, whatsapp, email")
    .eq("id", registrationId)
    .maybeSingle();
  if (!data || !data.checkout_token || data.checkout_token !== checkoutToken) return null;
  return data;
}

/** Last 10 digits of a phone number, so "0300-1234567" and "+92 300 1234567" match. */
function phoneKey(value: string | null | undefined): string {
  const digits = (value ?? "").replace(/\D/g, "");
  return digits.length >= 10 ? digits.slice(-10) : digits;
}

/**
 * True when the same person (same WhatsApp number or email) already submitted a
 * payment screenshot on an EARLIER registration. Such a repeat submission is
 * still saved for the TDC team, but it must not be reported to Meta as a second
 * Purchase.
 */
export async function isRepeatPaidRegistration(registration: {
  id: string;
  whatsapp: string | null;
  email: string | null;
  payment_submitted_at: string | null;
}): Promise<boolean> {
  const phone = phoneKey(registration.whatsapp);
  const email = (registration.email ?? "").trim().toLowerCase();
  if (phone.length < 10 && !email) return false;

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const filters: string[] = [];
  // Values are reduced to digits / a validated email, and PostgREST special
  // characters are stripped, so they are safe inside the .or() expression.
  // A wildcard between every digit matches any spacing/dash format; the exact
  // comparison happens below in phoneKey().
  if (phone.length >= 10) filters.push(`whatsapp.ilike.*${phone.split("").join("*")}*`);
  if (email) filters.push(`email.ilike.${email.replace(/[,()%*]/g, "")}`);

  const { data, error } = await supabaseAdmin
    .from("masterclass_registrations")
    .select("id, whatsapp, email, payment_submitted_at")
    .neq("id", registration.id)
    .not("payment_submitted_at", "is", null)
    .or(filters.join(","))
    .limit(50);
  if (error || !data) return false;

  const ownTime = registration.payment_submitted_at
    ? new Date(registration.payment_submitted_at).getTime()
    : Date.now();

  return data.some((row) => {
    const samePerson =
      (phone.length >= 10 && phoneKey(row.whatsapp) === phone) ||
      (email !== "" && (row.email ?? "").trim().toLowerCase() === email);
    if (!samePerson || !row.payment_submitted_at) return false;
    const otherTime = new Date(row.payment_submitted_at).getTime();
    // The earliest submission is the one that counts; ties go to the lower id.
    return otherTime < ownTime || (otherTime === ownTime && row.id < registration.id);
  });
}
