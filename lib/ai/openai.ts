import "server-only"

import { env } from "@/lib/env"
import { buildConciergeFallbackReply, buildConciergeSystemPrompt, normalizeConciergeLocale, type ConciergeLocale } from "@/lib/ai/concierge"

export interface AiConciergeInput {
  message: string
  locale?: string
  destination?: string
  budget?: string
  duration?: string
  travelers?: number
  interests?: string[]
  history?: Array<{ role: "assistant" | "user" | "system"; content: string }>
}

export interface AiConciergeResult {
  reply: string
  model: string
  locale: ConciergeLocale
  usedFallback: boolean
}

function getOpenAiConfig() {
  const apiKey = process.env.OPENAI_API_KEY || ""
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini"
  return { apiKey, model }
}

function buildUserPrompt(input: AiConciergeInput) {
  const parts = [
    input.destination ? `Destination: ${input.destination}` : null,
    input.budget ? `Budget: ${input.budget}` : null,
    input.duration ? `Duration: ${input.duration}` : null,
    typeof input.travelers === "number" ? `Travelers: ${input.travelers}` : null,
    input.interests?.length ? `Interests: ${input.interests.join(", ")}` : null,
    `User request: ${input.message}`,
  ].filter(Boolean)

  return parts.join("\n")
}

function buildMessages(input: AiConciergeInput) {
  const system = buildConciergeSystemPrompt(input.locale)
  const locale = normalizeConciergeLocale(input.locale)
  const history = Array.isArray(input.history) ? input.history.slice(-8) : []

  return [
    { role: "system" as const, content: system },
    ...history.map((entry) => ({
      role: entry.role,
      content: entry.content,
    })),
    {
      role: "user" as const,
      content: buildUserPrompt(input),
    },
  ]
}

async function readStreamText(response: Response) {
  const reader = response.body?.getReader()
  if (!reader) {
    return await response.text()
  }

  const decoder = new TextDecoder()
  let output = ""

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    output += decoder.decode(value, { stream: true })
  }

  output += decoder.decode()
  return output
}

function parseOpenAiTextResponse(body: string) {
  try {
    const parsed = JSON.parse(body) as {
      choices?: Array<{
        message?: {
          content?: string | null
        }
      }>
    }

    return parsed.choices?.[0]?.message?.content?.trim() || ""
  } catch {
    return ""
  }
}

export async function generateConciergeReply(input: AiConciergeInput): Promise<AiConciergeResult> {
  const locale = normalizeConciergeLocale(input.locale)
  const { apiKey, model } = getOpenAiConfig()

  if (!apiKey) {
    return {
      reply: buildConciergeFallbackReply(locale),
      model: "fallback",
      locale,
      usedFallback: true,
    }
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 18_000)

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.4,
        max_tokens: 700,
        stream: false,
        messages: buildMessages(input),
      }),
    })

    if (!response.ok) {
      return {
        reply: buildConciergeFallbackReply(locale),
        model: `${model}-fallback`,
        locale,
        usedFallback: true,
      }
    }

    const raw = await readStreamText(response)
    const reply = parseOpenAiTextResponse(raw)

    return {
      reply: reply || buildConciergeFallbackReply(locale),
      model,
      locale,
      usedFallback: !Boolean(reply),
    }
  } catch {
    return {
      reply: buildConciergeFallbackReply(locale),
      model: `${model}-fallback`,
      locale,
      usedFallback: true,
    }
  } finally {
    clearTimeout(timeout)
  }
}
