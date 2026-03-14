"use client";

import { useEffect } from "react";
import { useSavedInterests } from "@/store/useSavedInterests";

/**
 * Hydrates persisted state (saved interests) on app load.
 * Must run on client to access IndexedDB.
 */
export function HydrationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const hydrate = useSavedInterests((s) => s.hydrate);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return <>{children}</>;
}
