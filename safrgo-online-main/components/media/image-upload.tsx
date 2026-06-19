"use client"

import { useRef, useState } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import { Upload, Trash2, RefreshCw, ImageIcon } from "@/components/icons"

export type UploadedImageAsset = {
  url: string
  key: string
  bucket: string
  thumbnailUrl?: string
  thumbnailKey?: string
  metadata: {
    originalName: string
    mimeType: string
    size: number
    width?: number
    height?: number
  }
}

type ImageUploadProps = {
  value: UploadedImageAsset[]
  onChange: (assets: UploadedImageAsset[]) => void
  purpose: "offer" | "agency-logo" | "agency-cover" | "message" | "profile-avatar" | "profile-document"
  multiple?: boolean
  maxFiles?: number
  className?: string
  label?: string
  hint?: string
}

async function fileToBlob(file: File, maxWidth: number, quality: number) {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, maxWidth / bitmap.width)
  const width = Math.max(1, Math.round(bitmap.width * scale))
  const height = Math.max(1, Math.round(bitmap.height * scale))
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d")

  if (!ctx) {
    return { blob: file, width: bitmap.width, height: bitmap.height, mimeType: file.type || "image/jpeg" }
  }

  ctx.drawImage(bitmap, 0, 0, width, height)

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((value) => resolve(value), "image/webp", quality),
  )

  return {
    blob: blob || file,
    width,
    height,
    mimeType: blob?.type || file.type || "image/webp",
  }
}

function uploadFormData(uploadUrl: string, formData: FormData, onProgress?: (percent: number) => void) {
  return new Promise<{ publicUrl: string; key: string; bucket: string }>((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open("POST", uploadUrl, true)

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100))
      }
    }

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const response = JSON.parse(xhr.responseText)
          resolve(response)
        } catch (error) {
          reject(new Error("Upload response parsing failed."))
        }
      } else {
        const message = xhr.responseText ? xhr.responseText : xhr.statusText || "Upload failed"
        reject(new Error(`Upload failed (${xhr.status}): ${message}`))
      }
    }

    xhr.onerror = () => reject(new Error("Upload failed due to a network error. Please check your connection and try again."))
    xhr.send(formData)
  })
}

async function uploadFileViaProxy(payload: {
  filename: string
  contentType: string
  purpose: ImageUploadProps["purpose"]
  variant: "original" | "thumbnail"
  blob: Blob
  onProgress?: (percent: number) => void
}) {
  const formData = new FormData()
  formData.append("purpose", payload.purpose)
  formData.append("filename", payload.filename)
  formData.append("contentType", payload.contentType)
  formData.append("variant", payload.variant)
  formData.append("file", payload.blob, payload.filename)

  return await uploadFormData("/api/uploads/proxy", formData, payload.onProgress)
}

export function ImageUpload({
  value,
  onChange,
  purpose,
  multiple = false,
  maxFiles = 10,
  className,
  label = "Upload images",
  hint = "Drag and drop, or click to select files.",
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragActive, setDragActive] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [uploadingFileName, setUploadingFileName] = useState<string | null>(null)
  const [error, setError] = useState("")
  const [retryFiles, setRetryFiles] = useState<File[]>([])

  const normalizedCount = value.length

  const uploadWithRetry = async <T,>(uploadFn: () => Promise<T>) => {
    let lastError: Error | null = null

    for (let attempt = 1; attempt <= 2; attempt += 1) {
      try {
        return await uploadFn()
      } catch (error) {
        lastError = error instanceof Error ? error : new Error("Upload failed")
        if (attempt === 2) {
          throw lastError
        }
      }
    }

    throw lastError ?? new Error("Upload failed")
  }

  const processFiles = async (files: FileList | File[]) => {
    const items = Array.from(files).slice(0, Math.max(0, maxFiles - normalizedCount))
    if (items.length === 0) return

    setError("")
    setRetryFiles([])
    setUploadingFileName(null)
    setIsUploading(true)
    setProgress(0)

    let currentIndex = 0

    try {
      const uploaded: UploadedImageAsset[] = []

      for (let index = 0; index < items.length; index += 1) {
        const file = items[index]
        currentIndex = index
        setUploadingFileName(file.name)

        if (!file.type.startsWith("image/")) {
          throw new Error("Only image files are allowed")
        }

        if (file.size > 10 * 1024 * 1024) {
          throw new Error("Each image must be smaller than 10MB")
        }

        const original = await fileToBlob(file, 1920, 0.88)
        const thumb = await fileToBlob(file, 480, 0.72)

        const originalUpload = await uploadWithRetry(() =>
          uploadFileViaProxy({
            filename: file.name,
            contentType: original.blob.type || original.mimeType,
            purpose,
            variant: "original",
            blob: original.blob,
            onProgress: (pct) => {
              setProgress(((index / items.length) * 100 + pct / items.length) | 0)
            },
          }),
        )

        const thumbUpload = await uploadWithRetry(() =>
          uploadFileViaProxy({
            filename: `thumb-${file.name}`,
            contentType: thumb.blob.type || thumb.mimeType,
            purpose,
            variant: "thumbnail",
            blob: thumb.blob,
          }),
        )

        uploaded.push({
          url: originalUpload.publicUrl,
          key: originalUpload.key,
          bucket: originalUpload.bucket,
          thumbnailUrl: thumbUpload.publicUrl,
          thumbnailKey: thumbUpload.key,
          metadata: {
            originalName: file.name,
            mimeType: file.type,
            size: file.size,
            width: original.width,
            height: original.height,
          },
        })
      }

      onChange(multiple ? [...value, ...uploaded] : uploaded.slice(0, 1))
    } catch (uploadError) {
      const message = uploadError instanceof Error ? uploadError.message : "Upload failed. Please try again."
      setError(message)
      setRetryFiles(items.slice(Math.max(0, currentIndex)))
    } finally {
      setIsUploading(false)
      setUploadingFileName(null)
      setProgress(0)
    }
  }

  const handleDelete = (index: number) => {
    onChange(value.filter((_, current) => current !== index))
  }

  return (
    <div className={cn("space-y-4", className)}>
      <div
        className={cn(
          "rounded-2xl border border-dashed p-5 transition-all bg-background/50",
          dragActive ? "border-primary bg-primary/5" : "border-border",
        )}
        onDragOver={(event) => {
          event.preventDefault()
          setDragActive(true)
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(event) => {
          event.preventDefault()
          setDragActive(false)
          if (event.dataTransfer.files.length > 0) {
            void processFiles(event.dataTransfer.files)
          }
        }}
      >
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <ImageIcon className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-medium">{label}</p>
            <p className="text-xs text-muted-foreground">{hint}</p>
          </div>
          <Button
            type="button"
            variant="outline"
            className="bg-transparent"
            onClick={() => inputRef.current?.click()}
            disabled={isUploading || normalizedCount >= maxFiles}
          >
            <Upload className="mr-2 h-4 w-4" />
            {isUploading ? "Uploading..." : "Choose files"}
          </Button>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            multiple={multiple}
            className="hidden"
            onChange={(event) => {
              if (event.target.files) {
                void processFiles(event.target.files)
                event.target.value = ""
              }
            }}
          />
        </div>
        {isUploading && (
          <div className="space-y-2">
            <Progress value={progress} className="mt-4 h-2" />
            <p className="text-sm text-muted-foreground">
              Uploading {uploadingFileName || "images"} — {progress}% complete.
            </p>
          </div>
        )}

        {error && <p className="mt-3 text-sm text-destructive">{error}</p>}

        {retryFiles.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <p className="text-sm text-muted-foreground">Upload interrupted for {retryFiles.length} file(s).</p>
            <Button type="button" variant="secondary" size="sm" onClick={() => processFiles(retryFiles)}>
              Retry upload
            </Button>
          </div>
        )}
      </div>

      {value.length > 0 && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {value.map((asset, index) => (
            <Card key={`${asset.key}-${index}`} className="group relative overflow-hidden rounded-2xl border bg-card">
              <div className="relative aspect-square bg-muted">
                <Image
                  src={asset.thumbnailUrl || asset.url}
                  alt={asset.metadata.originalName}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3">
                <p className="truncate text-xs font-medium text-white">{asset.metadata.originalName}</p>
              </div>
              <div className="absolute right-2 top-2 flex gap-2 opacity-0 transition-opacity group-hover:opacity-100">
                <Button
                  type="button"
                  size="icon"
                  variant="secondary"
                  className="h-8 w-8 bg-white/90"
                  onClick={() => handleDelete(index)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <div className="absolute left-2 top-2 flex gap-2 opacity-0 transition-opacity group-hover:opacity-100">
                <Button
                  type="button"
                  size="icon"
                  variant="secondary"
                  className="h-8 w-8 bg-white/90"
                  onClick={() => inputRef.current?.click()}
                >
                  <RefreshCw className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
