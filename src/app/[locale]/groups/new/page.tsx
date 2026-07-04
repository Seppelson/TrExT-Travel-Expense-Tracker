import { getLocale, getTranslations } from "next-intl/server"
import { createClient } from "@/lib/supabase/server"
import { redirect } from "@/i18n/navigation"
import { createGroup } from "@/actions/groups"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { NavBar } from "@/components/app/nav-bar"
import { CurrencySelect } from "@/components/app/currency-select"

export default async function NewGroupPage() {
  const t = await getTranslations("GroupsNew")
  const locale = await getLocale()

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return redirect({ href: "/login", locale })

  return (
    <div className="min-h-screen flex flex-col">
      <NavBar user={user} />
      <main className="flex-1 container max-w-lg mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>{t("title")}</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={createGroup} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="name">{t("groupName")}</Label>
                <Input id="name" name="name" placeholder={t("groupNamePlaceholder")} required />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="payout_currency">{t("settlementCurrency")}</Label>
                <CurrencySelect name="payout_currency" defaultValue="EUR" />
              </div>
              <Button type="submit" className="w-full">{t("createGroup")}</Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
