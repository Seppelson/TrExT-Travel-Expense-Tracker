"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"
import type { User } from "@supabase/supabase-js"
import { joinGroupWithAccount, joinGroupAsGuest } from "@/actions/groups"
import { Link, useRouter } from "@/i18n/navigation"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"

interface GroupStub {
  id: string
  name: string
  payout_currency: string
}

export function JoinGroupView({
  group,
  inviteCode,
  user,
}: {
  group: GroupStub | null
  inviteCode: string
  user: User | null
}) {
  const t = useTranslations("JoinGroupView")
  const router = useRouter()
  const [guestName, setGuestName] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!group) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <Card className="w-full max-w-sm text-center">
          <CardContent className="py-10">
            <p className="font-medium">{t("invalidInviteTitle")}</p>
            <p className="text-sm text-muted-foreground mt-1">{t("invalidInviteSubtitle")}</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  async function handleJoinWithAccount() {
    setLoading(true)
    try {
      await joinGroupWithAccount(inviteCode)
    } catch (err) {
      setError(err instanceof Error ? err.message : t("somethingWrong"))
      setLoading(false)
    }
  }

  async function handleJoinAsGuest(e: React.FormEvent) {
    e.preventDefault()
    if (!guestName.trim()) return
    setLoading(true)
    try {
      const groupId = await joinGroupAsGuest(inviteCode, guestName.trim())
      router.push(`/groups/${groupId}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : t("somethingWrong"))
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle>{t("joinTitle", { groupName: group.name })}</CardTitle>
          <CardDescription>{t("settlementCurrency", { currency: group.payout_currency })}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {error && <p className="text-sm text-destructive">{error}</p>}

          {user ? (
            <Button onClick={handleJoinWithAccount} disabled={loading} className="w-full">
              {loading ? t("joining") : t("joinAs", { name: user.user_metadata?.full_name ?? user.email })}
            </Button>
          ) : (
            <Link
              href={`/login?next=/join/${inviteCode}`}
              className={cn(buttonVariants({ variant: "outline" }), "w-full text-center")}
            >
              {t("signInToJoin")}
            </Link>
          )}

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">{t("orJoinAsGuest")}</span>
            </div>
          </div>

          <form onSubmit={handleJoinAsGuest} className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="guest-name">{t("yourName")}</Label>
              <Input
                id="guest-name"
                placeholder={t("yourNamePlaceholder")}
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
              />
            </div>
            <Button type="submit" variant="secondary" disabled={loading || !guestName.trim()}>
              {loading ? t("joining") : t("joinAsGuest")}
            </Button>
          </form>

          <p className="text-xs text-muted-foreground text-center">
            {t("guestNotice")}
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
