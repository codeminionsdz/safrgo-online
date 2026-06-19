"use client"

import Link from "next/link"
import { useEffect, useMemo, useRef, useState } from "react"
import {
  ArrowUpRight,
  BadgeCheck,
  CalendarDays,
  Globe2,
  Loader2,
  MapPin,
  Mic,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
  WandSparkles,
  MessageSquareQuote,
} from "lucide-react"

import {
  agencySignals,
  budgetSignal,
  getConciergeCopy,
  getConciergeSuggestedPrompts,
  getIntentScore,
  getLocalHeadline,
  getLocalDescription,
  getLocalLiveMatchText,
  getLocalQuickPromptHint,
  getLocalQuickPromptLabel,
  getLocalTypingText,
  getLocalWelcomeMessage,
  getLocalizedEmptyState,
  itinerarySignal,
  marketplaceMomentum,
  smartOffers,
  trendingDestinations,
  type ConciergeLocale,
  type ConciergeMessage,
} from "@/lib/ai/concierge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

type ResultTopic = {
  label: string
  region: string
  prompt: string
}

type ConciergeApiResponse =
  | {
      queued: false
      reply: string
      model?: string
      locale?: ConciergeLocale
      usedFallback?: boolean
    }
  | {
      queued: true
      job: { id: string }
    }

type StreamEvent =
  | { type: "meta"; jobId: string; locale?: ConciergeLocale; model?: string; usedFallback?: boolean }
  | { type: "delta"; content: string }
  | { type: "done"; reply: string }

const featuredTopics: ResultTopic[] = [
  {
    label: "Weekend escape",
    region: "City break",
    prompt: "Find me a 3-day escape with strong hotel value and quick flight access.",
  },
  {
    label: "Family beach",
    region: "Sun & sand",
    prompt: "Show me family-friendly beach options with easy transfers and kid-safe stays.",
  },
  {
    label: "Premium wellness",
    region: "Luxury retreat",
    prompt: "Match me with premium wellness offers and trusted local experts.",
  },
]

function LoadingCard({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <Card className="border-white/10 bg-slate-50/80 shadow-none">
      <CardContent className="space-y-3 p-4">
        <div className="h-3 w-24 animate-pulse rounded-full bg-slate-200" />
        <div className="h-5 w-2/3 animate-pulse rounded-full bg-slate-200" />
        <div className="h-3 w-full animate-pulse rounded-full bg-slate-200" />
        <div className="h-3 w-11/12 animate-pulse rounded-full bg-slate-200" />
        <p className="text-xs text-slate-500">{title}</p>
        <p className="text-sm font-medium text-slate-700">{subtitle}</p>
      </CardContent>
    </Card>
  )
}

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

export function ConciergeSurface() {
  const [language, setLanguage] = useState<ConciergeLocale>("dz")
  const [prompt, setPrompt] = useState("")
  const [loading, setLoading] = useState(false)
  const [liveText, setLiveText] = useState("")
  const [assistantHint, setAssistantHint] = useState(getLocalWelcomeMessage("dz"))
  const [messages, setMessages] = useState<ConciergeMessage[]>([
    {
      id: "assistant-welcome",
      role: "assistant",
      content: getLocalWelcomeMessage("dz"),
      createdAt: new Date().toISOString(),
    },
  ])
  const [topic, setTopic] = useState<ResultTopic>(featuredTopics[0])
  const [lastModel, setLastModel] = useState("fallback")
  const [usedFallback, setUsedFallback] = useState(true)
  const scrollRef = useRef<HTMLDivElement>(null)

  const copy = useMemo(() => getConciergeCopy(language), [language])
  const suggestedPrompts = useMemo(() => getConciergeSuggestedPrompts(language), [language])
  const direction = copy.rtl ? "rtl" : "ltr"
  const htmlLang = inferLocaleFromLanguage(language)

  const intentScore = useMemo(
    () =>
      getIntentScore({
        budget: language === "dz" ? "budget" : "$1,500",
        dates: topic.label,
        partySize: language === "dz" ? "2" : "2 travelers",
        flexibility: language === "en" ? "high" : "medium",
      }),
    [language, topic],
  )

  useEffect(() => {
    const welcome = getLocalWelcomeMessage(language)
    setAssistantHint(welcome)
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

  async function sendToConcierge(value: string) {
    const trimmed = value.trim()
    if (!trimmed || loading) return

    const userMessage: ConciergeMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
      createdAt: new Date().toISOString(),
    }

    setMessages((current) => [...current, userMessage])
    setPrompt("")
    setLoading(true)
    setLiveText("")
    setTopic({
      label: trimmed.slice(0, 36),
      region: "AI concierge search",
      prompt: trimmed,
    })

    const nextAssistantMessageId = `assistant-${Date.now()}`
    setMessages((current) => [
      ...current,
      {
        id: nextAssistantMessageId,
        role: "assistant",
        content: "",
        createdAt: new Date().toISOString(),
      },
    ])

    try {
      const response = await fetch("/api/ai/concierge", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "text/event-stream",
        },
        body: JSON.stringify({
          message: trimmed,
          locale: language,
          destination: topic.region,
          budget: language === "dz" ? "budget flexible" : "flexible budget",
          duration: topic.label,
          travelers: 2,
          interests: [topic.region.toLowerCase()],
          history: messages.slice(-6).map((message) => ({
            role: message.role,
            content: message.content,
          })),
          stream: true,
        }),
      })

      if (!response.ok || !response.body) {
        const errorBody = await response.json().catch(() => null)
        throw new Error(errorBody?.error || "Concierge request failed")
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

      const finalReply = assistantText.trim() || liveText.trim() || assistantHint
      setMessages((current) =>
        current.map((message) =>
          message.id === nextAssistantMessageId ? { ...message, content: finalReply } : message,
        ),
      )
      setAssistantHint(finalReply)
    } catch {
      const fallbackReply =
        language === "dz"
          ? "ما قدرتش نجاوبك دابا بالشكل الكامل، لكن نقدر نعاونك بوجهة، بودجيت، ولا وكالة موثوقة إذا تعاود صياغة الطلب."
          : language === "fr"
            ? "Je n’ai pas pu terminer la réponse complète maintenant, mais je peux toujours vous aider avec une destination, un budget ou une agence fiable."
            : "I couldn't complete the full answer right now, but I can still help with a destination, budget, or trusted agency."

      setMessages((current) =>
        current.map((message) =>
          message.id === nextAssistantMessageId ? { ...message, content: fallbackReply } : message,
        ),
      )
      setAssistantHint(fallbackReply)
      setUsedFallback(true)
      setLastModel("fallback")
    } finally {
      setLoading(false)
      setLiveText("")
    }
  }

  const resultCards = useMemo(
    () => [
      {
        id: "itinerary",
        title: itinerarySignal.title,
        eyebrow: itinerarySignal.days,
        icon: CalendarDays,
        body: itinerarySignal.highlights,
        action: language === "dz" ? "بدّل الخطة" : language === "fr" ? "Ajuster l’itinéraire" : "Refine itinerary",
      },
      {
        id: "budget",
        title: language === "dz" ? "توزيع budget" : language === "fr" ? "Répartition du budget" : "Estimated budget split",
        eyebrow: budgetSignal.total,
        icon: Wallet,
        body: [
          `Flights · ${budgetSignal.flight}`,
          `Stay · ${budgetSignal.stay}`,
          `Experiences · ${budgetSignal.experiences}`,
          `Buffer · ${budgetSignal.buffer}`,
        ],
        action: language === "dz" ? "بدّل الميزانية" : language === "fr" ? "Ajuster le budget" : "Adjust budget",
      },
      {
        id: "offer",
        title: smartOffers[0].title,
        eyebrow: `${smartOffers[0].match}% match`,
        icon: MapPin,
        body: [`${smartOffers[0].price}`, smartOffers[0].trust, smartOffers[0].urgency],
        action: language === "dz" ? "افتح العرض" : language === "fr" ? "Ouvrir l’offre" : "Open offer",
        href: `/offers/${smartOffers[0].id}`,
      },
      {
        id: "agency",
        title: agencySignals[0].name,
        eyebrow: `${agencySignals[0].rating.toFixed(1)} rating`,
        icon: Users,
        body: [`Replies in ${agencySignals[0].responseTime}`, agencySignals[0].trust, agencySignals[0].specialties.join(" · ")],
        action: language === "dz" ? "راسل الوكالة" : language === "fr" ? "Contacter l’agence" : "Message agency",
        href: "/agencies",
      },
    ],
    [language],
  )

  return (
    <div dir={direction} lang={htmlLang} className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-7xl flex-col gap-4 px-4 py-4 pb-8 sm:px-6 lg:px-8">
      <section className="rounded-[1.75rem] border border-slate-900/10 bg-[linear-gradient(180deg,#0f172a_0%,#111827_100%)] p-4 text-white shadow-[0_24px_80px_rgba(15,23,42,0.28)] sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="bg-white/10 text-white hover:bg-white/10">{copy.badge}</Badge>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-[11px] font-medium text-white/70">
                <Globe2 className="h-3.5 w-3.5" />
                {copy.languageLabel}
              </span>
            </div>
            <div className="max-w-2xl space-y-2">
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{getLocalHeadline(language)}</h1>
              <p className="text-sm leading-6 text-white/70 sm:text-base">{getLocalDescription(language)}</p>
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-3 lg:w-[420px] lg:grid-cols-1">
            {marketplaceMomentum.map((item) => (
              <div key={item.label} className="rounded-2xl border border-white/10 bg-white/5 p-3">
                <div className="text-[11px] uppercase tracking-[0.18em] text-white/50">{item.label}</div>
                <div className="mt-1 flex items-end justify-between gap-4">
                  <div>
                    <div className="text-lg font-semibold">{item.value}</div>
                    <p className="text-xs text-white/60">{item.detail}</p>
                  </div>
                  <Sparkles className="h-4 w-4 text-amber-300" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-[1.08fr_0.92fr]">
        <Card className="overflow-hidden border-slate-200/80 bg-white shadow-[0_18px_60px_rgba(15,23,42,0.08)]">
          <CardHeader className="space-y-3 border-b border-slate-100 bg-slate-50/80">
            <div className="flex items-start justify-between gap-3">
              <div>
                <CardTitle className="text-base sm:text-lg">
                  {language === "dz" ? "شات مع الكونسيارج" : language === "fr" ? "Discutez avec le concierge" : "Chat with your concierge"}
                </CardTitle>
                <CardDescription className="mt-1">
                  {language === "dz"
                    ? "اقتراحات سريعة تعاونك تبدأ، وبعدها نمدهالك خطة واضحة."
                    : language === "fr"
                      ? "Les prompts rapides vous aident à passer de l’idée à une réponse exploitable."
                      : "Quick prompts help you go from inspiration to booking-ready in one conversation."}
                </CardDescription>
              </div>
              {loading ? (
                <Badge className="gap-2 border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-50">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  {copy.liveMatchLabel}
                </Badge>
              ) : (
                <Badge className="gap-2 border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-50">
                  <BadgeCheck className="h-3.5 w-3.5" />
                  {usedFallback ? "Fallback ready" : copy.liveMatchLabel}
                </Badge>
              )}
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1">
              {[
                { code: "dz", label: "الدارجة" },
                { code: "fr", label: "Français" },
                { code: "en", label: "English" },
              ].map((option) => (
                <button
                  key={option.code}
                  type="button"
                  onClick={() => setLanguage(option.code as ConciergeLocale)}
                  className={cn(
                    "shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition",
                    language === option.code
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900",
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </CardHeader>

          <CardContent className="space-y-4 p-4 sm:p-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">{getLocalQuickPromptLabel(language)}</p>
                <span className="text-xs text-slate-500">{getLocalQuickPromptHint(language)}</span>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {suggestedPrompts.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => sendToConcierge(item.prompt)}
                    className="shrink-0 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-left text-xs font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                  >
                    <div className="flex items-center gap-2 text-[11px] text-slate-500">
                      <WandSparkles className="h-3.5 w-3.5" />
                      {item.label}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <Textarea
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
                placeholder={
                  language === "dz"
                    ? "وين حاب تروح؟"
                    : language === "fr"
                      ? "Où voulez-vous aller ?"
                      : "Ask for a destination, budget, agency, or offer..."
                }
                className="min-h-28 resize-none rounded-3xl border-slate-200 bg-white px-4 py-3 text-sm shadow-sm focus-visible:ring-slate-400"
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Mic className="h-3.5 w-3.5" />
                  {language === "dz"
                    ? "جاهز للدارجة، الفرنسي، و الإنجليزي"
                    : language === "fr"
                      ? "Compatible Darija, français et anglais"
                      : "Voice-ready and multilingual friendly"}
                </div>
                <div className="flex gap-2">
                  <Button variant="ghost" className="rounded-full px-4 text-slate-600" onClick={() => setPrompt("")}>
                    {language === "dz" ? "مسح" : language === "fr" ? "Effacer" : "Clear"}
                  </Button>
                  <Button className="gap-2 rounded-full px-5" onClick={() => sendToConcierge(prompt)} disabled={loading}>
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    {copy.searchLabel}
                  </Button>
                </div>
              </div>
            </div>

            <div className="space-y-3 rounded-3xl border border-slate-200 bg-slate-50 p-4">
              {messages.map((message) => (
                <div key={message.id} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[88%] rounded-3xl px-4 py-3 text-sm leading-6 shadow-sm ${
                      message.role === "user" ? "bg-slate-900 text-white" : "bg-white text-slate-700"
                    }`}
                  >
                    {message.content || (message.role === "assistant" && loading ? liveText : "")}
                  </div>
                </div>
              ))}

              {loading ? (
                <div className="flex justify-start">
                  <div className="max-w-[88%] rounded-3xl border border-dashed border-slate-200 bg-white px-4 py-3 text-sm text-slate-500 shadow-sm">
                    <span className="inline-flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {getLocalTypingText(language)}
                    </span>
                  </div>
                </div>
              ) : null}

              <div ref={scrollRef} />
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card className="border-slate-200/80 bg-white shadow-[0_18px_60px_rgba(15,23,42,0.08)]">
            <CardHeader className="space-y-2">
              <div className="flex items-center justify-between gap-3">
                <CardTitle className="text-base">
                  {language === "dz" ? "النتائج" : language === "fr" ? "Résultats" : "Result cards"}
                </CardTitle>
                <Badge variant="secondary" className="rounded-full">
                  {intentScore}% {language === "dz" ? "مطابقة" : "intent match"}
                </Badge>
              </div>
              <CardDescription>
                {language === "dz"
                  ? "أفكار عملية نحيّدو بها التخمين."
                  : language === "fr"
                    ? "Des idées concrètes pour réduire l’incertitude."
                    : "Booking-ready insights tailored to your request."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {loading ? (
                <>
                  <LoadingCard title="Itinerary loading" subtitle="Building your day-by-day plan" />
                  <LoadingCard title="Budget loading" subtitle="Estimating trip cost by category" />
                </>
              ) : (
                resultCards.map((item) => {
                  const Icon = item.icon
                  const cardBody = item.body

                  return (
                    <Card key={item.id} className="border-slate-200 bg-slate-50/60 shadow-none">
                      <CardContent className="space-y-3 p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <Icon className="h-4 w-4 text-slate-500" />
                              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">{item.eyebrow}</p>
                            </div>
                            <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                          </div>
                          {item.href ? (
                            <Link
                              href={item.href}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600"
                            >
                              <ArrowUpRight className="h-4 w-4" />
                            </Link>
                          ) : null}
                        </div>

                        <div className="space-y-1 text-sm text-slate-600">
                          {Array.isArray(cardBody) ? cardBody.map((line) => <p key={line}>{line}</p>) : <p>{cardBody}</p>}
                        </div>

                        <Button
                          variant="ghost"
                          className="w-full justify-between rounded-2xl border border-slate-200 bg-white px-3 text-slate-700"
                          asChild={Boolean(item.href)}
                        >
                          {item.href ? (
                            <Link href={item.href}>
                              <span>{item.action}</span>
                              <ArrowUpRight className="h-4 w-4" />
                            </Link>
                          ) : (
                            <>
                              <span>{item.action}</span>
                              <ArrowUpRight className="h-4 w-4" />
                            </>
                          )}
                        </Button>
                      </CardContent>
                    </Card>
                  )
                })
              )}
            </CardContent>
          </Card>

          <Card className="border-slate-200/80 bg-white shadow-[0_18px_60px_rgba(15,23,42,0.08)]">
            <CardHeader className="space-y-1">
              <CardTitle className="text-base">
                {language === "dz" ? "بلايص راهم طالعين" : language === "fr" ? "Destinations tendance" : "Trending destinations"}
              </CardTitle>
              <CardDescription>
                {language === "dz"
                  ? "الحركة الحالية في السوق."
                  : language === "fr"
                    ? "Momentum du marché en temps réel."
                    : "Personalized marketplace momentum based on current demand."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {trendingDestinations.map((destination) => (
                <div key={destination.name} className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 p-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-slate-900">{destination.name}</p>
                      <Badge variant="secondary" className="rounded-full">
                        {destination.match}%
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-500">
                      {destination.country} · {destination.vibe}
                    </p>
                    <p className="text-xs text-slate-500">{destination.lift}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-slate-900">{destination.priceLabel}</p>
                    <p className="text-xs text-slate-500">{language === "dz" ? "ابتداءً من" : "from"}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-slate-200/80 bg-white shadow-[0_18px_60px_rgba(15,23,42,0.08)]">
            <CardHeader className="space-y-1">
              <CardTitle className="text-base">
                {language === "dz" ? "تذكيرات" : language === "fr" ? "Rappels" : "Recent reminders"}
              </CardTitle>
              <CardDescription>
                {language === "dz"
                  ? "خلي الزخم ديما شغّال."
                  : language === "fr"
                    ? "Gardez l’élan avec vos idées et demandes récentes."
                    : "Keep momentum going from saved ideas and previous inquiries."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {assistantHint ? (
                <div className="flex items-start gap-3 rounded-2xl bg-slate-50 px-3 py-3 text-sm text-slate-700">
                  <MessageSquareQuote className="mt-0.5 h-4 w-4 text-slate-400" />
                  <span>{assistantHint}</span>
                </div>
              ) : null}
              {[
                language === "dz"
                  ? "عروض جديدة تلقاهم غير هنا."
                  : language === "fr"
                    ? "Des offres nouvelles, uniquement ici."
                    : "New offers, discoverable right here.",
                language === "dz"
                  ? "وكالات موثوقة و تجاوب سريع."
                  : language === "fr"
                    ? "Agences fiables et réponses rapides."
                    : "Trusted agencies and fast replies.",
              ].map((reminder) => (
                <div key={reminder} className="flex items-start gap-3 rounded-2xl bg-slate-50 px-3 py-3 text-sm text-slate-700">
                  <ShieldCheck className="mt-0.5 h-4 w-4 text-slate-400" />
                  <span>{reminder}</span>
                </div>
              ))}
            </CardContent>
            <CardFooter className="border-t border-slate-100 bg-slate-50/70">
              <Button asChild className="w-full rounded-full">
                <Link href="/traveler/saved">
                  {language === "dz" ? "شوف المحفوظات" : language === "fr" ? "Voir mes favoris" : "Review saved trips"}
                </Link>
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  )
}
