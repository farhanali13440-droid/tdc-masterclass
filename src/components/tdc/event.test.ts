import { expect, test } from "bun:test";

import { EVENT_TARGET_MS, EVENT_TIME, WHATSAPP_LINK } from "./event";

test("webinar starts on 20 December 2026 at 8 PM PKT", () => {
  expect(new Date(EVENT_TARGET_MS).toISOString()).toBe("2026-12-20T15:00:00.000Z");
  expect(new Date(EVENT_TARGET_MS).getUTCDay()).toBe(0);
  expect(EVENT_TIME).toBe("8:00 PM – 10:00 PM PKT");
});

test("WhatsApp enquiry uses the updated webinar date", () => {
  expect(new URL(WHATSAPP_LINK).searchParams.get("text")).toContain("20 December 2026");
});