import "server-only"

import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3"
import { getSignedUrl } from "@aws-sdk/s3-request-presigner"
import crypto from "crypto"
import { env, ensureServerEnv } from "@/lib/env"

const MAX_UPLOAD_SIZE_BYTES = 10 * 1024 * 1024
const ALLOWED_UPLOAD_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "application/pdf",
])

type UploadPurpose =
  | "offer"
  | "agency-logo"
  | "agency-cover"
  | "message"
  | "profile-avatar"
  | "profile-document"
  | "subscription-receipt"

export type ImageMetadata = {
  width?: number
  height?: number
  size: number
  mimeType: string
  originalName: string
  variants?: Array<{
    key: string
    width: number
    height: number
    mimeType: string
  }>
}

let client: S3Client | null = null

function getClient() {
  if (client) return client

  client = new S3Client({
    region: "auto",
    endpoint: `https://${ensureServerEnv("r2AccountId")}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: ensureServerEnv("r2AccessKeyId"),
      secretAccessKey: ensureServerEnv("r2SecretAccessKey"),
    },
  })

  return client
}

function getBucketName() {
  return ensureServerEnv("r2BucketName")
}

function getPublicBaseUrl() {
  return env.r2PublicBaseUrl || `https://${getBucketName()}.r2.dev`
}

export function validateUploadRequest(input: {
  contentType: string
  contentLength: number
}) {
  if (!ALLOWED_UPLOAD_TYPES.has(input.contentType)) {
    return { ok: false as const, error: "Unsupported file type" }
  }

  if (!Number.isFinite(input.contentLength) || input.contentLength <= 0) {
    return { ok: false as const, error: "Invalid file size" }
  }

  if (input.contentLength > MAX_UPLOAD_SIZE_BYTES) {
    return { ok: false as const, error: "File exceeds 10MB limit" }
  }

  return { ok: true as const }
}

const MIME_TO_EXTENSION: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "application/pdf": "pdf",
}

export async function createSignedUploadUrl(params: {
  userId: string
  purpose: UploadPurpose
  filename: string
  contentType: string
  contentLength: number
}) {
  if (!env.r2AccountId || !env.r2AccessKeyId || !env.r2SecretAccessKey || !env.r2BucketName) {
    return { ok: false as const, error: "Upload storage is not configured. Missing Cloudflare R2 settings." }
  }

  const validation = validateUploadRequest({
    contentType: params.contentType,
    contentLength: params.contentLength,
  })

  if (!validation.ok) {
    return { ok: false as const, error: validation.error }
  }

  try {
    const extension = MIME_TO_EXTENSION[params.contentType] || params.filename.split(".").pop()?.toLowerCase() || "webp"
    const safeExtension = ["jpg", "jpeg", "png", "webp", "avif", "pdf"].includes(extension) ? extension : "webp"
    const datePath = new Date().toISOString().slice(0, 10)
    const randomSuffix = crypto.randomBytes(8).toString("hex")
    const key = `${params.purpose}/${params.userId}/${datePath}/${randomSuffix}.${safeExtension}`
    const bucket = getBucketName()

    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      ContentType: params.contentType,
      ContentLength: params.contentLength,
      CacheControl: "public, max-age=31536000, immutable",
    })

    const uploadUrl = await getSignedUrl(getClient(), command, { expiresIn: 60 * 10 })
    const publicUrl = `${getPublicBaseUrl().replace(/\/$/, "")}/${key}`

    return {
      ok: true as const,
      key,
      bucket,
      uploadUrl,
      publicUrl,
      metadata: {
        originalName: params.filename,
        mimeType: params.contentType,
        size: params.contentLength,
      } satisfies ImageMetadata,
    }
  } catch (error) {
    console.error("[upload] createSignedUploadUrl error:", error)
    return {
      ok: false as const,
      error: error instanceof Error ? error.message : "Unable to create upload URL",
    }
  }
}

export async function uploadToR2(params: {
  bucket: string
  key: string
  body: ArrayBuffer
  contentType: string
  contentLength: number
}) {
  const command = new PutObjectCommand({
    Bucket: params.bucket,
    Key: params.key,
    Body: new Uint8Array(params.body),
    ContentType: params.contentType,
    ContentLength: params.contentLength,
    CacheControl: "public, max-age=31536000, immutable",
  })

  await getClient().send(command)
}

export function buildImageMetadata(metadata: ImageMetadata, extra?: Partial<ImageMetadata>) {
  return {
    ...metadata,
    ...extra,
  }
}
