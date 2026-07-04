"use client"

import { useTranslations } from "next-intl"
import type { User } from "@supabase/supabase-js"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Link, useRouter } from "@/i18n/navigation"
import { LocaleSwitcher } from "@/components/app/locale-switcher"

export function NavBar({ user }: { user: User }) {
  const t = useTranslations("NavBar")
  const router = useRouter()
  const supabase = createClient()

  async function signOut() {
    await supabase.auth.signOut()
    router.push("/login")
    router.refresh()
  }

  return (
    <header className="border-b">
      <div className="container max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/dashboard" className="font-bold text-lg tracking-tight">
          TrExT
        </Link>
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground hidden sm:block">
            {user.user_metadata?.full_name ?? user.email}
          </span>
          <LocaleSwitcher />
          <Button variant="ghost" size="sm" onClick={signOut}>
            {t("signOut")}
          </Button>
        </div>
      </div>
    </header>
  )
}
