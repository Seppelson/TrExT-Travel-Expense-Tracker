"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"

export async function createAdjustment(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error("Unauthorized")

  const groupId = formData.get("group_id") as string
  const fromMemberId = formData.get("from_member_id") as string
  const toMemberId = formData.get("to_member_id") as string
  const amount = parseFloat(formData.get("amount") as string)
  const note = (formData.get("note") as string) || null

  await supabase.from("adjustments").insert({
    group_id: groupId,
    from_member_id: fromMemberId,
    to_member_id: toMemberId,
    amount,
    note,
  })

  revalidatePath(`/groups/${groupId}/settle`)
}

export async function deleteAdjustment(adjustmentId: string, groupId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error("Unauthorized")

  await supabase.from("adjustments").delete().eq("id", adjustmentId)
  revalidatePath(`/groups/${groupId}/settle`)
}
