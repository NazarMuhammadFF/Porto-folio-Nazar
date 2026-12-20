"use client";

import { useEffect, useRef } from "react";
import { trackEvent } from "../../lib/analytics-client";

export function PageViewTracker({ path = "/" }: { path?: string }) {
  const sent = useRef(false);

  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    trackEvent({ eventType: "page_view", path });
  }, [path]);

  return null;
}
