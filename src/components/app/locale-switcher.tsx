"use client"

import { useLocale, useTranslations } from "next-intl"
import { usePathname, useRouter } from "@/i18n/navigation"
import { routing } from "@/i18n/routing"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export function LocaleSwitcher() {
  const t = useTranslations("NavBar")
  const locale = useLocale()
  const router = useRouter()
  const pathname = usePathname()

  function handleChange(nextLocale: string) {
    router.replace(pathname, { locale: nextLocale })
  }

  return (
    <Select value={locale} onValueChange={(v) => v && handleChange(v)}>
      <SelectTrigger aria-label={t("language")} className="w-[70px]">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {routing.locales.map((l) => (
          <SelectItem key={l} value={l}>
            {l.toUpperCase()}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
