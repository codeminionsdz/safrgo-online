import { Shield, BadgeCheck, MessageCircle, Globe, Sparkles } from "@/components/icons"

const features = [
  {
    icon: Shield,
    title: "وكالات محلية معتمدة",
    description: "تعمل في السوق المحلي وتعرف أفضل طرق السفر داخل الجزائر وتونس.",
  },
  {
    icon: BadgeCheck,
    title: "غوث مباشر",
    description: "تواصل سريع مع الوكالات لتخصيص الرحلات حسب ميزانيتك والوقت المتاح.",
  },
  {
    icon: MessageCircle,
    title: "خبرة ثقافية",
    description: "رحلات مركزة على الطعام المحلي، الأسواق، والجولات الواقعية.",
  },
  {
    icon: Globe,
    title: "رحلات الجوار",
    description: "عروض خاصة للجزائر وتونس والوجهات الحدودية القريبة.",
  },
  {
    icon: Sparkles,
    title: "تجربة إنسانية",
    description: "سوق يشعر بأنه محلي، عملي، وغير مبالغ فيه.",
  },
]

export function LandingFeatures() {
  return (
    <section className="py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mx-auto mb-16 max-w-3xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-border/60 bg-background/70 px-4 py-2 text-sm font-medium text-primary shadow-sm">
            <BadgeCheck className="h-4 w-4" />
            المنصة المحلية
          </div>
          <h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            مصممة للثقة، الرحلات الواقعية، والتجربة المحلية
          </h2>
          <p className="mt-4 text-lg leading-8 text-muted-foreground">
            SAFRGO يربطك بوكالات محلية، خيارات حقيقية، وواجهة بسيطة تجعل البحث عن الرحلات سلساً وقريباً من الواقع.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-5">
          {features.map((feature, index) => (
            <div
              key={index}
              className="group rounded-3xl border border-border/60 bg-background/80 p-6 shadow-sm backdrop-blur transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary transition-all duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
                <feature.icon className="h-6 w-6" />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-foreground">{feature.title}</h3>
              <p className="text-sm leading-7 text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
