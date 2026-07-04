"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"
import { addGuestMember } from "@/actions/groups"
import type { GroupMember } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

export function MemberList({
  members,
  groupId,
  inviteUrl,
  isOwner,
  currentUserId,
}: {
  members: GroupMember[]
  groupId: string
  inviteUrl: string
  isOwner: boolean
  currentUserId: string
}) {
  const t = useTranslations("MemberList")
  const [guestName, setGuestName] = useState("")
  const [copied, setCopied] = useState(false)
  const [adding, setAdding] = useState(false)
  const [open, setOpen] = useState(false)

  async function copyInvite() {
    await navigator.clipboard.writeText(inviteUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  async function handleAddGuest(e: React.FormEvent) {
    e.preventDefault()
    if (!guestName.trim()) return
    setAdding(true)
    try {
      await addGuestMember(groupId, guestName.trim())
      setGuestName("")
      setOpen(false)
    } finally {
      setAdding(false)
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-semibold">{t("members")}</h2>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={copyInvite}>
            {copied ? t("copied") : t("copyInviteLink")}
          </Button>
          {isOwner && (
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger render={<Button variant="outline" size="sm" />}>
                {t("addGuest")}
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{t("addGuestMemberTitle")}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleAddGuest} className="flex gap-2 mt-2">
                  <Input
                    placeholder={t("guestNamePlaceholder")}
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    required
                  />
                  <Button type="submit" disabled={adding}>
                    {adding ? t("adding") : t("add")}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {members.map((m) => (
          <div key={m.id} className="flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm">
            <span>{m.display_name}</span>
            {m.user_id === currentUserId && (
              <Badge variant="secondary" className="text-xs py-0 px-1.5">{t("you")}</Badge>
            )}
            {!m.user_id && (
              <Badge variant="outline" className="text-xs py-0 px-1.5">{t("guest")}</Badge>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
