import type { Metadata } from "next"
import { AboutPage } from "@/components/landing/about-page"

export const metadata: Metadata = {
  title: "About SAFRGO | Premium Travel Platform",
  description: "Learn how SAFRGO helps travelers discover curated experiences and verified agencies.",
  keywords: ["about SAFRGO", "travel platform", "verified agencies", "travel safety", "curated experiences"],
  openGraph: {
    title: "About SAFRGO | Premium Travel Platform",
    description: "Making travel discovery more curated, trusted, and seamless.",
    type: "website",
    images: ['/logo.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: "About SAFRGO | Premium Travel Platform",
    description: "Making travel discovery more curated, trusted, and seamless.",
    images: ['/logo.png'],
  },
}

export default function About() {
  return <AboutPage />
}
