"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { useSavedInterests } from "@/store/useSavedInterests";

type Props = {
  destinationId: string;
};

export function SaveInterestButton({ destinationId }: Props) {
  const t = useTranslations("Destinations");
  const { has, toggle, hydrate, hydrated } = useSavedInterests();

  useEffect(() => {
    if (!hydrated) hydrate();
  }, [hydrated, hydrate]);

  const saved = hydrated && has(destinationId);

  return (
    <button
      onClick={() => toggle(destinationId)}
      className={`rounded-full px-6 py-2.5 font-semibold transition ${
        saved
          ? "bg-oman-accent text-white shadow-lg shadow-oman-accent/25 hover:bg-oman-accent/90"
          : "border-2 border-oman-accent text-oman-accent hover:bg-oman-accent/10"
      }`}
    >
      {saved ? t("saved") : t("saveInterest")}
    </button>
  );
}
