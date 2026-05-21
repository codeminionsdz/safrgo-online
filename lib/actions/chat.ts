"use server"

import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { rateLimitFromRequest } from "@/lib/rate-limit"
import { revalidatePath } from "next/cache"
import type { Conversation, Message, Profile, Offer, Agency } from "@/lib/database.types"

export interface ConversationWithDetails extends Conversation {
  participants: { user_id: string; profile: Profile }[]
  messages: Message[]
  offer?: Offer | null
  other_participant?: Profile
  agency?: Agency | null
  unread_count?: number
  current_user_id?: string
}

export async function getConversations() {
  const supabase = createAdminClient()
  
  // Also get regular client to check current user
  const regularClient = await createClient()
  const {
    data: { user },
  } = await regularClient.auth.getUser()

  console.log("[getConversations] User:", user?.id, user?.email)

  if (!user) {
    return []
  }

  // Get conversations where user is a participant - using service role
  console.log("[getConversations] FETCHING participations for user:", user.id)
  
  const { data: participations, error: partError } = await supabase
    .from("conversation_participants")
    .select("conversation_id, last_read_at, user_id")
    .eq("user_id", user.id)

  console.log("[getConversations] ✓ Raw participations response:", { count: participations?.length, data: participations, error: partError })

  if (partError) {
    console.error("[getConversations] ✗ ERROR fetching participations:", partError)
    return []
  }

  if (!participations || participations.length === 0) {
    console.warn("[getConversations] ✗ No participations found for user", user.id, "- Checking if issue is user ID mismatch or empty table")
    
    // Debug: Check all participants in database
    const { data: allParticipants, error: allError } = await supabase
      .from("conversation_participants")
      .select("*")
      .limit(5)
    
    console.log("[getConversations] DEBUG - Sample of all participants in DB:", allParticipants, allError)
    return []
  }

  const conversationIds = (participations as any[]).map((p) => p.conversation_id)

  console.log("[getConversations] ✓ Found conversation IDs:", conversationIds)

  // Get conversations with offer and agency details - using service role
  console.log("[getConversations] FETCHING conversations for IDs:", conversationIds)
  
  const { data: conversations, error: convError } = await supabase
    .from("conversations")
    .select(
      `
      *,
      offer:offers(
        *,
        agency:agencies(*)
      )
    `,
    )
    .in("id", conversationIds)
    .order("updated_at", { ascending: false })

  console.log("[getConversations] ✓ Conversations response:", { count: conversations?.length, ids: (conversations as any[])?.map(c => c.id), error: convError })

  if (convError) {
    console.error("[getConversations] ✗ ERROR fetching conversations:", convError)
    return []
  }

  if (!conversations) {
    console.error("[getConversations] ✗ Conversations is null")
    return []
  }

  // Get all participants for these conversations - using service role
  console.log("[getConversations] FETCHING all participants for conversations:", conversationIds)
  
  const { data: allParticipants } = await supabase
    .from("conversation_participants")
    .select(
      `
      conversation_id,
      user_id,
      profile:profiles(*)
    `,
    )
    .in("conversation_id", conversationIds)

  console.log("[getConversations] ✓ All participants response:", { count: allParticipants?.length, data: allParticipants })

  // Get last message for each conversation - using service role
  console.log("[getConversations] FETCHING messages for conversations:", conversationIds)
  
  const { data: lastMessages } = await supabase
    .from("messages")
    .select("*")
    .in("conversation_id", conversationIds)
    .order("created_at", { ascending: false })

  console.log("[getConversations] ✓ All messages response:", { count: lastMessages?.length })

  const fallbackProfileIds = new Set<string>()
  const fallbackSenderByConversation = new Map<string, string>()
  
  const rawMessages = (lastMessages as any[] | undefined) || []
  for (const conv of conversations as any[]) {
    const participants = (allParticipants as any[] | undefined)?.filter((ap) => ap.conversation_id === conv.id) || []
    const otherParticipant = participants.find((ap) => ap.user_id !== user.id)
    if (!otherParticipant) {
      const fallbackMessage = rawMessages.find((m) => m.conversation_id === conv.id && m.sender_id !== user.id)
      if (fallbackMessage) {
        fallbackProfileIds.add(fallbackMessage.sender_id)
        fallbackSenderByConversation.set(conv.id, fallbackMessage.sender_id)
      }
      
      if (!fallbackProfileIds.has(conv.offer?.agency?.owner_id) && conv.offer?.agency?.owner_id && conv.offer.agency.owner_id !== user.id) {
        fallbackProfileIds.add(conv.offer.agency.owner_id)
      }
    }
  }

  const fallbackProfilesResponse = fallbackProfileIds.size
    ? await supabase.from("profiles").select("*").in("id", Array.from(fallbackProfileIds))
    : { data: [] as Profile[] }

  const fallbackProfiles = (fallbackProfilesResponse.data || []) as Profile[]
  const fallbackProfileMap = new Map(fallbackProfiles.map((profile) => [profile.id, profile]))

  // Build conversation details
  console.log("[getConversations] BUILDING conversation details from", (conversations as any[]).length, "conversations")
  
  const conversationsWithDetails: ConversationWithDetails[] = (conversations as any[]).map((conv) => {
    console.log(`[getConversations] Building conversation: ${conv.id} - offer: ${conv.offer?.title} - participants count: ${(allParticipants as any[] | undefined)?.filter((ap) => ap.conversation_id === conv.id)?.length}`)
    
    const participation = (participations as any[]).find((p) => p.conversation_id === conv.id)
    const participants = (allParticipants as any[] | undefined)?.filter((ap) => ap.conversation_id === conv.id) || []
    let otherParticipant = participants.find((ap) => ap.user_id !== user.id)?.profile as Profile | undefined
    const messages = rawMessages.filter((m) => m.conversation_id === conv.id)
    const unreadCount = messages.filter(
      (m) => m.sender_id !== user.id && new Date(m.created_at) > new Date(participation?.last_read_at || 0),
    ).length

    if (!otherParticipant) {
      const fallbackMessageSenderId = fallbackSenderByConversation.get(conv.id)
      if (fallbackMessageSenderId) {
        otherParticipant = fallbackProfileMap.get(fallbackMessageSenderId)
      }
    }

    if (!otherParticipant && conv.offer?.agency?.owner_id && conv.offer?.agency.owner_id !== user.id) {
      otherParticipant = fallbackProfileMap.get(conv.offer.agency.owner_id) || ({
        id: conv.offer.agency.owner_id,
        name: conv.offer.agency.name,
        email: "",
        avatar: conv.offer.agency.logo || "/placeholder.svg?height=48&width=48&query=agency",
        role: "agency",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      } as Profile)
    }

    const result = {
      ...conv,
      participants: participants.map((ap) => ({ user_id: ap.user_id, profile: ap.profile as Profile })),
      messages: messages.slice(0, 1),
      offer: conv.offer || null,
      other_participant: otherParticipant,
      agency: conv.offer?.agency || null,
      unread_count: unreadCount,
      current_user_id: user.id,
    }
    
    console.log(`[getConversations] Built conversation: ${conv.id} - with other_participant: ${otherParticipant?.name} - messages: ${messages.length}`)
    return result
  })

  console.log("[getConversations] ✓ FINAL RESULT: ", { count: conversationsWithDetails.length, conversations: conversationsWithDetails.map(c => ({ id: c.id, offer: c.offer?.title, other: c.other_participant?.name })) })

  return conversationsWithDetails
}

export async function getConversation(conversationId: string) {
  const serviceSupabase = createAdminClient()
  
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return null
  }

  // Get conversation with all details - using service role
  const { data: conversation, error } = await serviceSupabase
    .from("conversations")
    .select(
      `
      *,
      offer:offers(
        *,
        agency:agencies(*)
      )
    `,
    )
    .eq("id", conversationId)
    .single()

  if (error || !conversation) {
    console.error("Error fetching conversation:", error)
    return null
  }

  // Check if user is a participant
  const { data: participation } = await serviceSupabase
    .from("conversation_participants")
    .select("*")
    .eq("conversation_id", conversationId)
    .eq("user_id", user.id)
    .single()

  if (!participation) {
    // Fallback: verify user has access based on offer or agency ownership
    const offer = (conversation as any).offer
    const isAgencyOwner = offer?.agency?.owner_id === user.id

    const { data: existingMessages } = await serviceSupabase
      .from("messages")
      .select("sender_id")
      .eq("conversation_id", conversationId)
      .limit(1)

    const isParticipantByMessage = Array.isArray(existingMessages)
      ? (existingMessages as Array<{ sender_id: string }>).some((m) => m.sender_id === user.id)
      : false

    if (!isAgencyOwner && !isParticipantByMessage) {
      return null
    }

    // Recreate missing participant row for this user
    const { error: insertError } = await (serviceSupabase.from("conversation_participants") as any).insert({
      conversation_id: conversationId,
      user_id: user.id,
      last_read_at: new Date().toISOString(),
    })

    if (insertError && insertError.code !== "23505") {
      console.error("Failed to restore conversation participant:", insertError)
      return null
    }
  }

  // Get all participants - using service role
  const { data: participants } = await serviceSupabase
    .from("conversation_participants")
    .select(
      `
      user_id,
      profile:profiles(*)
    `,
    )
    .eq("conversation_id", conversationId)

  // Get messages - using service role
  const { data: messages } = await serviceSupabase
    .from("messages")
    .select("*")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: true })

  const participantRows = (participants as any[] | undefined) || []
  const otherParticipant = participantRows.find((p) => p.user_id !== user.id)?.profile as Profile | undefined

  let resolvedOtherParticipant = otherParticipant
  let reconciledParticipants = participantRows

  if (!resolvedOtherParticipant) {
    const currentParticipantIds = participantRows.map((p) => p.user_id)
    const offer = (conversation as any).offer
    const fallbackUserId = offer?.agency?.owner_id === user.id
      ? (messages as any[] | undefined)?.find((m) => m.sender_id !== user.id)?.sender_id
      : offer?.agency?.owner_id

    if (fallbackUserId && !currentParticipantIds.includes(fallbackUserId)) {
      const { data: fallbackProfile } = await serviceSupabase
        .from("profiles")
        .select("*")
        .eq("id", fallbackUserId)
        .single()

      if (fallbackProfile) {
        resolvedOtherParticipant = fallbackProfile as Profile
        reconciledParticipants = [...participantRows, { user_id: fallbackUserId, profile: fallbackProfile }]

        const { error: repairError } = await (serviceSupabase.from("conversation_participants") as any).insert({
          conversation_id: conversationId,
          user_id: fallbackUserId,
          last_read_at: null,
        })

        if (repairError && repairError.code !== "23505") {
          console.error("Failed to repair missing participant row:", repairError)
        }
      }
    }
  }

  // Update last read - using service role
  await (serviceSupabase.from("conversation_participants") as any)
    .update({ last_read_at: new Date().toISOString() })
    .eq("conversation_id", conversationId)
    .eq("user_id", user.id)

  const result = {
    ...(conversation as any),
    participants: reconciledParticipants.map((p) => ({ user_id: p.user_id, profile: p.profile as Profile })) || [],
    messages: messages || [],
    other_participant: resolvedOtherParticipant,
    agency: (conversation as any).offer?.agency || null,
    current_user_id: user.id,
  } as ConversationWithDetails

  return result
}

export async function sendMessage(conversationId: string, content: string) {
  const throttled = await rateLimitFromRequest("chat:send", 20, 5 * 60_000)
  if (!throttled.success) {
    return { error: "Too many messages. Please slow down." }
  }

  const serviceSupabase = createAdminClient()
  
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: "Not authenticated" }
  }

  // Check participation - using service role
  const { data: participation } = await serviceSupabase
    .from("conversation_participants")
    .select("*")
    .eq("conversation_id", conversationId)
    .eq("user_id", user.id)
    .single()

  if (!participation) {
    return { error: "Not authorized to send messages in this conversation" }
  }

  // Check agency status - using service role
  const { data: conversation } = await serviceSupabase
    .from("conversations")
    .select(
      `
      *,
      offer:offers(
        agency:agencies(
          status,
          subscription_status
        )
      )
    `,
    )
    .eq("id", conversationId)
    .single()

  const conversationRow = conversation as any
  if (
    conversationRow?.offer?.agency &&
    (conversationRow.offer.agency.status === "suspended" ||
      !["active", "pending"].includes(conversationRow.offer.agency.subscription_status))
  ) {
    return { error: "This agency is currently unavailable" }
  }

  // Insert message - using service role
  const { data: message, error } = await (serviceSupabase.from("messages") as any)
    .insert({
      conversation_id: conversationId,
      sender_id: user.id,
      content,
      message_type: "text",
    })
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  // Update conversation timestamp - using service role
  await (serviceSupabase.from("conversations") as any).update({ updated_at: new Date().toISOString() }).eq("id", conversationId)

  revalidatePath("/messages")
  revalidatePath(`/messages/${conversationId}`)
  revalidatePath("/agency/messages")
  
  return { success: true, message }
}

export async function startConversation(offerId: string, initialMessage?: string) {
  const throttled = await rateLimitFromRequest("chat:start", 12, 10 * 60_000)
  if (!throttled.success) {
    return { error: "Too many conversation requests. Please slow down." }
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: "Not authenticated" }
  }

  const { data: offer, error: offerError } = await supabase
    .from("offers")
    .select(
      `
      *,
      agency:agencies(
        id,
        owner_id,
        status,
        subscription_status
      )
    `,
    )
    .eq("id", offerId)
    .single()

  if (!offer || !offer.agency) {
    return { error: "Offer not found" }
  }

  if (offer.agency.status !== "active") {
    return { error: "This agency is not active" }
  }

  if (offer.agency.subscription_status !== "active") {
    return { error: "This agency does not have an active subscription" }
  }

  const recipientId = offer.agency.owner_id
  const adminClient = createAdminClient()

  // Check if conversation already exists between these users for this offer
  const { data: existingParticipations } = await supabase
    .from("conversation_participants")
    .select("conversation_id")
    .eq("user_id", user.id)

  if (existingParticipations && existingParticipations.length > 0) {
    const conversationIds = existingParticipations.map((p) => p.conversation_id)

    const { data: otherParticipations } = await supabase
      .from("conversation_participants")
      .select("conversation_id")
      .eq("user_id", recipientId)
      .in("conversation_id", conversationIds)

    if (otherParticipations && otherParticipations.length > 0) {
      // Check if there's a conversation for this offer
      const { data: existingConv } = await supabase
        .from("conversations")
        .select("id")
        .eq("offer_id", offerId)
        .in(
          "id",
          otherParticipations.map((p) => p.conversation_id),
        )
        .single()

      if (existingConv) {
        const participantIds = [user.id, recipientId]
        for (const participantId of participantIds) {
          const { error: partError } = await (adminClient.from("conversation_participants") as any).insert({
            conversation_id: existingConv.id,
            user_id: participantId,
          })
          if (partError && partError.code !== "23505") {
            return { error: partError.message }
          }
        }

        return { conversationId: existingConv.id }
      }
    }
  }

  // Create new conversation using admin client
  const { data: newConversation, error: convError } = await (adminClient.from("conversations") as any)
    .insert({
      offer_id: offerId,
    })
    .select()
    .single()

  if (convError) {
    return { error: convError.message }
  }

  // Add participants using admin client, but handle duplicates safely.
  const participantIds = [user.id, recipientId]
  const now = new Date().toISOString()

  console.log("[startConversation] Adding participants:", participantIds, "to conversation:", newConversation.id)

  for (const participantId of participantIds) {
    const { data: inserted, error: partError } = await (adminClient.from("conversation_participants") as any)
      .insert({
        conversation_id: newConversation.id,
        user_id: participantId,
        last_read_at: now,
      })
      .select()

    if (partError && partError.code !== "23505") {
      console.error("[startConversation] Error adding participant:", participantId, partError)
      return { error: partError.message }
    } else if (partError) {
      console.warn("[startConversation] Duplicate participant (23505):", participantId)
    } else {
      console.log("[startConversation] Added participant:", participantId, "Inserted data:", inserted)
    }
  }

  // Send initial message if provided using admin client
  if (initialMessage) {
    const { error: msgError } = await (adminClient.from("messages") as any).insert({
      conversation_id: newConversation.id,
      sender_id: user.id,
      content: initialMessage,
      message_type: "text",
    })
    
    if (msgError) {
      console.error("[startConversation] Failed to send message:", msgError)
    } else {
      console.log("[startConversation] Message sent successfully")
    }
  }

  revalidatePath("/messages")
  revalidatePath("/agency/messages")

  console.log("[startConversation] Returning conversation ID:", newConversation.id)
  return { conversationId: newConversation.id }
}

export async function getUnreadCount() {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return 0
    }

    const { data: participations, error: participationsError } = await supabase
      .from("conversation_participants")
      .select("conversation_id, last_read_at")
      .eq("user_id", user.id)

    if (!participations || participations.length === 0) {
      return 0
    }

    let totalUnread = 0

    for (const p of participations) {
      const { count, error: countError } = await supabase
        .from("messages")
        .select("*", { count: "exact", head: true })
        .eq("conversation_id", p.conversation_id)
        .neq("sender_id", user.id)
        .gt("created_at", p.last_read_at || "1970-01-01")

      if (countError) {
        console.error("[v0] Error counting messages:", countError)
        continue
      }

      totalUnread += count || 0
    }

    return totalUnread
  } catch (error) {
    console.error("[v0] Unread count error:", error)
    return 0
  }
}
