import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export default function LandingPage() {
  const t = useTranslations("LandingPage")

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 px-4 text-center">
      <div className="flex flex-col items-center gap-3">
        <span className="text-5xl font-bold tracking-tight">{t("appName")}</span>
        <p className="text-muted-foreground text-lg">{t("tagline")}</p>
        <p className="max-w-md text-sm text-muted-foreground">{t("description")}</p>
      </div>

      <div className="flex gap-3">
        <Link href="/login" className={cn(buttonVariants())}>
          {t("getStarted")}
        </Link>
        <Link href="/login" className={cn(buttonVariants({ variant: "outline" }))}>
          {t("logIn")}
        </Link>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-6 text-sm text-muted-foreground max-w-lg">
        <div className="flex flex-col gap-1 items-center">
          <span className="text-2xl">🌍</span>
          <span>{t("featureMultiCurrency")}</span>
        </div>
        <div className="flex flex-col gap-1 items-center">
          <span className="text-2xl">⚡</span>
          <span>{t("featureLiveRates")}</span>
        </div>
        <div className="flex flex-col gap-1 items-center">
          <span className="text-2xl">🧮</span>
          <span>{t("featureMinimalTransfers")}</span>
        </div>
      </div>
    </div>
  )
}
