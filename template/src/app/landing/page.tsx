import { redirect } from "next/navigation"

// Kept so existing /landing links keep working; the landing page now lives at "/".
export default function LandingPage() {
  redirect("/")
}
