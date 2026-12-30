"use client";

import { useEffect, useState } from "react";
import { PageSkeleton } from "@/components/ui/LoadingSkeleton";

export function NewYearIntroLoader() {
  const [visible, setVisible] = useState(true);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const leaveTimer = window.setTimeout(() => setLeaving(true), reduced ? 250 : 1250);
    const hideTimer = window.setTimeout(() => setVisible(false), reduced ? 350 : 1750);
    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div className={`bh-new-year-intro ${leaving ? "is-leaving" : ""}`}>
      <PageSkeleton />
    </div>
  );
}
