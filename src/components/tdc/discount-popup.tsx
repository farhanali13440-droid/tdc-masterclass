import { useNavigate } from "@tanstack/react-router";
import { Check, Clock3, Copy, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { trackInitiateCheckout } from "@/components/tdc/brand";
import { EVENT_CURRENCY, EVENT_PRICE } from "@/components/tdc/event";

/** Popup coupon. The payable amount is enforced server-side in registration.functions.ts. */
export const POPUP_COUPON_CODE = "TDC280";
export const POPUP_COUPON_PRICE = 280;
const COUPON_WINDOW_MS = 15 * 60 * 1000;
const EXPIRY_KEY = "tdc_popup_coupon_expires_at";
const SHOWN_KEY = "tdc_popup_coupon_shown";
const MOBILE_DELAY_MS = 25_000;

function readExpiry(): number | null {
  try {
    const raw = window.localStorage.getItem(EXPIRY_KEY);
    const value = raw ? Number(raw) : NaN;
    return Number.isFinite(value) ? value : null;
  } catch {
    return null;
  }
}

/** Returns the popup coupon code while its 15-minute window is still open, else null. */
export function getActivePopupCoupon(): { code: string; expiresAt: number } | null {
  if (typeof window === "undefined") return null;
  const expiresAt = readExpiry();
  if (!expiresAt || expiresAt <= Date.now()) return null;
  return { code: POPUP_COUPON_CODE, expiresAt };
}

export function formatRemaining(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/** Ticking "mm:ss" countdown to a timestamp. */
export function useRemaining(expiresAt: number | null): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!expiresAt) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [expiresAt]);
  return expiresAt ? Math.max(0, expiresAt - now) : 0;
}

export function DiscountPopup() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [expiresAt, setExpiresAt] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const remaining = useRemaining(expiresAt);

  const show = useCallback(() => {
    try {
      if (window.sessionStorage.getItem(SHOWN_KEY)) return;
      const existing = readExpiry();
      // Offer already used up on an earlier visit: never show it again.
      if (existing && existing <= Date.now()) return;
      const expiry = existing ?? Date.now() + COUPON_WINDOW_MS;
      window.localStorage.setItem(EXPIRY_KEY, String(expiry));
      window.sessionStorage.setItem(SHOWN_KEY, "1");
      setExpiresAt(expiry);
      setOpen(true);
    } catch {
      /* storage blocked: skip the popup rather than show a broken timer */
    }
  }, []);

  useEffect(() => {
    // Desktop: exit intent (cursor leaves through the top of the window).
    const onMouseOut = (e: MouseEvent) => {
      if (!e.relatedTarget && e.clientY <= 0) show();
    };
    document.addEventListener("mouseout", onMouseOut);
    // Touch devices have no exit intent, so show after a short read instead.
    const isTouch = window.matchMedia("(hover: none)").matches;
    const timer = isTouch ? window.setTimeout(show, MOBILE_DELAY_MS) : undefined;
    return () => {
      document.removeEventListener("mouseout", onMouseOut);
      if (timer) window.clearTimeout(timer);
    };
  }, [show]);

  useEffect(() => {
    if (open && expiresAt && remaining <= 0) setOpen(false);
  }, [open, expiresAt, remaining]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(POPUP_COUPON_CODE);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      /* ignore */
    }
  };

  const enroll = async () => {
    await Promise.race([
      trackInitiateCheckout(),
      new Promise<void>((resolve) => window.setTimeout(resolve, 2000)),
    ]);
    setOpen(false);
    await navigate({ to: "/checkout" });
  };

  const savings = EVENT_PRICE - POPUP_COUPON_PRICE;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-navy/70 p-4 backdrop-blur-sm"
      onClick={() => setOpen(false)}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="tdc-popup-title"
        className="relative w-full max-w-md overflow-hidden rounded-3xl bg-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 bg-brand-gradient px-6 py-5 text-primary-foreground">
          <h2 id="tdc-popup-title" className="text-xl font-extrabold sm:text-2xl">
            Wait! Here's Rs. {savings} OFF 🎁
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={() => setOpen(false)}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/20 hover:bg-white/30"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          <p className="text-base text-muted-foreground">
            Use this coupon code to join the Diabetes Control Masterclass for just{" "}
            <span className="rounded-md bg-tint px-2 py-0.5 font-bold text-brand">
              {EVENT_CURRENCY} {POPUP_COUPON_PRICE}
            </span>{" "}
            instead of {EVENT_CURRENCY} {EVENT_PRICE}.
          </p>

          <div className="rounded-2xl border-2 border-dashed border-brand/50 bg-tint p-4 text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              Your coupon code
            </p>
            <div className="mt-2 flex items-center justify-center gap-3">
              <span className="text-3xl font-extrabold tracking-[0.2em] text-navy">
                {POPUP_COUPON_CODE}
              </span>
              <button
                type="button"
                onClick={copy}
                className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-bold text-navy"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-background p-5 text-center">
            <p className="flex items-baseline justify-center gap-3">
              <span className="text-lg font-bold text-emerald-600">{EVENT_CURRENCY}</span>
              <span className="text-5xl font-extrabold text-emerald-600">{POPUP_COUPON_PRICE}</span>
              <span className="text-lg font-bold text-muted-foreground line-through">
                {EVENT_CURRENCY} {EVENT_PRICE}
              </span>
            </p>
            <p className="mt-3 flex items-center justify-center gap-2 font-bold text-red-600">
              <Clock3 className="h-4 w-4" />
              Code expires in{" "}
              <span className="text-xl tabular-nums">{formatRemaining(remaining)}</span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => void enroll()}
            className="inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-2xl bg-brand-gradient px-6 py-4 text-lg font-bold text-primary-foreground shadow-card"
          >
            👉 Apply Code &amp; Enroll Now
          </button>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="block w-full text-center text-xs text-muted-foreground underline"
          >
            No thanks, I'll pay the full price
          </button>
        </div>
      </div>
    </div>
  );
}
