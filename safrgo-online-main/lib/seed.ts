import { createAdminClient } from "@/lib/supabase/admin"

export const SEED_ORIGIN = "seeded"

export type SeededEntityType = "agency" | "offer" | "conversation" | "message" | "review" | "profile"

export function isSeeded(entity: any): boolean {
  if (!entity) return false
  return Boolean(entity.is_seeded === true || entity.data_origin === SEED_ORIGIN)
}

// Return a multiplier to reduce the influence of seeded data in ranking/trust calculations
export function seededInfluenceMultiplier(entity: any): number {
  return isSeeded(entity) ? 0.45 : 1.0
}

export function filterSeededEntities<T extends { id: string; is_seeded?: boolean; data_origin?: string | null }>(items: T[]) {
  return items.filter((item) => !isSeeded(item))
}

export async function getSeededEntityIds(entityType: SeededEntityType): Promise<Set<string>> {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from("seeded_entities")
    .select("entity_id")
    .eq("entity_type", entityType)

  if (error) {
    console.error(`Error fetching seeded entity ids for ${entityType}:`, error)
    return new Set()
  }

  return new Set((data || []).map((row: any) => row.entity_id))
}

export async function getSeededCount(entityType: SeededEntityType): Promise<number> {
  const ids = await getSeededEntityIds(entityType)
  return ids.size
}

// Utility to attach seeded metadata to payloads used for local mock/demo data
export function markAsSeeded<T extends object>(obj: T, origin: string = SEED_ORIGIN): T & { is_seeded: boolean; data_origin: string } {
  return Object.assign({}, obj, { is_seeded: true, data_origin: origin })
}
