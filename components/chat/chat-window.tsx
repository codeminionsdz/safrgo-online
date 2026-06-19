"use client"

import { useState, useRef, useEffect, useMemo, useTransition } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Send, Paperclip, MoreVertical, ImageIcon, Loader2, ChevronLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"
import type { Message, Offer, Profile, Agency } from "@/lib/database.types"
import { sendMessage } from "@/lib/actions/chat"
import { toast } from "sonner"
import { authService } from "@/services/auth"
import { agencyService } from "@/services/agencies"

type ChatWindowBaseProps = {
  onBack?: () => void
  onMessageSent?: () => void
  agency?: Agency | null
}

type ServerModeProps = ChatWindowBaseProps & {
  conversationId: string
  offer?: Offer | null
  otherParticipant?: Profile
  initialMessages?: Message[]
  currentUserId?: string
  conversation?: never
  onSendMessage?: never
}

type LegacyConversation = {
  id: string
  messages?: Array<{ id: string; content: string; timestamp: string; senderId: string; read?: boolean }>
  participantName?: string
  participantAvatar?: string
  participantId?: string
  offer?: { id: string; title: string; image?: string }
  unreadCount?: number
  lastMessage?: { content: string; timestamp: string }
  lastMessageAt?: string
}

type LegacyModeProps = ChatWindowBaseProps & {
  conversation: LegacyConversation | null | undefined
  onSendMessage?: (content: string) => Promise<void> | void
  conversationId?: never
  offer?: never
  otherParticipant?: never
  initialMessages?: never
  currentUserId?: string
}

type ChatWindowProps = ServerModeProps | LegacyModeProps

export function ChatWindow(props: ChatWindowProps) {
  const router = useRouter()
  const [newMessage, setNewMessage] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isPending, startTransition] = useTransition()
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const isLegacy = "conversation" in props
  const legacyConversation = isLegacy ? props.conversation : null
  const conversationId = isLegacy ? legacyConversation?.id : props.conversationId
  const offer = isLegacy ? legacyConversation?.offer || null : props.offer || null
  const otherParticipant = isLegacy
    ? legacyConversation
      ? {
          id: legacyConversation.participantId || "",
          name: legacyConversation.participantName || "Unknown",
          avatar: legacyConversation.participantAvatar || "",
        }
      : undefined
    : props.otherParticipant

  const headerParticipant = otherParticipant
  const offerMeta = useMemo(() => {
    if (!offer) return null

    if ("destination" in offer || "country" in offer) {
      const destination = "destination" in offer ? offer.destination ?? "" : ""
      const country = "country" in offer ? offer.country ?? "" : ""
      return [destination, country].filter(Boolean).join(", ")
    }

    return null
  }, [offer])

  const messages = isLegacy
    ? legacyConversation?.messages?.map((message) => ({
        id: message.id,
        conversation_id: legacyConversation?.id || "",
        sender_id: message.senderId,
        content: message.content,
        message_type: "text" as const,
        created_at: message.timestamp,
      })) || []
    : props.initialMessages || []
  const effectiveCurrentUserIds = useMemo(() => {
    const ids = new Set<string>()

    if (props.currentUserId) {
      ids.add(props.currentUserId)
    }

    if (isLegacy) {
      const user = authService.getCurrentUser()
      if (user?.id) {
        ids.add(user.id)
      }

      const agency = user?.role === "agency" ? agencyService.getCurrentAgency() : null
      if (agency?.id) {
        ids.add(agency.id)
      }
    }

    return ids
  }, [props.currentUserId, isLegacy])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const handleSend = async () => {
    if (!newMessage.trim()) return

    const content = newMessage
    setNewMessage("")

    if (isLegacy) {
      await props.onSendMessage?.(content)
      return
    }

    setIsLoading(true)
    const result = await sendMessage(conversationId!, content)

    if (result.error) {
      toast.error(result.error)
      setNewMessage(content)
    } else {
      if (props.onMessageSent) {
        await props.onMessageSent()
      } else {
        router.refresh()
      }
    }

    setIsLoading(false)
  }

  if (!conversationId) {
    return (
      <div className="flex-1 flex items-center justify-center bg-muted/30">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
            <Send className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold">Select a conversation</h3>
          <p className="mt-1 text-sm text-muted-foreground">Choose a conversation to start messaging</p>
        </div>
      </div>
    )
  }

  const offerWithAgency = !isLegacy ? (props.offer as any) : null
  const unavailable =
    !isLegacy &&
    Boolean(
      offerWithAgency?.agency &&
        (offerWithAgency.agency.status === "suspended" ||
          !["active", "pending"].includes(offerWithAgency.agency.subscription_status)),
    )

  return (
    <div className="flex h-full flex-col bg-background">
      <div className="flex h-16 items-center justify-between border-b border-border px-4">
        <div className="flex items-center gap-3">
          {!isLegacy && (
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={props.onBack}
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
          )}
          <Image
            src={headerParticipant?.avatar || "/placeholder.svg"}
            alt={headerParticipant?.name || "User"}
            width={48}
            height={48}
            className="rounded-2xl object-cover"
          />
          <div>
            <h3 className="font-semibold text-base text-foreground">{headerParticipant?.name || "Unknown"}</h3>
            {offer && (
              <Link
                href={`/offers/${offer.id}`}
                className="mt-1 inline-flex items-center gap-2 text-xs font-medium text-primary hover:text-primary-foreground"
              >
                <span>حول العرض:</span>
                <span className="truncate">{offer.title || "عرض"}</span>
              </Link>
            )}
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <MoreVertical className="h-5 w-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>View Profile</DropdownMenuItem>
            <DropdownMenuItem>Mute Notifications</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="flex-1 min-h-0 space-y-4 overflow-y-auto p-4">
        {messages.length === 0 ? (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            No messages yet. Start the conversation!
          </div>
        ) : (
          messages.map((message) => {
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
                    {new Date(message.created_at || (message as any).timestamp).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            )
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="sticky bottom-0 border-t border-border bg-background p-4 z-10">
        {unavailable && (
          <div className="mb-3 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
            This agency is currently unavailable.
          </div>
        )}
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="flex-shrink-0">
            <Paperclip className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" className="flex-shrink-0">
            <ImageIcon className="h-5 w-5" />
          </Button>
          <Input
            placeholder="Type a message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
            className="flex-1"
            disabled={Boolean(isPending || unavailable)}
          />
          <Button onClick={handleSend} disabled={Boolean(!newMessage.trim() || isLoading || isPending || unavailable)} className="flex-shrink-0">
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </div>
      </div>
    </div>
  )
}
