import type { Destination } from "@/types/destination";

let cachedDestinations: Destination[] | null = null;

export async function getDestinations(): Promise<Destination[]> {
  if (cachedDestinations) return cachedDestinations;
  const data = await import("@/data/destinations.json");
  cachedDestinations = data.default as Destination[];
  return cachedDestinations;
}

export async function getDestinationById(id: string): Promise<Destination | null> {
  const destinations = await getDestinations();
  return destinations.find((d) => d.id === id) ?? null;
}
