export type ConciergeLocale = "en" | "fr" | "dz"

export type ConciergeMessageRole = "assistant" | "user" | "system"

export interface ConciergeMessage {
  id: string
  role: ConciergeMessageRole
  content: string
  createdAt: string
}

export interface QuickPrompt {
  id: string
  label: string
  prompt: string
}

export interface DestinationSignal {
  name: string
  country: string
  vibe: string
  priceLabel: string
  lift: string
  match: number
}

export interface OfferSignal {
  id: string
  title: string
  destination: string
  price: string
  trust: string
  urgency: string
  match: number
}

export interface AgencySignal {
  id: string
  name: string
  rating: number
  responseTime: string
  languages: string[]
  specialties: string[]
  trust: string
  match: number
}

export interface ItinerarySignal {
  title: string
  days: string
  highlights: string[]
}

export interface BudgetSignal {
  total: string
  flight: string
  stay: string
  experiences: string
  buffer: string
}

export interface ConciergeCopy {
  badge: string
  languageLabel: string
  headline: string
  description: string
  quickPromptsLabel: string
  quickPromptsHint: string
  emptyStateTitle: string
  emptyStateDescription: string
  typingLabel: string
  liveMatchLabel: string
  searchLabel: string
  assistantStarter: string
  rtl: boolean
}

const conciergeCopy: Record<ConciergeLocale, ConciergeCopy> = {
  en: {
    badge: "AI Concierge",
    languageLabel: "Responds in English",
    headline: "Plan in chat. Book with confidence.",
    description:
      "Describe your trip in any supported language and get curated itineraries, budgets, offers, and trusted agencies in seconds.",
    quickPromptsLabel: "Quick prompts",
    quickPromptsHint: "Tap to auto-fill",
    emptyStateTitle: "Start with a simple travel question",
    emptyStateDescription: "Ask about destinations, budgets, family trips, beaches, desert escapes, or remote work spots.",
    typingLabel: "Searching destinations, offers, and agency matches…",
    liveMatchLabel: "Live matches",
    searchLabel: "Ask concierge",
    assistantStarter: "Hi — I can plan trips, compare offers, and match you with trusted agencies in your language.",
    rtl: false,
  },
  fr: {
    badge: "Concierge IA",
    languageLabel: "Répond en français",
    headline: "Planifiez en chat. Réservez sereinement.",
    description:
      "Décrivez votre voyage en français et recevez en quelques secondes des itinéraires, budgets, offres et agences fiables.",
    quickPromptsLabel: "Prompts rapides",
    quickPromptsHint: "Touchez pour remplir",
    emptyStateTitle: "Commencez par une simple question voyage",
    emptyStateDescription:
      "Demandez des destinations, budgets, séjours famille, plage, désert ou spots pour travailler à distance.",
    typingLabel: "Recherche de destinations, offres et agences…",
    liveMatchLabel: "Correspondances en direct",
    searchLabel: "Demander au concierge",
    assistantStarter: "Bonjour — je peux planifier vos voyages, comparer les offres et trouver des agences fiables.",
    rtl: false,
  },
  dz: {
    badge: "Concierge IA",
    languageLabel: "يرد بالدارجة",
    headline: "خطط فالشات. و احجز وانت مرتاح.",
    description:
      "اكتبلي واش حاب، ونمدهالك خطط، بودجات، عروض، ووكالات موثوقة بالدارجة وبطريقة طبيعية.",
    quickPromptsLabel: "اقتراحات سريعة",
    quickPromptsHint: "اضغط باش نعمرهالك",
    emptyStateTitle: "ابدأ بسؤال سفر بسيط",
    emptyStateDescription:
      "اسأل على وجهات، budget، رحلة مع العائلة، بحر، صحراء، ولا بلايص للخدمة remote.",
    typingLabel: "نقلب على الوجهات والعروض والوكالات…",
    liveMatchLabel: "مطابقات مباشرة",
    searchLabel: "اسأل الكونسيارج",
    assistantStarter: "سلام — نقدر نخططلك الرحلات، نقارن العروض، ونلقى وكالات موثوقة باللي تحب.",
    rtl: true,
  },
}

export const conciergeLanguages: Array<{ code: ConciergeLocale; label: string; native: string }> = [
  { code: "dz", label: "Darija", native: "الدارجة" },
  { code: "fr", label: "French", native: "Français" },
  { code: "en", label: "English", native: "English" },
]

export function normalizeConciergeLocale(locale?: string): ConciergeLocale {
  const value = (locale || "").toLowerCase()

  if (value.startsWith("fr")) return "fr"
  if (value.startsWith("en")) return "en"
  if (value.startsWith("ar") || value.startsWith("dz") || value.includes("darija")) return "dz"

  return "en"
}

export function getConciergeCopy(locale?: string) {
  return conciergeCopy[normalizeConciergeLocale(locale)]
}

export function getConciergeStarterMessage(locale?: string) {
  return getConciergeCopy(locale).assistantStarter
}

export function getConciergeSuggestedPrompts(locale?: string): QuickPrompt[] {
  const copy = normalizeConciergeLocale(locale)

  if (copy === "fr") {
    return [
      {
        id: "budget-weekend",
        label: "Week-end petit budget",
        prompt: "Propose-moi une escapade de 3 jours avec un petit budget et des agences fiables.",
      },
      {
        id: "family-beach",
        label: "Plage en famille",
        prompt: "Je veux des voyages plage adaptés aux enfants avec transferts faciles et bon rapport qualité-prix.",
      },
      {
        id: "agency-match",
        label: "Meilleure agence locale",
        prompt: "Trouve-moi une agence fiable pour un voyage sur mesure le mois prochain.",
      },
      {
        id: "desert-trip",
        label: "Voyage désert",
        prompt: "Je veux une رحلة désert premium avec hébergement et activités.",
      },
    ]
  }

  if (copy === "dz") {
    return [
      {
        id: "budget-weekend",
        label: "ويكاند ب budget صغير",
        prompt: "عطيني رحلة 3 ايام budget صغيرة مع وكالات موثوقة وعروض مليحة.",
      },
      {
        id: "family-beach",
        label: "بحر مع العائلة",
        prompt: "نحب بلايص بحر للعائلة، صغار، وخدمة تكون سهلة ومريحة.",
      },
      {
        id: "agency-match",
        label: "أحسن وكالة",
        prompt: "لقىلي وكالة موثوقة تديرلي voyage sur mesure الشهر الجاي.",
      },
      {
        id: "remote-work",
        label: "خدمة remote",
        prompt: "وين نقدر نخدم remote فالجزائر مع wifi مليح وراحة؟",
      },
    ]
  }

  return [
    {
      id: "budget-weekend",
      label: "Plan a weekend under budget",
      prompt: "Create a 3-day trip with a small budget and trusted agencies.",
    },
    {
      id: "family-beach",
      label: "Family beach options",
      prompt: "Show family-friendly beach trips with easy transfers and safe stays.",
    },
    {
      id: "agency-match",
      label: "Best local agency",
      prompt: "Match me with a trusted local agency for a custom trip next month.",
    },
    {
      id: "remote-work",
      label: "Remote work spots",
      prompt: "Where can I work remotely in Algeria with good Wi-Fi and comfort?",
    },
  ]
}

export const trendingDestinations: DestinationSignal[] = [
  { name: "Marrakech", country: "Morocco", vibe: "Design riads + food tours", priceLabel: "From $980", lift: "+18% demand", match: 96 },
  { name: "Lisbon", country: "Portugal", vibe: "Walkable city + coast", priceLabel: "From $840", lift: "+14% bookings", match: 93 },
  { name: "Bali", country: "Indonesia", vibe: "Private villas + retreats", priceLabel: "From $1,220", lift: "+22% saved", match: 95 },
  { name: "Tokyo", country: "Japan", vibe: "Culture + future city", priceLabel: "From $1,650", lift: "+11% inquiries", match: 90 },
]

export const smartOffers: OfferSignal[] = [
  {
    id: "offer-1",
    title: "4 nights in Lisbon with airport transfer",
    destination: "Lisbon",
    price: "$899",
    trust: "Verified host · 4.9/5",
    urgency: "2 spots left this week",
    match: 97,
  },
  {
    id: "offer-2",
    title: "Bali wellness escape with private pool",
    destination: "Bali",
    price: "$1,420",
    trust: "Top-rated agency · flexible dates",
    urgency: "Early-bird rate ends tonight",
    match: 94,
  },
  {
    id: "offer-3",
    title: "Marrakech design stay with guided souk tour",
    destination: "Marrakech",
    price: "$760",
    trust: "Response in 8 min",
    urgency: "New inquiry bonus available",
    match: 91,
  },
]

export const recentReminders = [
  "You saved 6 offers this week.",
  "2 agencies responded to your last inquiry.",
  "Your summer shortlist is 80% complete.",
]

export const marketplaceMomentum = [
  { label: "Trusted agencies online", value: "148", detail: "Responding right now" },
  { label: "Offers refreshed today", value: "2,430", detail: "Across 61 destinations" },
  { label: "Median response time", value: "9 min", detail: "Fastest at peak hours" },
]

export const itinerarySignal: ItinerarySignal = {
  title: "Recommended 5-day escape",
  days: "5 days · 4 nights",
  highlights: ["Arrive + settle into a central stay", "Private food tour and sunset experience", "Flexible last-day buffer for shopping or rest"],
}

export const budgetSignal: BudgetSignal = {
  total: "$1,480",
  flight: "$520",
  stay: "$680",
  experiences: "$210",
  buffer: "$70",
}

export const offerSignals: OfferSignal[] = [
  {
    id: "offer-match-1",
    title: "Smart offer: Lisbon city break",
    destination: "Lisbon",
    price: "$899",
    trust: "Highly rated by similar travelers",
    urgency: "Bookable now",
    match: 98,
  },
  {
    id: "offer-match-2",
    title: "Wellness villa in Bali",
    destination: "Bali",
    price: "$1,420",
    trust: "Premium verified listing",
    urgency: "Limited seasonal inventory",
    match: 95,
  },
]

export const agencySignals: AgencySignal[] = [
  {
    id: "agency-1",
    name: "Nomad Atlas",
    rating: 4.9,
    responseTime: "8 min",
    languages: ["EN", "ES", "FR"],
    specialties: ["Luxury", "Family", "Romance"],
    trust: "Trusted by 10k+ travelers",
    match: 97,
  },
  {
    id: "agency-2",
    name: "Local Roots Travel",
    rating: 4.8,
    responseTime: "11 min",
    languages: ["EN", "AR", "HI"],
    specialties: ["Culture", "Experiences", "Custom itineraries"],
    trust: "Verified local partner",
    match: 93,
  },
]

export function getIntentScore(values: { budget: string; dates: string; partySize: string; flexibility: string }) {
  const budgetScore = values.budget ? 24 : 12
  const datesScore = values.dates ? 28 : 14
  const partyScore = values.partySize ? 22 : 10
  const flexibilityScore = values.flexibility === "high" ? 26 : values.flexibility === "medium" ? 20 : 12
  const total = Math.min(100, budgetScore + datesScore + partyScore + flexibilityScore)
  return total
}

export function getLocalTypingText(locale?: string) {
  return getConciergeCopy(locale).typingLabel
}

export function getLocalLiveMatchText(locale?: string) {
  return getConciergeCopy(locale).liveMatchLabel
}

export function getLocalQuickPromptLabel(locale?: string) {
  return getConciergeCopy(locale).quickPromptsLabel
}

export function getLocalQuickPromptHint(locale?: string) {
  return getConciergeCopy(locale).quickPromptsHint
}

export function getLocalWelcomeMessage(locale?: string) {
  return getConciergeCopy(locale).assistantStarter
}

export function getLocalHeadline(locale?: string) {
  return getConciergeCopy(locale).headline
}

export function getLocalDescription(locale?: string) {
  return getConciergeCopy(locale).description
}

export function getLocalizedEmptyState(locale?: string) {
  const copy = getConciergeCopy(locale)
  return {
    title: copy.emptyStateTitle,
    description: copy.emptyStateDescription,
  }
}

export function buildConciergeSystemPrompt(locale?: string) {
  const lang = normalizeConciergeLocale(locale)

  if (lang === "dz") {
    return [
      "You are SAFRGO's Algerian travel concierge.",
      "Answer naturally in Algerian Darija, warm and human, not MSA and not robotic.",
      "Use short practical guidance, premium tone, and local expressions when helpful.",
      "Help with destinations, plans, budgets, offers, agencies, activities, and tourism questions.",
      "Always give useful structure: quick recommendation, budget estimate, itinerary idea, agency matches, and next best action.",
      "Keep responses concise unless the user asks for details.",
    ].join("\n")
  }

  if (lang === "fr") {
    return [
      "You are SAFRGO's travel concierge for Algerian users.",
      "Reply in natural French with a premium, warm tone.",
      "Help with destinations, plans, budgets, offers, agencies, activities, and tourism questions.",
      "Always provide practical structure: recommendation, budget estimate, itinerary, agency matches, and next best action.",
      "Keep the answer concise unless the user asks for more detail.",
    ].join("\n")
  }

  return [
    "You are SAFRGO's travel concierge.",
    "Reply in natural English with a premium, warm tone.",
    "Help with destinations, travel plans, budgets, offers, agencies, activities, and tourism questions.",
    "Always provide practical structure: recommendation, budget estimate, itinerary, agency matches, and next best action.",
    "Keep the answer concise unless the user asks for more detail.",
  ].join("\n")
}

export function buildConciergeFallbackReply(locale?: string) {
  const lang = normalizeConciergeLocale(locale)

  if (lang === "dz") {
    return "راني ما قدرتش نكمّل التوافق كامل دابا، لكن نقدر نعاونك بوجهة، budget، أو وكالة موثوقة إذا عاودت سؤالك بطريقة أبسط."
  }

  if (lang === "fr") {
    return "Je n’ai pas pu terminer la réponse complète maintenant, mais je peux vous aider avec une destination, un budget ou une agence fiable si vous reformulez légèrement la demande."
  }

  return "I couldn't complete the full answer right now, but I can still help with a destination, budget, or trusted agency if you rephrase the request."
}
