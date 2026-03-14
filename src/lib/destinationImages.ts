/**
 * Maps destination IDs to image filenames in /destinations/.
 * Images are stored in public/destinations/
 */
export const DESTINATION_IMAGES: Record<string, string> = {
  "al-alam-palace": "alalampalace.jpg",
  "sultan-qaboos-mosque": "sultan qaboos mosq.jpg",
  "mutrah-souq": "mutrah souq.jpg",
  "nizwa-fort": "nizwa fort.jpeg",
  "jebel-akhdar": "jebel akhdar.jpg",
  "bahla-fort": "bahla fort.jpg",
  "al-hoota-cave": "alhoota cave.jpg",
  "wadi-shab": "Oman-Wadi-Shab.jpg",
  "bimmah-sinkhole": "bimmah sinkhole.webp",
  "wahiba-sands": "wahiba-sands.jpg",
  "ras-al-jinz": "ras al jinz.png",
  "al-baleed-park": "albaleed park.jpg",
  "salalah-khareef": "wadi-darbat-02.webp",
  "wadi-darbat": "wadi-darbat-02.webp",
  "qurum-beach": "qurum-beach.jpg",
  "omani-heritage-gallery": "bait alzubair.jpg",
  "muscat-gate": "muscat gate.jpg",
  "nizwa-souq": "nizwa souq.jpg",
  "royal-opera-house": "royal opera house.jpg",
  "birkat-almouz": "birkat almouz.jpg",
  "wadi-tiwi": "wadi tiwi.jpg",
  "sur": "sur.jpg",
};

export function getDestinationImageUrl(destinationId: string): string {
  const filename = DESTINATION_IMAGES[destinationId];
  if (filename) {
    return `/destinations/${encodeURIComponent(filename)}`;
  }
  return "";
}
