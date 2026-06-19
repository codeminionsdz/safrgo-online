"use client"

import { useState, useRef, useEffect, useMemo, useTransition } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Send, ChevronLeft, Loader2 } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { cn, formatPrice } from "@/lib/utils"
import { sendMessage, type ConversationWithDetails } from "@/lib/actions/chat"
import { toast } from "sonner"

interface ChatDetailViewProps {
  conversation: ConversationWithDetails
  currentUserId: string
}

export function ChatDetailView({ conversation, currentUserId }: ChatDetailViewProps) {
  const router = useRouter()
  const [newMessage, setNewMessage] = useState("")
  const [isPending, startTransition] = useTransition()
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [conversation.messages])

  const effectiveCurrentUserIds = useMemo(() => {
    const ids = new Set<string>()
    if (currentUserId) ids.add(currentUserId)
    if ((conversation as any).current_user_id) ids.add((conversation as any).current_user_id)
    return ids
  }, [currentUserId, conversation])

  const handleSend = () => {
    if (!newMessage.trim()) return

    const content = newMessage
    setNewMessage("")

    startTransition(async () => {
      const result = await sendMessage(conversation.id, content)
      if (result.error) {
        toast.error(result.error)
        setNewMessage(content) // Restore message on error
      } else {
        router.refresh()
      }
    })
  }

  const otherParticipant = conversation.other_participant
  const headerParticipant = conversation.agency && otherParticipant?.role === "agency"
    ? {
        id: conversation.agency.id,
        name: conversation.agency.name,
        avatar: conversation.agency.logo || "/placeholder.svg?height=48&width=48&query=agency",
        label: "Agency",
      }
    : {
        id: otherParticipant?.id || "",
        name: otherParticipant?.name || "Unknown",
        avatar: otherParticipant?.avatar || "/placeholder.svg?height=48&width=48&query=user",
      }

  // Check if agency is suspended or subscription is inactive
  const isAgencyUnavailable =
    conversation.agency &&
    (conversation.agency.status === "suspended" ||
      !["active", "pending"].includes(conversation.agency.subscription_status))

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] max-w-5xl mx-auto">
      {/* Header */}
      <div className="border-b border-border bg-card">
        <div className="flex items-center gap-4 p-4">
          <Button variant="ghost" size="icon" onClick={() => router.push("/messages")} className="lg:hidden">
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <Image
            src={headerParticipant.avatar}
            alt={headerParticipant.name}
            width={48}
            height={48}
            className="rounded-full object-cover"
          />
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-lg">{headerParticipant.name}</h3>
            {conversation.offer && (
              <Link href={`/offers/${conversation.offer.id}`} className="mt-1 inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-primary-foreground">
                <span>حول العرض:</span>
                <span className="truncate">{conversation.offer.title}</span>
              </Link>
            )}
          </div>
          {conversation.agency && (
            <Link href={`/agencies/${conversation.agency.slug}`}>
              <Button variant="outline" size="sm">
                View Agency
              </Button>
            </Link>
          )}
        </div>

        {conversation.offer && (
          <div className="border-t border-border bg-card/80 px-4 pb-4 pt-6">
            <div className="grid gap-4 md:grid-cols-[96px_1fr] items-center">
              <div className="relative h-24 w-full overflow-hidden rounded-2xl bg-muted">
                <Image
                  src={conversation.offer.image || "/placeholder.svg?height=160&width=240&query=offer"}
                  alt={conversation.offer.title}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span className="rounded-full bg-primary/10 px-2 py-1 text-primary">Offer</span>
                  <span>{conversation.offer.destination}, {conversation.offer.country}</span>
                </div>
                <h2 className="text-lg font-semibold text-foreground truncate">{conversation.offer.title}</h2>
                <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                  <span>{conversation.offer.duration}</span>
                  <span>{formatPrice(conversation.offer.price, conversation.offer.currency)}</span>
                </div>
                <Link href={`/offers/${conversation.offer.id}`} className="text-sm font-medium text-primary hover:underline">
                  View full offer details
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-3 bg-muted/30 sm:px-4">
        {conversation.messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center text-muted-foreground">
              <p>No messages yet</p>
              <p className="text-sm mt-1">Start the conversation!</p>
            </div>
          </div>
        ) : (
          <>
            {conversation.messages.map((message) => {
              const isOwn = effectiveCurrentUserIds.has(message.sender_id)
              return (
                <div key={message.id} className={cn("flex w-full", isOwn ? "justify-end" : "justify-start")}>
                  <div
                    dir="auto"
                    className={cn(
                      "min-w-0 max-w-[min(80%,32rem)] rounded-[1.5rem] px-4 py-3 shadow-sm ring-1 ring-black/5",
                      isOwn
                        ? "rounded-br-[0.5rem] rounded-bl-[1.5rem] bg-primary text-primary-foreground shadow-primary/20 ring-primary/20"
                        : "rounded-bl-[0.5rem] rounded-br-[1.5rem] bg-card/95 text-foreground border border-border/70",
                    )}
                  >
                    <p className="text-sm leading-relaxed whitespace-pre-wrap break-words text-start">
                      {message.content}
                    </p>
                    <p
                      className={cn(
                        "mt-1 text-[10px] font-medium tracking-wide",
                        isOwn ? "text-primary-foreground/80 text-right" : "text-muted-foreground text-left",
                      )}
                    >
                      {new Date(message.created_at).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>
              )
            })}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Input */}
      <div className="border-t border-border bg-card p-4">
        <div className="mx-auto flex max-w-4xl items-end gap-2">
          <Textarea
            placeholder={isAgencyUnavailable ? "This agency is unavailable" : "Type a message..."}
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault()
                handleSend()
              }
            }}
            disabled={Boolean(isPending || isAgencyUnavailable)}
            className="flex-1 min-h-[60px] max-h-[200px] resize-none"
            rows={2}
          />
          <Button
            onClick={handleSend}
            disabled={Boolean(!newMessage.trim() || isPending || isAgencyUnavailable)}
            size="lg"
            className="h-[60px] px-6"
          >
            {isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
          </Button>
        </div>
      </div>
    </div>
  )
}
