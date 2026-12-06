/**
 * Browser-side Meta Pixel helpers.
 *
 * Every conversion generates ONE event id that is sent to both the Pixel
 * (`eventID`) and the Conversions API (`event_id`) so Meta can deduplicate.
 * No access token ever exists in this file — CAPI calls go through the
 * `trackMetaEvent` server function.
 */
import { ensureMetaPixel } from "./meta-pixel-loader";
import { trackMetaEvent } from "./meta.functions";


export type MetaEventName =
  | "PageView"
  | "ViewContent"
  | "InitiateCheckout"
  | "Lead"
  | "Contact"
  | "SubmitApplication"
  | "AddPaymentInfo"
  | "CompleteRegistration"
  | "Purchase";

/**
 * Meta health-data compliance: this site is about a medical condition, so no
 * personal identifiers (email, phone, name, city, external id) are ever sent
 * to Meta. Only the Meta-owned browser identifiers (_fbp/_fbc) are forwarded.
 */
type Fbq = ((...args: unknown[]) => void) & { queue?: unknown[]; loaded?: boolean };

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

const DEDUPE_PREFIX = "tdc_meta_evt:";
const inFlightEvents = new Map<string, Promise<{ sent: boolean; eventId?: string }>>();

function randomId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID().replace(/-/g, "").slice(0, 16);
  }
  return Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
}

export function createEventId(eventName: MetaEventName, suffix?: string): string {
  const base = eventName.toLowerCase();
  return `${base}_${suffix ? `${suffix}_` : ""}${randomId()}`;
}

function readCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]*)`));
  return match?.[1] ? decodeURIComponent(match[1]) : undefined;
}

/** Meta browser id cookie. */
export function getFbp(): string | undefined {
  return readCookie("_fbp");
}

/**
 * fbevents.js writes _fbp a tick after it loads. Waiting for it means the
 * server event carries the same browser identifier as the pixel event, which
 * is what Meta uses for match quality and deduplication.
 */
async function waitForFbp(maxMs = 1500): Promise<void> {
  const started = Date.now();
  while (!getFbp() && Date.now() - started < maxMs) {
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
}


/**
 * Meta click id. Uses the existing _fbc cookie when present; otherwise builds
 * one from an fbclid in the URL (never overwriting a valid existing value).
 */
export function getFbc(): string | undefined {
  const existing = readCookie("_fbc");
  if (existing) return existing;
  if (typeof window === "undefined") return undefined;
  const fbclid = new URLSearchParams(window.location.search).get("fbclid");
  if (!fbclid) return undefined;
  const value = `fb.1.${Date.now()}.${fbclid}`;
  try {
    document.cookie = `_fbc=${encodeURIComponent(value)}; path=/; max-age=${60 * 60 * 24 * 90}; SameSite=Lax`;
  } catch {
    /* cookie write is best-effort */
  }
  return value;
}

/** Persistent, cross-refresh guard so the same conversion is never sent twice. */
export function hasSentEvent(key: string): boolean {
  if (typeof window === "undefined") return true;
  try {
    return window.localStorage.getItem(DEDUPE_PREFIX + key) !== null;
  } catch {
    return false;
  }
}

export function markEventSent(key: string, eventId: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(DEDUPE_PREFIX + key, eventId);
  } catch {
    /* storage unavailable — ignore */
  }
}

/** Session-scoped guard: one send per browsing session (page-view style events). */
export function hasSentSessionEvent(key: string): boolean {
  if (typeof window === "undefined") return true;
  try {
    return window.sessionStorage.getItem(DEDUPE_PREFIX + key) !== null;
  } catch {
    return false;
  }
}

export function markSessionEventSent(key: string, eventId: string): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(DEDUPE_PREFIX + key, eventId);
  } catch {
    /* storage unavailable — ignore */
  }
}

export type TrackOptions = {
  /** Idempotency key, e.g. `purchase:<registrationId>`. Prevents repeat sends. */
  dedupeKey?: string;
  /** Session-scoped idempotency key (sessionStorage) for ViewContent-style events. */
  sessionKey?: string;
  /** Suffix used inside the generated event id (usually the registration id). */
  eventIdSuffix?: string;
  registrationId?: string;
  checkoutToken?: string | undefined;
  value?: number;
  currency?: string;
};

/**
 * Fires one conversion through both the Pixel and the Conversions API using a
 * single shared event id. Never throws — tracking must not break the funnel.
 */
export function trackMetaConversion(
  eventName: MetaEventName,
  options: TrackOptions = {},
): Promise<{ sent: boolean; eventId?: string }> {
  const key = options.dedupeKey ?? options.sessionKey;
  const lockKey = key ? `${eventName}:${key}` : undefined;
  const pending = lockKey ? inFlightEvents.get(lockKey) : undefined;
  if (pending) return pending;
  const dispatch = dispatchMetaConversion(eventName, options);
  if (lockKey) {
    inFlightEvents.set(lockKey, dispatch);
    void dispatch.finally(() => inFlightEvents.delete(lockKey));
  }
  return dispatch;
}

async function dispatchMetaConversion(
  eventName: MetaEventName,
  options: TrackOptions = {},
): Promise<{ sent: boolean; eventId?: string }> {
  if (typeof window === "undefined") return { sent: false };

  const dedupeKey = options.dedupeKey;
  if (dedupeKey && hasSentEvent(dedupeKey)) return { sent: false };
  const sessionKey = options.sessionKey;
  if (sessionKey && hasSentSessionEvent(sessionKey)) return { sent: false };

  // With a dedupe key the id is deterministic, so even a different browser or
  // cleared storage cannot produce a second countable conversion in Meta.
  const eventId = options.registrationId
    ? `${eventName.toLowerCase()}_${options.registrationId}`
    : createEventId(eventName, options.eventIdSuffix);

  const eventTime = Math.floor(Date.now() / 1000);
  const eventSourceUrl = window.location.href;

  const customData: Record<string, unknown> = {};
  if (options.value !== undefined) {
    customData['value'] = options.value;
    customData['currency'] = options.currency ?? "PKR";
  }

  // The pixel script loads asynchronously. Awaiting it here is what guarantees
  // the BROWSER copy of the event actually reaches Meta (previously a fast
  // submit could call window.fbq before it existed, leaving CAPI-only events).
  try {
    const pixelId = await ensureMetaPixel();
    if (!pixelId || !window.fbq) return { sent: false };
    window.fbq("track", eventName, customData, { eventID: eventId });
    // Only persist the guard after the browser event is actually queued.
    if (dedupeKey) markEventSent(dedupeKey, eventId);
    if (sessionKey) markSessionEventSent(sessionKey, eventId);
  } catch (error) {
    console.warn("[meta-pixel] browser event failed", error);
    return { sent: false };
  }
  // CAPI delivery continues independently; navigation only waits for the Pixel.
  void (async () => {
    await waitForFbp();
    try {

    await trackMetaEvent({
      data: {
        eventName,
        eventId,
        eventSourceUrl,
        eventTime,
        ...(options.registrationId ? { registrationId: options.registrationId } : {}),
        ...(options.checkoutToken ? { checkoutToken: options.checkoutToken } : {}),
        userData: {
          ...(getFbp() ? { fbp: getFbp() } : {}),
          ...(getFbc() ? { fbc: getFbc() } : {}),
        },
      },
    });
  } catch (error) {
    // CAPI problems must never surface to the visitor.
      console.warn("[meta-capi] client dispatch failed", error);
    }
  })();

  return { sent: true, eventId };
}

/**
 * Fires a Pixel-only custom event (e.g. fbq('trackCustom', ...)). Browser-only,
 * never throws, and safely no-ops when the pixel is blocked or not loaded yet.
 */
export async function trackFBCustom(eventName: string): Promise<void> {
  if (typeof window === "undefined") return;
  try {
    await ensureMetaPixel();
    window.fbq?.("trackCustom", eventName);
  } catch (error) {
    console.warn("[meta-pixel] custom event failed", error);
  }
}

export async function trackFBCustomOnce(
  eventName: string,
  guardKey: string,
  scope: "session" | "persistent" = "session",
  customData?: Record<string, unknown>,
): Promise<void> {
  if (typeof window === "undefined") return;
  const alreadySent = scope === "session" ? hasSentSessionEvent(guardKey) :
hasSentEvent(guardKey);
  if (alreadySent) return;
  try {
    await ensureMetaPixel();
    if (!window.fbq) return;
    window.fbq("trackCustom", eventName, customData);
    if (scope === "session") markSessionEventSent(guardKey, eventName);
    else markEventSent(guardKey, eventName);
  } catch (error) {
    console.warn("[meta-pixel] custom event failed", error);
  }
}

/** Stores the just-completed registration so the thank-you page can use it. */
const PENDING_KEY = "tdc_last_registration";

export type PendingRegistration = {
  id: string;
  /** True only when this browser actually completed a successful submission. */
  submitted?: boolean;
  token?: string;
};

export function storePendingRegistration(value: PendingRegistration): void {
  const raw = JSON.stringify(value);
  // Kept in both stores so a refresh or a reopened tab on the same device can
  // still prove (with the private checkout token) that this visitor submitted.
  try {
    window.sessionStorage.setItem(PENDING_KEY, raw);
  } catch {
    /* ignore */
  }
  try {
    window.localStorage.setItem(PENDING_KEY, raw);
  } catch {
    /* ignore */
  }
}

export function readPendingRegistration(): PendingRegistration | null {
  for (const store of ["sessionStorage", "localStorage"] as const) {
    try {
      const raw = window[store].getItem(PENDING_KEY);
      if (raw) return JSON.parse(raw) as PendingRegistration;
    } catch {
      /* try the next store */
    }
  }
  return null;
}
