"use client"

import { useState, useEffect } from "react"
import type { ConversationWithDetails } from "@/lib/actions/chat"
import { ConversationList } from "./conversation-list"
import { ChatWindow } from "./chat-window"
import { getConversation } from "@/lib/actions/chat"
import { authService } from "@/services/auth"
import { agencyService } from "@/services/agencies"

interface AgencyMessagesViewProps {
  conversations: ConversationWithDetails[]
}

export function AgencyMessagesView({ conversations }: AgencyMessagesViewProps) {
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null)
  const [selectedConversation, setSelectedConversation] = useState<ConversationWithDetails | null>(null)
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [showList, setShowList] = useState(true)

  const refreshSelectedConversation = async (conversationId: string) => {
    setIsLoading(true)
    const conv = await getConversation(conversationId)
    setSelectedConversation(conv)
    if (conv?.participants && conv.other_participant) {
      const currentParticipant = conv.participants.find((p) => p.user_id !== conv.other_participant?.id)
      setCurrentUserId(currentParticipant?.user_id ?? null)
    }
    setIsLoading(false)
  }

  useEffect(() => {
    const user = authService.getCurrentUser()
    if (user) {
      const agency = user.role === "agency" ? agencyService.getCurrentAgency() : null
      setCurrentUserId(agency?.id ?? user.id)
    }
  }, [])

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 1023px)")
    const onResize = () => setIsMobile(mediaQuery.matches)

    onResize()
    mediaQuery.addEventListener("change", onResize)

    return () => mediaQuery.removeEventListener("change", onResize)
  }, [])

  useEffect(() => {
    if (!isMobile && conversations.length > 0 && !selectedConversationId) {
      setSelectedConversationId(conversations[0].id)
    }

    if (!isMobile) {
      setShowList(true)
    }
  }, [isMobile, conversations, selectedConversationId])

  useEffect(() => {
    if (selectedConversationId) {
      void refreshSelectedConversation(selectedConversationId)
    }
  }, [selectedConversationId])

  const handleSelectConversation = (id: string) => {
    setSelectedConversationId(id)
    if (isMobile) {
      setShowList(false)
    }
  }

  const handleBack = () => {
    setShowList(true)
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col overflow-hidden rounded-lg border border-border lg:flex-row">
      <div className={
        `flex flex-col border-b border-border lg:border-b-0 lg:border-r lg:w-80 lg:flex-none ${
          isMobile && !showList ? "hidden" : "flex"
        }`
      }>
        <ConversationList
          conversations={conversations}
          selectedId={selectedConversationId}
          onSelect={handleSelectConversation}
        />
      </div>

      <div className={
        `flex-1 ${isMobile && showList ? "hidden" : "flex"} flex-col overflow-hidden`
      }>
        {isLoading ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : selectedConversation ? (
          <ChatWindow
            conversationId={selectedConversation.id}
            offer={selectedConversation.offer}
            agency={selectedConversation.agency}
            otherParticipant={selectedConversation.other_participant}
            initialMessages={selectedConversation.messages || []}
            currentUserId={currentUserId ?? undefined}
            onMessageSent={() => selectedConversationId && void refreshSelectedConversation(selectedConversationId)}
            onBack={handleBack}
          />
        ) : (
          <div className="flex-1 flex items-center justify-center bg-muted/30 p-6 text-center">
            <div>
              <p className="text-lg font-semibold mb-2">No conversation selected</p>
              <p className="text-sm text-muted-foreground">
                Pick a conversation from your inbox to continue the chat.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
