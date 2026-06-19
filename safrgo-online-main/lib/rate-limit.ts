import "server-only"

import { Ratelimit } from "@upstash/ratelimit"
import { Redis } from "@upstash/redis"
import { headers } from "next/headers"
import { env, hasRateLimitConfig } from "@/lib/env"

type RateLimitResult = {
  success: boolean
  limit: number
  remaining: number
  reset: number
}

const memoryBuckets = new Map<string, { resetAt: number; remaining: number }>()
const limiterCache = new Map<string, Ratelimit>()

function normalizeWindow(windowMs: number) {
  return `${Math.max(1, Math.ceil(windowMs / 1000))} s`
}

function getRatelimiter(limit: number, windowMs: number) {
  const cacheKey = `${limit}:${windowMs}`
  const cached = limiterCache.get(cacheKey)
  if (cached) return cached

  if (!hasRateLimitConfig()) return null

  const redis = new Redis({
    url: env.upstashRedisRestUrl as string,
    token: env.upstashRedisRestToken as string,
  })

  const limiter = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(limit, normalizeWindow(windowMs) as any),
    analytics: true,
    prefix: "safrgo",
  })

  limiterCache.set(cacheKey, limiter)
  return limiter
}

export async function rateLimit(key: string, limit = 20, windowMs = 60_000): Promise<RateLimitResult> {
  const redisLimiter = getRatelimiter(limit, windowMs)

  if (redisLimiter) {
    const { success, limit: max, remaining, reset } = await redisLimiter.limit(key)
    return { success, limit: max, remaining, reset }
  }

  const now = Date.now()
  const bucket = memoryBuckets.get(key)

  if (!bucket || bucket.resetAt <= now) {
    memoryBuckets.set(key, { resetAt: now + windowMs, remaining: limit - 1 })
    return { success: true, limit, remaining: limit - 1, reset: now + windowMs }
  }

  if (bucket.remaining <= 0) {
    return { success: false, limit, remaining: 0, reset: bucket.resetAt }
  }

  bucket.remaining -= 1
  memoryBuckets.set(key, bucket)
  return { success: true, limit, remaining: bucket.remaining, reset: bucket.resetAt }
}

export async function rateLimitFromRequest(scope: string, limit = 20, windowMs = 60_000) {
  const requestHeaders = await headers()
  const forwardedFor = requestHeaders.get("x-forwarded-for") || ""
  const ip = forwardedFor.split(",")[0]?.trim() || requestHeaders.get("x-real-ip") || "unknown"
  const userAgent = requestHeaders.get("user-agent") || "unknown"
  const key = `${scope}:${ip}:${userAgent.slice(0, 48)}`
  return rateLimit(key, limit, windowMs)
}
