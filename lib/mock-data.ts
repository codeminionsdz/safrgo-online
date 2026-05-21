// Mock data for SAFRGO travel application

import { markAsSeeded } from "@/lib/seed-utils"

export interface Agency {
  id: string
  name: string
  slug: string
  logo: string
  coverImage: string
  description: string
  location: string
  rating: number
  reviewCount: number
  verified: boolean
  specialties: string[]
  followerCount: number
  offerCount: number
  responseTime: string
  joinedDate: string
  is_seeded?: boolean
  data_origin?: string | null
}

export interface Offer {
  id: string
  agencyId: string
  agency?: Agency
  title: string
  destination: string
  country: string
  image: string
  images: string[]
  price: number
  originalPrice?: number
  currency: string
  duration: string
  description: string
  highlights: string[]
  included: string[]
  notIncluded: string[]
  category: string
  rating: number
  reviewCount: number
  savedCount: number
  featured: boolean
  departureDate?: string
  maxGroupSize?: number
  views?: number
  inquiries?: number
  is_seeded?: boolean
  data_origin?: string | null
}

export interface User {
  id: string
  name: string
  email: string
  avatar: string
  role: "traveler" | "agency" | "admin"
  savedOffers: string[]
  followedAgencies: string[]
  bio?: string
}

export interface Message {
  id: string
  senderId: string
  receiverId: string
  offerId?: string
  content: string
  timestamp: string
  read: boolean
  type: "text" | "image"
}

export interface Conversation {
  id: string
  participants: string[]
  lastMessage: Message
  unreadCount: number
  offerId?: string
}

export interface Review {
  id: string
  offerId?: string
  agencyId?: string
  authorName: string
  rating: number
  text: string
  photos?: string[]
  created_at: string
}

export const mockAgencies: Agency[] = [
  markAsSeeded({
    id: "ag-alsafar",
    name: "Alsafar Voyages",
    slug: "alsafar-voyages",
    logo: "/agencies/alsafar-logo.svg",
    coverImage: "/agencies/alsafar-cover.svg",
    description:
      "وكالة محلية متخصصة في رحلات عائلية وجولات داخلية في الجزائر. خبرة محلية وتركيز على الراحة والتجربة الثقافية.",
    location: "Algiers, Algeria",
    rating: 4.7,
    reviewCount: 128,
    verified: true,
    specialties: ["Local Tours", "Family", "Cultural"],
    followerCount: 4200,
    offerCount: 12,
    responseTime: "< 6 hours",
    joinedDate: "2021-06-12",
  }),
  markAsSeeded({
    id: "ag-merzoug",
    name: "Sahara Merzouq Tours",
    slug: "sahara-merzoug",
    logo: "/agencies/merzoug-logo.svg",
    coverImage: "/agencies/merzoug-cover.svg",
    description:
      "متخصصون في رحلات الصحراء جنوب الجزائر: تغطية تيمينصاو إلى تمنراست وجولات رملية مع مرشدين محليين.",
    location: "Tamanrasset, Algeria",
    rating: 4.9,
    reviewCount: 64,
    verified: false,
    specialties: ["Sahara", "Desert Tours", "Camping"],
    followerCount: 980,
    offerCount: 6,
    responseTime: "< 12 hours",
    joinedDate: "2022-11-02",
  }),
  markAsSeeded({
    id: "ag-elhijra",
    name: "El-Hijra Omra & Travel",
    slug: "el-hijra-omra",
    logo: "/agencies/el-hijra-logo.svg",
    coverImage: "/agencies/el-hijra-cover.svg",
    description:
      "خدمات حج وعمرة منظمة ومهنية، باقات جماعية وخاصة مع مراعاة التسهيلات والدعم اللوجستي.",
    location: "Oran, Algeria",
    rating: 4.6,
    reviewCount: 210,
    verified: true,
    specialties: ["Omra", "Religious Travel", "Group Trips"],
    followerCount: 5400,
    offerCount: 8,
    responseTime: "< 24 hours",
    joinedDate: "2017-02-20",
  }),
  markAsSeeded({
    id: "ag-bejaia-adventures",
    name: "Bejaia Adventures",
    slug: "bejaia-adventures",
    logo: "/agencies/bejaia-logo.svg",
    coverImage: "/agencies/bejaia-cover.svg",
    description:
      "موجهة للشباب والطلاب: رحلات شاطئية، أنشطة مائية، ونزهات نهاية الأسبوع بأسعار معقولة.",
    location: "Bejaia, Algeria",
    rating: 4.4,
    reviewCount: 48,
    verified: false,
    specialties: ["Student Trips", "Beach", "Weekend"],
    followerCount: 760,
    offerCount: 10,
    responseTime: "< 48 hours",
    joinedDate: "2023-04-01",
  }),
  markAsSeeded({
    id: "ag-constantine-premium",
    name: "Constantine Premium Travel",
    slug: "constantine-premium",
    logo: "/agencies/constantine-logo.svg",
    coverImage: "/agencies/constantine-cover.svg",
    description:
      "خدمات سياحية متميزة في الشرق الجزائري وجولات ثقافية راقية مع مرافقين محترفين.",
    location: "Constantine, Algeria",
    rating: 4.85,
    reviewCount: 312,
    verified: true,
    specialties: ["Cultural", "Luxury Local", "Private Tours"],
    followerCount: 8200,
    offerCount: 18,
    responseTime: "< 4 hours",
    joinedDate: "2016-08-30",
  }),
  markAsSeeded({
    id: "ag-tunis-connector",
    name: "Tunis Medina Travel",
    slug: "tunis-medina-travel",
    logo: "/agencies/maghreb-logo.svg",
    coverImage: "/agencies/maghreb-cover.svg",
    description:
      "منظم رحلات محلي في تونس العاصمة، متخصص في جولات الساحة، الأسواق، والسفر عبر الحدود إلى الجزائر.",
    location: "Tunis, Tunisia",
    rating: 4.6,
    reviewCount: 114,
    verified: true,
    specialties: ["Tunis", "Day Trips", "Market Tours"],
    followerCount: 2300,
    offerCount: 9,
    responseTime: "< 10 hours",
    joinedDate: "2019-05-14",
  }),
]

export const mockOffers: Offer[] = [
  markAsSeeded({
    id: "of-1",
    agencyId: "ag-alsafar",
    title: "جولة الجزائر التاريخية - يومين",
    destination: "Algiers",
    country: "Algeria",
    image: "/offers/algiers-city.svg",
    images: ["/offers/algiers-city.svg", "/offers/casbah.svg"],
    price: 18500,
    currency: "DZD",
    duration: "2 days / 1 night",
    description:
      "جولة موجهة للعائلات لاستكشاف القصبة، المتاحف، وتجربة المأكولات الجزائرية المحلية. إقامة بسيطة ومريحة.",
    highlights: ["جولة بالقصبة", "زيارة المتحف الوطني", "عشاء محلي"],
    included: ["الإقامة", "وجبة إفطار", "المرشد المحلي", "تنقيلات المطار المحلية"],
    notIncluded: ["تذاكر الطيران الدولية", "مصاريف شخصية"],
    category: "Cultural",
    rating: 4.6,
    reviewCount: 24,
    savedCount: 180,
    featured: true,
    departureDate: "2025-07-10",
    maxGroupSize: 16,
    views: 1420,
    inquiries: 8,
  }),
  markAsSeeded({
    id: "of-2",
    agencyId: "ag-merzoug",
    title: "مغامرة صحراء تمنراست - 4 أيام",
    destination: "Tamanrasset & Djanet",
    country: "Algeria",
    image: "/offers/tamanrasset-dunes.svg",
    images: ["/offers/tamanrasset-dunes.svg", "/offers/djanet-arches.svg"],
    price: 95000,
    currency: "DZD",
    duration: "4 days / 3 nights",
    description:
      "رحلة صحراوية مع مخيمات رملية ومرافقة مرشدين محليين، مناسبة للمغامرين الباحثين عن تجربة شبه بدوية حقيقية.",
    highlights: ["مخيم ليلي في الكثبان", "زيارة الواحات المحلية", "تسلق الكثبان عند الغروب"],
    included: ["الإقامة في المخيم", "وجبات", "تجهيزات التخييم الأساسية", "مرشد محلي"],
    notIncluded: ["النقل إلى نقطة الانطلاق", "مصاريف شخصية"],
    category: "Adventure",
    rating: 4.9,
    reviewCount: 46,
    savedCount: 640,
    featured: true,
    departureDate: "2025-08-01",
    maxGroupSize: 10,
    views: 5480,
    inquiries: 32,
  }),
  markAsSeeded({
    id: "of-3",
    agencyId: "ag-elhijra",
    title: "باقات عمرة جماعية - موسم 2025",
    destination: "Mecca",
    country: "Saudi Arabia",
    image: "/offers/omra-group.svg",
    images: ["/offers/omra-group.svg"],
    price: 240000,
    currency: "DZD",
    duration: "7 days",
    description:
      "باقات منظمة تشمل التأشيرات، الإقامة القريبة، والتنقلات. مناسبة للمجموعات والعائلات مع دعم لوجستي كامل.",
    highlights: ["فيزا وترتيبات المطار", "إقامة قريبة من الحرم", "مرشدين عرب"],
    included: ["الفيزا", "الإقامة", "التنقلات الداخلية", "مرافقة"],
    notIncluded: ["المصروف الشخصي"],
    category: "Religious",
    rating: 4.5,
    reviewCount: 98,
    savedCount: 320,
    featured: false,
    departureDate: "2025-03-20",
    maxGroupSize: 40,
    views: 2200,
    inquiries: 15,
  }),
  markAsSeeded({
    id: "of-4",
    agencyId: "ag-bejaia-adventures",
    title: "شاطئ جيجل - نهاية أسبوع للطلاب",
    destination: "Jijel",
    country: "Algeria",
    image: "/offers/jijel-beach.svg",
    images: ["/offers/jijel-beach.svg", "/offers/jijel-cliffs.svg"],
    price: 12000,
    currency: "DZD",
    duration: "2 days / 1 night",
    description:
      "عرض موجه للطلاب يشمل نقل، إقامة بسيطة، وأنشطة شاطئية بأسعار مناسبة.",
    highlights: ["رحلات بحرية قصيرة", "شواء على الشاطئ", "أنشطة شاطئية"],
    included: ["النقل من المدينة الأم", "الإقامة", "وجبة إفطار"],
    notIncluded: ["مشروبات إضافية"],
    category: "Beach",
    rating: 4.2,
    reviewCount: 12,
    savedCount: 74,
    featured: false,
    departureDate: "2025-06-05",
    maxGroupSize: 30,
    views: 860,
    inquiries: 6,
  }),
  markAsSeeded({
    id: "of-5",
    agencyId: "ag-constantine-premium",
    title: "جولة قسنطينة الثقافية - 3 أيام",
    destination: "Constantine",
    country: "Algeria",
    image: "/offers/constantine-bridges.svg",
    images: ["/offers/constantine-bridges.svg", "/offers/constantine-museum.svg"],
    price: 49000,
    currency: "DZD",
    duration: "3 days / 2 nights",
    description:
      "تجربة مميزة بجولات مشي، مطاعم محلية، وزيارات للمواقع التاريخية في قسنطينة.",
    highlights: ["جولة جسر سيدي مسيد", "سوق محلي وتجربة طعام"],
    included: ["فنادق 4 نجوم", "وجبات مختارة", "مرشد متخصص"],
    notIncluded: ["النقل الدولي"],
    category: "Cultural",
    rating: 4.8,
    reviewCount: 64,
    savedCount: 410,
    featured: true,
    departureDate: "2025-09-01",
    maxGroupSize: 12,
    views: 3200,
    inquiries: 22,
  }),
  markAsSeeded({
    id: "of-6",
    agencyId: "ag-tunis-connector",
    title: "رحلة يومية إلى تونس - ترتيب كامل",
    destination: "Tunis",
    country: "Tunisia",
    image: "/offers/tunis-medina.svg",
    images: ["/offers/tunis-medina.svg"],
    price: 34000,
    currency: "DZD",
    duration: "1 day",
    description:
      "رحلة منظمة ليوم واحد إلى تونس العاصمة تتضمن مرشد محلي وتذاكر عبور الحدود وتسوق خفيف.",
    highlights: ["جولة في الساحة", "زيارة السوق"],
    included: ["النقل", "مرشد محلي", "تذاكر العبور"],
    notIncluded: ["المشتريات الشخصية"],
    category: "Day Trip",
    rating: 4.5,
    reviewCount: 30,
    savedCount: 210,
    featured: false,
    departureDate: "2025-05-20",
    maxGroupSize: 40,
    views: 1800,
    inquiries: 10,
  }),
  markAsSeeded({
    id: "of-7",
    agencyId: "ag-tunis-connector",
    title: "اكتشف سيدي بوسعيد وقرطاج - يوم كامل",
    destination: "Carthage & Sidi Bou Said",
    country: "Tunisia",
    image: "/offers/tunis-medina.svg",
    images: ["/offers/tunis-medina.svg"],
    price: 42000,
    currency: "DZD",
    duration: "1 day",
    description:
      "رحلة صباحية إلى سيدي بوسعيد وقرطاج، مع مرشد محلي يشرح التاريخ ويأخذك إلى مقاهي المكسرة وأسواق الحرف اليدوية.",
    highlights: ["قهوة في سيدي بوسعيد", "زيارة آثار قرطاج", "تجربة مطاعم تونسية"],
    included: ["النقل", "مرشد محلي", "رسوم الدخول"],
    notIncluded: ["المشتريات الشخصية", "وجبات الغداء غير المدرجة"],
    category: "Cultural",
    rating: 4.7,
    reviewCount: 28,
    savedCount: 260,
    featured: true,
    departureDate: "2025-08-15",
    maxGroupSize: 18,
    views: 2180,
    inquiries: 14,
  }),
]

export const mockUser: User = {
  id: "user-1",
  name: "فاطمة بن طالب",
  email: "fatima.bentaleb@example.com",
  avatar: "/profiles/fatima.svg",
  role: "traveler",
  savedOffers: ["of-1", "of-5"],
  followedAgencies: ["ag-alsafar", "ag-constantine-premium"],
  bio: "مهتمة بالسفر العائلي واكتشاف مواقعنا المحلية. أحب الرحلات القصيرة ونزهات نهاية الأسبوع.",
}

export const mockConversations: Conversation[] = [
  {
    id: "conv-1",
    participants: ["user-1", "ag-alsafar"],
    lastMessage: {
      id: "msg-1",
      senderId: "ag-alsafar",
      receiverId: "user-1",
      offerId: "of-1",
      content: "مرحبا فاطمة! جولة الجزائر التاريخية لديها توفر في يوليو. هل تودين حجز مكاناً لعائلتك؟",
      timestamp: "2025-01-07T14:30:00Z",
      read: false,
      type: "text",
    },
    unreadCount: 1,
    offerId: "of-1",
  },
  {
    id: "conv-2",
    participants: ["user-1", "ag-constantine-premium"],
    lastMessage: {
      id: "msg-2",
      senderId: "user-1",
      receiverId: "ag-constantine-premium",
      offerId: "of-5",
      content: "ما أفضل وقت لزيارة قسنطينة والاستمتاع بالطقس الجميل؟",
      timestamp: "2025-01-06T09:15:00Z",
      read: true,
      type: "text",
    },
    unreadCount: 0,
    offerId: "of-5",
  },
]

export const mockReviews: Review[] = [
  {
    id: "r-1",
    offerId: "of-1",
    agencyId: "ag-alsafar",
    authorName: "أحمد بن صالح",
    rating: 5,
    text: "تجربة رائعة مع مرشدين ودودين. تنظيم ممتاز والأسعار ملائمة.",
    photos: ["/reviews/alsafar-1.jpg"],
    created_at: "2025-02-12T10:00:00Z",
  },
  {
    id: "r-2",
    offerId: "of-2",
    agencyId: "ag-merzoug",
    authorName: "ليلى المسعود",
    rating: 5,
    text: "ليلة في الصحراء لا تُنسى — مخيم جميل وخدمة محترفة.",
    photos: ["/reviews/merzoug-1.jpg", "/reviews/merzoug-2.jpg"],
    created_at: "2025-03-01T08:15:00Z",
  },
  {
    id: "r-3",
    offerId: "of-5",
    agencyId: "ag-constantine-premium",
    authorName: "سماح",
    rating: 4,
    text: "جولة ثقافية ممتازة مع دليل مؤدب وطعام محلي لذيذ.",
    photos: [],
    created_at: "2025-01-20T12:30:00Z",
  },
  {
    id: "r-4",
    offerId: "of-4",
    agencyId: "ag-bejaia-adventures",
    authorName: "يوسف",
    rating: 4,
    text: "رحلة ممتعة للطلاب، الأنشطة كانت مسلية والأسعار جيدة.",
    photos: ["/reviews/bejaia-1.jpg"],
    created_at: "2025-04-11T16:05:00Z",
  },
]

// Helper function to get offers with agency data
export function getOffersWithAgencies(): (Offer & { agency: Agency })[] {
  return mockOffers.map((offer) => ({
    ...offer,
    agency: mockAgencies.find((a) => a.id === offer.agencyId)!,
  }))
}

// Categories for filtering
export const categories = [
  { id: "all", name: "All", icon: "Globe" },
  { id: "cultural", name: "Cultural", icon: "Landmark" },
  { id: "adventure", name: "Adventure", icon: "Mountain" },
  { id: "beach", name: "Beach", icon: "Umbrella" },
  { id: "wildlife", name: "Wildlife", icon: "Bird" },
  { id: "romance", name: "Romance", icon: "Heart" },
]

// Popular destinations for landing page
export const popularDestinations = [
  { name: "الجزائر العاصمة", country: "Algeria", image: "/offers/algiers-city.svg", offerCount: 34 },
  { name: "قسنطينة", country: "Algeria", image: "/offers/constantine-bridges.svg", offerCount: 28 },
  { name: "تمنراست", country: "Algeria", image: "/offers/tamanrasset-dunes.svg", offerCount: 22 },
  { name: "جيجل", country: "Algeria", image: "/offers/jijel-beach.svg", offerCount: 19 },
  { name: "وهران", country: "Algeria", image: "/offers/jijel-cliffs.svg", offerCount: 16 },
  { name: "تونس", country: "Tunisia", image: "/offers/tunis-medina.svg", offerCount: 14 },
]

// Stats for landing page
export const platformStats = {
  agencies: 845,
  travelers: 68500,
  destinations: 42,
  countries: 3,
}

export const mockMessages: Message[] = [
  {
    id: "msg-1",
    senderId: "ag-alsafar",
    receiverId: "user-1",
    offerId: "of-1",
    content: "مرحبا فاطمة! جولة الجزائر التاريخية لديها توفر في يوليو. هل تودين حجز مكاناً لعائلتك؟",
    timestamp: "2025-01-07T14:30:00Z",
    read: false,
    type: "text",
  },
  {
    id: "msg-2",
    senderId: "user-1",
    receiverId: "ag-constantine-premium",
    offerId: "of-5",
    content: "ما أفضل وقت لزيارة قسنطينة والاستمتاع بالطقس الجميل؟",
    timestamp: "2025-01-06T09:15:00Z",
    read: true,
    type: "text",
  },
  {
    id: "msg-3",
    senderId: "ag-constantine-premium",
    receiverId: "user-1",
    offerId: "of-5",
    content: "أفضل وقت هو بين سبتمبر وأكتوبر عندما يكون الطقس معتدلاً جداً! قدمي طلب حجز الآن وسأحصل لك على خصم خاص.",
    timestamp: "2025-01-06T10:45:00Z",
    read: true,
    type: "text",
  },
]
