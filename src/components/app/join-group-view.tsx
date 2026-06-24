"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import type { User } from "@supabase/supabase-js"
import { joinGroupWithAccount, joinGroupAsGuest } from "@/actions/groups"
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
  const router = useRouter()
  const [guestName, setGuestName] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!group) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <Card className="w-full max-w-sm text-center">
          <CardContent className="py-10">
            <p className="font-medium">Invalid invite link.</p>
            <p className="text-sm text-muted-foreground mt-1">This group may not exist.</p>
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
      setError(err instanceof Error ? err.message : "Something went wrong")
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
      setError(err instanceof Error ? err.message : "Something went wrong")
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle>Join &quot;{group.name}&quot;</CardTitle>
          <CardDescription>Settlement currency: {group.payout_currency}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {error && <p className="text-sm text-destructive">{error}</p>}

          {user ? (
            <Button onClick={handleJoinWithAccount} disabled={loading} className="w-full">
              {loading ? "Joining…" : `Join as ${user.user_metadata?.full_name ?? user.email}`}
            </Button>
          ) : (
            <Link
              href={`/login?next=/join/${inviteCode}`}
              className={cn(buttonVariants({ variant: "outline" }), "w-full text-center")}
            >
              Sign in to join with account
            </Link>
          )}

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">or join as guest</span>
            </div>
          </div>

          <form onSubmit={handleJoinAsGuest} className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="guest-name">Your name</Label>
              <Input
                id="guest-name"
                placeholder="e.g. Alex"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
              />
            </div>
            <Button type="submit" variant="secondary" disabled={loading || !guestName.trim()}>
              {loading ? "Joining…" : "Join as guest"}
            </Button>
          </form>

          <p className="text-xs text-muted-foreground text-center">
            Guests are tracked in the group but can&apos;t log in or add expenses themselves.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
