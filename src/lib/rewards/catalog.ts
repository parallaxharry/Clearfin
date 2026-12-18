import { getCatalogDisplayMap } from "@/lib/cardDetail";
import { loadRewardCards } from "./files";

// Match search's availability policy if a catalogue row is missing.
// Keep store exclusions, caps and fees together in the reviewed rule files.
export async function getRewardCards() {
  const map = await getCatalogDisplayMap();
  return loadRewardCards().filter((card) => map[card.id]?.isActive !== false);
}
