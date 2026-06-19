import "server-only"

type EnvMap = Record<string, string | undefined>

function readEnv(name: string, env: EnvMap = process.env): string {
  const value = env[name]
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`)
  }
  return value
}

function readOptionalEnv(name: string, env: EnvMap = process.env): string | undefined {
  return env[name] || undefined
}

export const env = {
  supabaseUrl: readEnv("NEXT_PUBLIC_SUPABASE_URL"),
  supabaseAnonKey: readEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
  supabaseServiceRoleKey: readOptionalEnv("SUPABASE_SERVICE_ROLE_KEY"),
  appUrl: readOptionalEnv("NEXT_PUBLIC_APP_URL") || "http://localhost:3000",
  upstashRedisRestUrl: readOptionalEnv("UPSTASH_REDIS_REST_URL"),
  upstashRedisRestToken: readOptionalEnv("UPSTASH_REDIS_REST_TOKEN"),
  adminPassword: readOptionalEnv("NEXT_ADMIN_PASSWORD"),
  r2AccountId: readOptionalEnv("R2_ACCOUNT_ID"),
  r2AccessKeyId: readOptionalEnv("R2_ACCESS_KEY_ID"),
  r2SecretAccessKey: readOptionalEnv("R2_SECRET_ACCESS_KEY"),
  r2BucketName: readOptionalEnv("R2_BUCKET_NAME"),
  r2PublicBaseUrl: readOptionalEnv("R2_PUBLIC_BASE_URL"),
  turnstileSecretKey: readOptionalEnv("TURNSTILE_SECRET_KEY"),
}

export function ensureServerEnv(name: keyof typeof env): string {
  const value = env[name]
  if (!value) {
    throw new Error(`Missing required environment variable: ${String(name)}`)
  }
  return value
}

export function hasRateLimitConfig() {
  return Boolean(env.upstashRedisRestUrl && env.upstashRedisRestToken)
}

