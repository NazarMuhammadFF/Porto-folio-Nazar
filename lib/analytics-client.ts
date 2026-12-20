"use client";

import type { AnalyticsEventType } from "./analytics-shared";

export function trackEvent(input: {
  eventType: AnalyticsEventType;
  path?: string;
  target?: string;
}) {
  if (typeof window === "undefined") return;

  // Skip tracking inside admin live preview iframes so stats reflect real visitors.
  if (window.location.search.includes("_preview=")) return;
  if (window.location.pathname.startsWith("/admin")) return;

  const payload = JSON.stringify({
    eventType: input.eventType,
    path: input.path ?? window.location.pathname,
    target: input.target ?? "",
    referrer: document.referrer || "",
  });

  try {
    if (navigator.sendBeacon) {
      const blob = new Blob([payload], { type: "application/json" });
      if (navigator.sendBeacon("/api/analytics", blob)) return;
    }
    void fetch("/api/analytics", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: payload,
      keepalive: true,
    });
  } catch {
    // Analytics must never interrupt user navigation.
  }
}
