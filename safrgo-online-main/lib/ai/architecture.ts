export type AiJobType = "concierge" | "itinerary" | "recommendation"

export interface ConciergeRequest {
  locale?: string
  destination?: string
  budget?: string
  duration?: string
  travelers?: number
  interests?: string[]
  message: string
}

export interface ItineraryRequest {
  locale?: string
  destination: string
  days: number
  budget?: string
  travelers?: number
  pace?: "relaxed" | "balanced" | "fast"
  interests?: string[]
}

export interface AiJob<TPayload extends Record<string, unknown> = Record<string, unknown>> {
  id: string
  type: AiJobType
  status: "queued"
  created_at: string
  payload: TPayload
}

export interface EmbeddingDocument {
  id: string
  type: "offer" | "agency" | "destination" | "conversation"
  content: string
  metadata: Record<string, string | number | boolean | null>
}

function createJobId(type: AiJobType) {
  return `${type}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
}

export function buildAiJob<TPayload extends Record<string, unknown>>(
  type: AiJobType,
  payload: TPayload,
): AiJob<TPayload> {
  return {
    id: createJobId(type),
    type,
    status: "queued",
    created_at: new Date().toISOString(),
    payload,
  }
}

export function createEmbeddingDocument(
  type: EmbeddingDocument["type"],
  content: string,
  metadata: EmbeddingDocument["metadata"] = {},
): EmbeddingDocument {
  return {
    id: `${type}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
    type,
    content,
    metadata,
  }
}

export function buildConciergePrompt(input: ConciergeRequest) {
  const parts = [
    input.locale ? `Locale: ${input.locale}` : null,
    input.destination ? `Destination: ${input.destination}` : null,
    input.budget ? `Budget: ${input.budget}` : null,
    input.duration ? `Duration: ${input.duration}` : null,
    input.travelers ? `Travelers: ${input.travelers}` : null,
    input.interests?.length ? `Interests: ${input.interests.join(", ")}` : null,
    `Request: ${input.message}`,
  ].filter(Boolean)

  return parts.join("\n")
}

export function buildItineraryFrame(input: ItineraryRequest) {
  return {
    destination: input.destination,
    days: input.days,
    pace: input.pace || "balanced",
    budget: input.budget || "flexible",
    interests: input.interests || [],
    milestones: Array.from({ length: input.days }, (_, index) => ({
      day: index + 1,
      title: `Day ${index + 1}`,
      activities: [] as string[],
    })),
  }
}

