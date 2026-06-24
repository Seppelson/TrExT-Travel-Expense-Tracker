"use client"

import { useState } from "react"
import Link from "next/link"
import { createAdjustment, deleteAdjustment } from "@/actions/adjustments"
import { settleGroup } from "@/actions/groups"
import type { Group, GroupMember, MemberBalance, Transfer, Adjustment } from "@/lib/types"
import { formatAmount } from "@/lib/currency"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { cn } from "@/lib/utils"

export function SettleView({
  group,
  members,
  balances,
  transfers,
  adjustments,
  isOwner,
}: {
  group: Group
  members: GroupMember[]
  balances: MemberBalance[]
  transfers: Transfer[]
  adjustments: Adjustment[]
  isOwner: boolean
}) {
  const [adjFrom, setAdjFrom] = useState(members[0]?.id ?? "")
  const [adjTo, setAdjTo] = useState(members[1]?.id ?? "")
  const [adjAmount, setAdjAmount] = useState("")
  const [adjNote, setAdjNote] = useState("")
  const [adding, setAdding] = useState(false)
  const [settling, setSettling] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleAddAdjustment(e: React.FormEvent) {
    e.preventDefault()
    if (adjFrom === adjTo) { setError("From and To must be different."); return }
    setError(null)
    setAdding(true)
    const fd = new FormData()
    fd.set("group_id", group.id)
    fd.set("from_member_id", adjFrom)
    fd.set("to_member_id", adjTo)
    fd.set("amount", adjAmount)
    fd.set("note", adjNote)
    await createAdjustment(fd)
    setAdjAmount("")
    setAdjNote("")
    setAdding(false)
  }

  async function handleDeleteAdj(adjId: string) {
    await deleteAdjustment(adjId, group.id)
  }

  async function handleSettle() {
    if (!confirm("Mark this group as settled? This cannot be undone.")) return
    setSettling(true)
    await settleGroup(group.id)
    setSettling(false)
  }

  const cur = group.payout_currency

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{group.name}</h1>
          <p className="text-sm text-muted-foreground">Settlement in {cur}</p>
        </div>
        <Link href={`/groups/${group.id}`} className={cn(buttonVariants({ variant: "outline" }))}>
          ← Back
        </Link>
      </div>

      {/* Balances */}
      <Card>
        <CardHeader><CardTitle className="text-base">Balances</CardTitle></CardHeader>
        <CardContent className="p-0">
          <div className="divide-y">
            {balances.map(({ member, totalPaid, totalShare, balance }) => (
              <div key={member.id} className="flex items-center justify-between px-4 py-3">
                <div className="flex flex-col">
                  <span className="font-medium">{member.display_name}</span>
                  <span className="text-xs text-muted-foreground">
                    Paid {formatAmount(totalPaid, cur)} · Share {formatAmount(totalShare, cur)}
                  </span>
                </div>
                <Badge variant={balance >= 0 ? "default" : "destructive"}>
                  {balance >= 0 ? "+" : ""}{formatAmount(balance, cur)}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Transfers */}
      <Card>
        <CardHeader><CardTitle className="text-base">Transfers to settle</CardTitle></CardHeader>
        <CardContent>
          {transfers.length === 0 ? (
            <p className="text-sm text-muted-foreground">Everyone is even!</p>
          ) : (
            <div className="flex flex-col gap-2">
              {transfers.map((t, i) => (
                <div key={i} className="flex items-center justify-between rounded-lg border px-3 py-2">
                  <span className="text-sm">
                    <strong>{t.from.display_name}</strong> → <strong>{t.to.display_name}</strong>
                  </span>
                  <span className="font-semibold">{formatAmount(t.amount, cur)}</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Adjustments */}
      {!group.is_settled && (
        <Card>
          <CardHeader><CardTitle className="text-base">Adjustments</CardTitle></CardHeader>
          <CardContent className="flex flex-col gap-4">
            {adjustments.length > 0 && (
              <div className="flex flex-col gap-2">
                {adjustments.map((adj) => {
                  const from = members.find((m) => m.id === adj.from_member_id)
                  const to = members.find((m) => m.id === adj.to_member_id)
                  return (
                    <div key={adj.id} className="flex items-center justify-between rounded-lg border px-3 py-2">
                      <div className="flex flex-col">
                        <span className="text-sm">
                          <strong>{from?.display_name}</strong> owes <strong>{to?.display_name}</strong> extra {formatAmount(adj.amount, cur)}
                        </span>
                        {adj.note && <span className="text-xs text-muted-foreground">{adj.note}</span>}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive text-xs h-6 px-2"
                        onClick={() => handleDeleteAdj(adj.id)}
                      >
                        Remove
                      </Button>
                    </div>
                  )
                })}
              </div>
            )}

            <Separator />

            <form onSubmit={handleAddAdjustment} className="flex flex-col gap-3">
              {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <Label>From</Label>
                  <Select value={adjFrom} onValueChange={(v) => v && setAdjFrom(v)}>
                    <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {members.map((m) => <SelectItem key={m.id} value={m.id}>{m.display_name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label>To</Label>
                  <Select value={adjTo} onValueChange={(v) => v && setAdjTo(v)}>
                    <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {members.map((m) => <SelectItem key={m.id} value={m.id}>{m.display_name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <Label>Amount ({cur})</Label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0.01"
                    placeholder="0.00"
                    value={adjAmount}
                    onChange={(e) => setAdjAmount(e.target.value)}
                    required
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label>Note (optional)</Label>
                  <Input
                    placeholder="e.g. ski rental"
                    value={adjNote}
                    onChange={(e) => setAdjNote(e.target.value)}
                  />
                </div>
              </div>
              <Button type="submit" variant="outline" disabled={adding}>
                {adding ? "Adding…" : "Add adjustment"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {isOwner && !group.is_settled && (
        <Button variant="destructive" onClick={handleSettle} disabled={settling}>
          {settling ? "Settling…" : "Mark group as settled"}
        </Button>
      )}

      {group.is_settled && (
        <Alert>
          <AlertDescription>This group has been settled.</AlertDescription>
        </Alert>
      )}
    </div>
  )
}
