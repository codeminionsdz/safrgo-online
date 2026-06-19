"use client"

import Link from "next/link"
import { useEffect, useMemo, useRef, useState } from "react"
import { ArrowRight, CalendarDays, Clock3, Globe2, Loader2, MapPin, Sparkles, Wallet } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import { buildItineraryFrame } from "@/lib/ai/architecture"
import {
  getConciergeCopy,
  getConciergeSuggestedPrompts,
  getLocalDescription,
  getLocalHeadline,
  getLocalQuickPromptHint,
  getLocalQuickPromptLabel,
  getLocalTypingText,
  getLocalWelcomeMessage,
  normalizeConciergeLocale,
  type ConciergeLocale,
  type ConciergeMessage,
  type QuickPrompt,
} from "@/lib/ai/concierge"

type StreamEvent =
  | { type: "meta"; jobId: string; locale?: ConciergeLocale; model?: string; usedFallback?: boolean }
  | { type: "delta"; content: string }
  | { type: "done"; reply: string }

function inferLocaleFromLanguage(code: ConciergeLocale) {
  if (code === "dz") return "dz-DZ"
  if (code === "fr") return "fr-FR"
  return "en"
}

function parseSseChunk(buffer: string) {
  const events = buffer
    .split("\n\n")
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      const line = entry
        .split("\n")
        .find((segment) => segment.startsWith("data: "))
      if (!line) return null

      try {
        return JSON.parse(line.replace(/^data:\s*/, "")) as StreamEvent
      } catch {
        return null
      }
    })
    .filter(Boolean) as StreamEvent[]

  return events
}

function buildItineraryMessage(destination: string, days: number, budget: string, travelers: number, interests: string) {
  return `Create a premium ${days}-day itinerary for ${destination} with a ${budget} budget for ${travelers} traveler${travelers > 1 ? "s" : ""}, focused on ${interests}. Provide a clear structure with recommendations, an approximate budget, and suggested agency match.`
}

export default function ItinerarySurface({
  defaultLocale = "dz",
  defaultDestination = "Algeria",
  defaultDays = 5,
  defaultBudget = "flexible",
}: {
  defaultLocale?: string
  defaultDestination?: string
  defaultDays?: number
  defaultBudget?: string
}) {
  const [language, setLanguage] = useState<ConciergeLocale>(normalizeConciergeLocale(defaultLocale))
  const [destination, setDestination] = useState(defaultDestination)
  const [days, setDays] = useState(defaultDays)
  const [budget, setBudget] = useState(defaultBudget)
  const [travelers, setTravelers] = useState(2)
  const [interests, setInterests] = useState("culture, relaxation")
  const [prompt, setPrompt] = useState("")
  const [messages, setMessages] = useState<ConciergeMessage[]>([
    {
      id: "assistant-welcome",
      role: "assistant",
      content: getLocalWelcomeMessage(defaultLocale),
      createdAt: new Date().toISOString(),
    },
  ])
  const [loading, setLoading] = useState(false)
  const [liveText, setLiveText] = useState("")
  const [lastModel, setLastModel] = useState("fallback")
  const [usedFallback, setUsedFallback] = useState(true)
  const scrollRef = useRef<HTMLDivElement>(null)

  const copy = useMemo(() => getConciergeCopy(language), [language])
  const suggestedPrompts = useMemo(() => getConciergeSuggestedPrompts(language), [language])
  const direction = copy.rtl ? "rtl" : "ltr"
  const htmlLang = inferLocaleFromLanguage(language)

  useEffect(() => {
    const welcome = getLocalWelcomeMessage(language)
    setMessages((current) =>
      current.map((message) =>
        message.id === "assistant-welcome" && message.role === "assistant"
          ? { ...message, content: welcome }
          : message,
      ),
    )
  }, [language])

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth", block: "end" })
  }, [messages, liveText, loading])

  async function sendItineraryRequest() {
    const trimmedInput = prompt.trim() || buildItineraryMessage(destination, days, budget, travelers, interests)
    if (!trimmedInput || loading) return

    const userMessage: ConciergeMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmedInput,
      createdAt: new Date().toISOString(),
    }

    const assistantMessageId = `assistant-${Date.now()}`

    setMessages((current) => [
      ...current,
      userMessage,
      { id: assistantMessageId, role: "assistant", content: "", createdAt: new Date().toISOString() },
    ])
    setPrompt("")
    setLoading(true)
    setLiveText("")
    setLastModel("fallback")
    setUsedFallback(true)

    try {
      const response = await fetch("/api/ai/concierge", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "text/event-stream",
        },
        body: JSON.stringify({
          message: trimmedInput,
          locale: language,
          destination,
          budget,
          duration: `${days} days`,
          travelers,
          interests: interests.split(",").map((item) => item.trim()),
          history: messages.slice(-6).map((message) => ({ role: message.role, content: message.content })),
          stream: true,
        }),
      })

      if (!response.ok || !response.body) {
        const errorBody = await response.json().catch(() => null)
        throw new Error(errorBody?.error || "Unable to generate itinerary")
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ""
      let assistantText = ""

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const events = parseSseChunk(buffer)
        const lastSeparatorIndex = buffer.lastIndexOf("\n\n")
        if (lastSeparatorIndex >= 0) {
          buffer = buffer.slice(lastSeparatorIndex + 2)
        }

        for (const event of events) {
          if (event.type === "meta") {
            if (event.model) setLastModel(event.model)
            if (typeof event.usedFallback === "boolean") setUsedFallback(event.usedFallback)
            continue
          }

          if (event.type === "delta") {
            assistantText += event.content
            setLiveText(assistantText)
          }

          if (event.type === "done") {
            assistantText = event.reply
            setLiveText(event.reply)
          }
        }
      }

      const finalReply = assistantText.trim() || liveText.trim() || getLocalWelcomeMessage(language)
      setMessages((current) =>
        current.map((message) =>
          message.id === assistantMessageId ? { ...message, content: finalReply } : message,
        ),
      )
      setUsedFallback(false)
    } catch {
      const fallbackReply =
        language === "dz"
          ? "ما قدرناش نكمل الخطة دابا، بصح نقدر نعاود نعاونك بالمزيد إذا تعاود تعطيني الوجهة و budget."
          : language === "fr"
          ? "Je n’ai pas pu finaliser l’itinéraire maintenant, mais je peux vous aider à nouveau si vous précisez destination et budget."
          : "I couldn’t complete the itinerary right now, but I can still help if you share destination and budget again."

      setMessages((current) =>
        current.map((message) =>
          message.id === assistantMessageId ? { ...message, content: fallbackReply } : message,
        ),
      )
      setUsedFallback(true)
    } finally {
      setLoading(false)
      setLiveText("")
    }
  }

  const itinerary = useMemo(
    () =>
      buildItineraryFrame({
        destination,
        days,
        budget,
        travelers,
        interests: interests.split(",").map((item) => item.trim()),
      }),
    [destination, days, budget, travelers, interests],
  )

  const quickActions: QuickPrompt[] = useMemo(
    () =>
      suggestedPrompts.map((item) => ({
        ...item,
        prompt: `${item.prompt} Create a clear 5-day plan and budget estimate.`,
      })),
    [suggestedPrompts],
  )

  return (
    <div dir={direction} lang={htmlLang} className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <section className="rounded-[1.75rem] border border-slate-900/10 bg-[linear-gradient(180deg,#0f172a_0%,#111827_100%)] p-5 text-white shadow-[0_24px_80px_rgba(15,23,42,0.28)] sm:p-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/80">
              <Sparkles className="h-3.5 w-3.5" />
              Plan with AI
            </div>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{getLocalHeadline(language)}</h1>
            <p className="max-w-xl text-sm leading-6 text-white/70 sm:text-base">{getLocalDescription(language)}</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3 lg:w-[420px] lg:grid-cols-1">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <CalendarDays className="h-4 w-4 text-amber-300" />
                {itinerary.days}
              </div>
              <p className="mt-2 text-xs text-white/60">Estimated schedule</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Wallet className="h-4 w-4 text-emerald-300" />
                {itinerary.budget}
              </div>
              <p className="mt-2 text-xs text-white/60">Budget frame</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <MapPin className="h-4 w-4 text-sky-300" />
                {itinerary.destination}
              </div>
              <p className="mt-2 text-xs text-white/60">Destination focus</p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <Card className="border-slate-200/80 bg-white shadow-[0_18px_60px_rgba(15,23,42,0.08)]">
          <CardHeader className="space-y-3 border-b border-slate-100 bg-slate-50/80 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <CardTitle className="text-lg">{language === "dz" ? "خطة سفر AI" : language === "fr" ? "Plan d’itinéraire AI" : "AI itinerary plan"}</CardTitle>
                <CardDescription>
                  {language === "dz"
                    ? "عطِينا التفاصيل و AI يجاوبك بخطة واقعية واقتراحات عروض."
                    : language === "fr"
                    ? "Donnez les détails et l’IA vous propose un plan clair et une estimation de budget."
                    : "Give details and AI will return a practical plan plus budget guidance."}
                </CardDescription>
              </div>
              <div className="rounded-3xl bg-slate-100 px-3 py-1 text-xs uppercase tracking-[0.18em] text-slate-500">{language}</div>
            </div>
          </CardHeader>

          <CardContent className="space-y-6 p-6">
            <div className="grid gap-4 lg:grid-cols-[1fr_0.9fr]">
              <div className="space-y-4 rounded-3xl border border-slate-200 bg-slate-50 p-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="space-y-2 text-sm text-slate-700">
                    Destination
                    <input
                      value={destination}
                      onChange={(event) => setDestination(event.target.value)}
                      className="w-full rounded-3xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm focus-visible:ring-slate-400"
                    />
                  </label>
                  <label className="space-y-2 text-sm text-slate-700">
                    Days
                    <input
                      type="number"
                      min={1}
                      value={days}
                      onChange={(event) => setDays(Number(event.target.value) || 1)}
                      className="w-full rounded-3xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm focus-visible:ring-slate-400"
                    />
                  </label>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="space-y-2 text-sm text-slate-700">
                    Budget
                    <input
                      value={budget}
                      onChange={(event) => setBudget(event.target.value)}
                      className="w-full rounded-3xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm focus-visible:ring-slate-400"
                    />
                  </label>
                  <label className="space-y-2 text-sm text-slate-700">
                    Travelers
                    <input
                      type="number"
                      min={1}
                      value={travelers}
                      onChange={(event) => setTravelers(Number(event.target.value) || 1)}
                      className="w-full rounded-3xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm focus-visible:ring-slate-400"
                    />
                  </label>
                </div>
                <label className="space-y-2 text-sm text-slate-700">
                  Interests
                  <input
                    value={interests}
                    onChange={(event) => setInterests(event.target.value)}
                    className="w-full rounded-3xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm focus-visible:ring-slate-400"
                    placeholder="culture, food, adventure"
                  />
                </label>
                <Textarea
                  value={prompt}
                  onChange={(event) => setPrompt(event.target.value)}
                  placeholder={language === "dz" ? "زيد تفاصيل الرحلة ولا حب طيب باش نخدمك أحسن" : language === "fr" ? "Ajoutez un détail de voyage pour affiner le plan" : "Add extra trip details to refine the plan"}
                  className="min-h-[140px] rounded-3xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm focus-visible:ring-slate-400"
                />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-slate-500">{getLocalQuickPromptHint(language)}</div>
                  <Button className="gap-2 rounded-full px-5" onClick={sendItineraryRequest} disabled={loading}>
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
                    {language === "dz" ? "انطلق" : language === "fr" ? "Générer" : "Generate plan"}
                  </Button>
                </div>
              </div>

              <div className="space-y-4 rounded-3xl border border-slate-200 bg-slate-50 p-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-slate-900">Quick prompts</p>
                  <span className="text-xs text-slate-500">{getLocalQuickPromptLabel(language)}</span>
                </div>
                <div className="grid gap-2">
                  {quickActions.slice(0, 4).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setPrompt(item.prompt)}
                      className="w-full rounded-3xl border border-slate-200 bg-white px-4 py-3 text-left text-sm text-slate-700 shadow-sm hover:border-slate-300"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
                <div className="rounded-3xl border border-dashed border-slate-200 bg-white/80 p-4 text-sm leading-6 text-slate-600">
                  <p className="font-semibold text-slate-900">{language === "dz" ? "تلميحة" : language === "fr" ? "Astuce" : "Tip"}</p>
                  <p>{language === "dz" ? "جرب تكتب نوع الرحلة أو الميزانية ولا مدة" : language === "fr" ? "Dites souhaitez-vous plage, désert, ou voyage urbain" : "Try mentioning the trip type, budget, or pace"}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card className="border-slate-200/80 bg-white shadow-[0_18px_60px_rgba(15,23,42,0.08)]">
            <CardHeader className="space-y-2 border-b border-slate-100 bg-slate-50/80 p-6">
              <CardTitle className="text-lg">{language === "dz" ? "النتيجة" : language === "fr" ? "Résultat" : "Result"}</CardTitle>
              <CardDescription>
                {language === "dz"
                  ? "النص اللي يجي من AI راهو يكون موجه لخطة سفر، بودجيت، وكالة، و next step واضح."
                  : language === "fr"
                  ? "La réponse IA est orientée vers plan, budget, agence et actions concrètes."
                  : "The AI response is tailored to itinerary, budget, agency, and next best action."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 p-6">
              <div className="space-y-4 rounded-3xl border border-slate-200 bg-slate-50 p-4">
                {messages.map((message) => (
                  <div key={message.id} className={cn("rounded-3xl p-4 text-sm leading-6 shadow-sm", message.role === "user" ? "bg-slate-900 text-white" : "bg-white text-slate-700")}>
                    <div className="mb-2 text-[11px] uppercase tracking-[0.24em] text-slate-500">{message.role === "user" ? (language === "dz" ? "أنت" : language === "fr" ? "Vous" : "You") : language === "dz" ? "AI" : language === "fr" ? "IA" : "AI"}</div>
                    <p>{message.content || (message.role === "assistant" && loading ? liveText : "")}</p>
                  </div>
                ))}
                {loading ? (
                  <div className="rounded-3xl border border-dashed border-slate-200 bg-white p-4 text-sm text-slate-500">
                    <div className="inline-flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" /> {getLocalTypingText(language)}
                    </div>
                  </div>
                ) : null}
                <div ref={scrollRef} />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                  <p className="font-semibold text-slate-900">{language === "dz" ? "الخيار" : language === "fr" ? "Option" : "Next"}</p>
                  <p>{language === "dz" ? "انسخ النص وارسله لوكالة أو خليه مرجع التخطيط." : language === "fr" ? "Copiez la réponse pour l’agence ou utilisez-la comme feuille de route." : "Copy the answer to share with an agency or keep it as a planning guide."}</p>
                </div>
                <Button asChild className="w-full rounded-full">
                  <Link href="/ai/concierge">{language === "dz" ? "دير سؤال عليا" : language === "fr" ? "Demander au concierge" : "Ask concierge"}</Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200/80 bg-white shadow-[0_18px_60px_rgba(15,23,42,0.08)]">
            <CardHeader className="space-y-2 border-b border-slate-100 bg-slate-50/80 p-6">
              <CardTitle className="text-lg">{language === "dz" ? "خلاصة سريعة" : language === "fr" ? "Résumé rapide" : "Quick snapshot"}</CardTitle>
              <CardDescription>
                {language === "dz" ? "الخطة المبدئية اللي قدرت AI تعطيها لك الآن." : language === "fr" ? "Le canevas que l’IA propose en un coup d’œil." : "The initial plan the AI can produce at a glance."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 p-6">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-3xl bg-slate-50 p-4">
                  <p className="text-sm font-medium text-slate-900">{language === "dz" ? "وجهة" : language === "fr" ? "Destination" : "Destination"}</p>
                  <p className="mt-2 text-sm text-slate-600">{destination}</p>
                </div>
                <div className="rounded-3xl bg-slate-50 p-4">
                  <p className="text-sm font-medium text-slate-900">{language === "dz" ? "مدة" : language === "fr" ? "Durée" : "Duration"}</p>
                  <p className="mt-2 text-sm text-slate-600">{days} {language === "dz" ? "أيام" : language === "fr" ? "jours" : "days"}</p>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-3xl bg-slate-50 p-4">
                  <p className="text-sm font-medium text-slate-900">{language === "dz" ? "Budget" : language === "fr" ? "Budget" : "Budget"}</p>
                  <p className="mt-2 text-sm text-slate-600">{budget}</p>
                </div>
                <div className="rounded-3xl bg-slate-50 p-4">
                  <p className="text-sm font-medium text-slate-900">{language === "dz" ? "مصالح" : language === "fr" ? "Intérêts" : "Interests"}</p>
                  <p className="mt-2 text-sm text-slate-600">{interests}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
