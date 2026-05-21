export const SEED_ORIGIN = "seeded"

export type SeededEntityType = "agency" | "offer" | "conversation" | "message" | "review" | "profile"

export function isSeeded(entity: any): boolean {
  if (!entity) return false
  return Boolean(entity.is_seeded === true || entity.data_origin === SEED_ORIGIN)
}

export function seededInfluenceMultiplier(entity: any): number {
  return isSeeded(entity) ? 0.45 : 1.0
}

export function filterSeededEntities<T extends { id: string; is_seeded?: boolean; data_origin?: string | null }>(items: T[]) {
  return items.filter((item) => !isSeeded(item))
}

export function markAsSeeded<T extends object>(obj: T, origin: string = SEED_ORIGIN): T & { is_seeded: boolean; data_origin: string } {
  return Object.assign({}, obj, { is_seeded: true, data_origin: origin })
}
