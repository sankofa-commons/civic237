import { geographyData } from "@/lib/data";
import type {
  ElectionType,
  LegislativeConstituency,
  Municipality,
} from "@/types/elections";

export const BOUNDARY_STORAGE_KEY = "civic237_selected_boundary";

export interface SelectedBoundaryRef {
  type: ElectionType;
  id: string;
}

export type ResolvedBoundary =
  | { type: "legislative"; item: LegislativeConstituency }
  | { type: "municipal"; item: Municipality };

export function resolveBoundary(
  ref: SelectedBoundaryRef | null | undefined,
): ResolvedBoundary | null {
  if (!ref) return null;
  if (ref.type === "legislative") {
    const found = geographyData.constituencies.find((c) => c.id === ref.id);
    return found ? { type: "legislative", item: found } : null;
  }
  const found = geographyData.municipalities.find((m) => m.id === ref.id);
  return found ? { type: "municipal", item: found } : null;
}

export function loadSavedBoundary(): SelectedBoundaryRef | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(BOUNDARY_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SelectedBoundaryRef>;
    if (
      (parsed.type === "legislative" || parsed.type === "municipal") &&
      typeof parsed.id === "string"
    ) {
      return resolveBoundary({ type: parsed.type, id: parsed.id })
        ? { type: parsed.type, id: parsed.id }
        : null;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveBoundary(ref: SelectedBoundaryRef): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(BOUNDARY_STORAGE_KEY, JSON.stringify(ref));
  } catch {
    // Ignore storage failures in restricted browsing modes.
  }
}
