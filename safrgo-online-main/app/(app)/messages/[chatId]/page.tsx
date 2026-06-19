import { getConversation } from "@/lib/actions/chat"
import { getProfile } from "@/lib/actions/auth"
import { ChatDetailView } from "@/components/chat/chat-detail-view"
import { redirect, notFound } from "next/navigation"

export default async function ChatDetailPage({ params }: { params: Promise<{ chatId: string }> }) {
  const { chatId } = await params
  const [conversation, profile] = await Promise.all([getConversation(chatId), getProfile()])

  if (!profile) {
    redirect("/login")
  }

  if (!conversation) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center px-4 text-center">
        <h1 className="text-3xl font-semibold mb-4">Conversation not found</h1>
        <p className="text-muted-foreground mb-6">
          We could not load this conversation. It may not exist, or you may not have permission to view it.
        </p>
        <a href="/messages" className="rounded-full bg-primary px-6 py-3 text-white shadow-md hover:bg-primary/90">
          Back to messages
        </a>
      </div>
    )
  }

  return <ChatDetailView conversation={conversation} currentUserId={(conversation as any).current_user_id || profile.id} />
}
