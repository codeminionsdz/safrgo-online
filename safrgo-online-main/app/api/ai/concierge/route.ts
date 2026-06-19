import { NextResponse } from "next/server"
import { rateLimitFromRequest } from "@/lib/rate-limit"
import { buildAiJob, buildConciergePrompt, type ConciergeRequest } from "@/lib/ai/architecture"
import { generateConciergeReply } from "@/lib/ai/openai"
import { buildConciergeFallbackReply, normalizeConciergeLocale } from "@/lib/ai/concierge"

type ConciergePayload = ConciergeRequest & {
  history?: Array<{ role: "assistant" | "user" | "system"; content: string }>
  stream?: boolean
}

function toSse(data: unknown) {
  return `data: ${JSON.stringify(data)}\n\n`
}

function chunkText(text: string, size = 24) {
  const chunks: string[] = []
  for (let index = 0; index < text.length; index += size) {
    chunks.push(text.slice(index, index + size))
  }
  return chunks
}

async function getReplyWithRetry(payload: ConciergePayload) {
  const primary = await generateConciergeReply(payload)

  if (!primary.usedFallback) {
    return primary
  }

  const retry = await generateConciergeReply({
    ...payload,
    history: payload.history?.slice(-4),
  })

  return retry.usedFallback ? primary : retry
}

export async function POST(request: Request) {
  const throttled = await rateLimitFromRequest("ai:concierge", 12, 60_000)
  if (!throttled.success) {
    return NextResponse.json({ error: "Too many concierge requests. Please slow down." }, { status: 429 })
  }

  let payload: ConciergePayload
  try {
    payload = (await request.json()) as ConciergePayload
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 })
  }

  if (!payload.message?.trim()) {
    return NextResponse.json({ error: "A concierge message is required." }, { status: 400 })
  }

  const locale = normalizeConciergeLocale(payload.locale)
  const job = buildAiJob("concierge", {
    ...payload,
    locale,
    prompt: buildConciergePrompt(payload),
  })

  const acceptHeader = request.headers.get("accept") || ""
  const wantsStream = payload.stream || acceptHeader.includes("text/event-stream")

  if (!wantsStream) {
    const reply = await getReplyWithRetry(payload)
    return NextResponse.json({
      queued: false,
      job,
      reply: reply.reply,
      model: reply.model,
      locale: reply.locale,
      usedFallback: reply.usedFallback,
      memoryReady: true,
      vectorSearchReady: true,
    })
  }

  const reply = await getReplyWithRetry(payload)
  const responseText = reply.reply || buildConciergeFallbackReply(locale)
  const chunks = chunkText(responseText, 22)

  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode(toSse({ type: "meta", jobId: job.id, locale, model: reply.model, usedFallback: reply.usedFallback })))

      let index = 0
      const interval = setInterval(() => {
        if (index < chunks.length) {
          controller.enqueue(new TextEncoder().encode(toSse({ type: "delta", content: chunks[index] })))
          index += 1
          return
        }

        clearInterval(interval)
        controller.enqueue(new TextEncoder().encode(toSse({ type: "done", reply: responseText })))
        controller.close()
      }, 28)
    },
  })

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  })
}
