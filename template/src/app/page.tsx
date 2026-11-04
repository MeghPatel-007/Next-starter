import type { Metadata } from "next"
import { LandingPageContent } from "./landing/landing-page-content"

export const metadata: Metadata = {
  title: "Next-starter - Modern Admin Dashboard Template",
  description:
    "A beautiful and comprehensive admin dashboard template built with React, Next.js, TypeScript, and shadcn/ui. Perfect for building modern web applications.",
  keywords: [
    "admin dashboard",
    "react",
    "nextjs",
    "typescript",
    "shadcn/ui",
    "tailwind css",
  ],
  openGraph: {
    title: "Next-starter - Modern Admin Dashboard Template",
    description:
      "A beautiful and comprehensive admin dashboard template built with React, Next.js, TypeScript, and shadcn/ui.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Next-starter - Modern Admin Dashboard Template",
    description:
      "A beautiful and comprehensive admin dashboard template built with React, Next.js, TypeScript, and shadcn/ui.",
  },
}

export default function HomePage() {
  return <LandingPageContent />
}
