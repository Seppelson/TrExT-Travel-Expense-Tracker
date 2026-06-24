"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import type { GroupMember } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { CurrencySelect } from "@/components/app/currency-select"
import { Alert, AlertDescription } from "@/components/ui/alert"

export function NewExpenseForm({
  groupId,
  groupName,
  payoutCurrency,
  members,
  action,
}: {
  groupId: string
  groupName: string
  payoutCurrency: string
  members: GroupMember[]
  action: (formData: FormData) => Promise<void>
}) {
  const router = useRouter()
  const [selectedParticipants, setSelectedParticipants] = useState<string[]>(
    members.map((m) => m.id)
  )
  const [currency, setCurrency] = useState(payoutCurrency)
  const [paidBy, setPaidBy] = useState(members[0]?.id ?? "")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function toggleParticipant(id: string) {
    setSelectedParticipants((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    )
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (selectedParticipants.length === 0) {
      setError("Select at least one participant.")
      return
    }
    setError(null)
    setLoading(true)

    const form = e.currentTarget
    const formData = new FormData(form)
    formData.set("group_id", groupId)
    formData.set("currency", currency)
    formData.set("paid_by_member_id", paidBy)
    formData.delete("participant_ids")
    selectedParticipants.forEach((id) => formData.append("participant_ids", id))

    try {
      await action(formData)
      router.push(`/groups/${groupId}`)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong")
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add expense — {groupName}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="description">Description</Label>
            <Input id="description" name="description" placeholder="e.g. Dinner at La Terrazza" required />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="amount">Amount</Label>
              <Input
                id="amount"
                name="amount"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Currency</Label>
              <CurrencySelect value={currency} onValueChange={setCurrency} />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>Paid by</Label>
            <Select value={paidBy} onValueChange={(v) => v && setPaidBy(v)}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select person" />
              </SelectTrigger>
              <SelectContent>
                {members.map((m) => (
                  <SelectItem key={m.id} value={m.id}>
                    {m.display_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="date">Date</Label>
            <Input
              id="date"
              name="date"
              type="date"
              defaultValue={new Date().toISOString().split("T")[0]}
              required
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label>Split between</Label>
            <div className="flex flex-col gap-2 rounded-lg border p-3">
              {members.map((m) => (
                <div key={m.id} className="flex items-center gap-2">
                  <Checkbox
                    id={`p-${m.id}`}
                    checked={selectedParticipants.includes(m.id)}
                    onCheckedChange={() => toggleParticipant(m.id)}
                  />
                  <Label htmlFor={`p-${m.id}`} className="font-normal cursor-pointer">
                    {m.display_name}
                  </Label>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              {selectedParticipants.length} of {members.length} selected
            </p>
          </div>

          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => router.back()} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? "Saving…" : "Add expense"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
