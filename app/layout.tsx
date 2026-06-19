import type React from "react"
import type { Metadata, Viewport } from "next"
import { Plus_Jakarta_Sans, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"
import { publicEnv } from "@/lib/public-env"

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
})

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export const metadata: Metadata = {
  title: "SAFRGO - Premium Travel Platform",
  description: "Discover curated travel experiences and verified agencies on one premium platform.",
  keywords: ["travel platform", "verified agencies", "premium travel", "trip planning", "curated experiences"],
  metadataBase: new URL(publicEnv.appUrl),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: publicEnv.appUrl,
    title: "SAFRGO - Premium Travel Platform",
    description: "Discover curated travel experiences and verified agencies on one premium platform.",
    siteName: "SAFRGO",
    images: [
      {
        url: "/logo.png",
        width: 1200,
        height: 1200,
        alt: "SAFRGO Logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SAFRGO - Premium Travel Platform",
    description: "Discover curated travel experiences and verified agencies on one premium platform.",
    images: ["/logo.png"],
  },
  icons: {
    icon: [
      { url: "/icon.png", sizes: "any" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-icon.png",
  },
}

export const viewport: Viewport = {
  themeColor: "#0f172a",
  width: "device-width",
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
  <html lang="en" className={`${plusJakarta.variable} ${geistMono.variable}`}>
      <body className="bg-background font-sans antialiased text-foreground">
        {children}
        <Analytics />
      </body>
    </html>
  )
}
