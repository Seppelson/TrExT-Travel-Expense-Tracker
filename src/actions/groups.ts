"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

function randomInviteCode() {
  return Math.random().toString(36).slice(2, 10)
}

export async function createGroup(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const name = formData.get("name") as string
  const payoutCurrency = formData.get("payout_currency") as string

  const { data: group, error: groupError } = await supabase
    .from("groups")
    .insert({ name, payout_currency: payoutCurrency, owner_id: user.id, invite_code: randomInviteCode() })
    .select()
    .single()

  if (groupError || !group) throw new Error(groupError?.message ?? "Failed to create group")

  // Add owner as first member
  await supabase.from("group_members").insert({
    group_id: group.id,
    user_id: user.id,
    display_name: user.user_metadata?.full_name ?? user.email ?? "Me",
  })

  revalidatePath("/dashboard")
  redirect(`/groups/${group.id}`)
}

export async function addGuestMember(groupId: string, displayName: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error("Unauthorized")

  // Only group members can add guests
  const { data: membership } = await supabase
    .from("group_members")
    .select("id")
    .eq("group_id", groupId)
    .eq("user_id", user.id)
    .single()

  if (!membership) throw new Error("Not a member of this group")

  const { error } = await supabase.from("group_members").insert({
    group_id: groupId,
    user_id: null,
    display_name: displayName,
  })

  if (error) throw new Error(error.message)
  revalidatePath(`/groups/${groupId}`)
}

export async function joinGroupWithAccount(inviteCode: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect(`/login?next=/join/${inviteCode}`)

  const { data: group } = await supabase
    .from("groups")
    .select("id")
    .eq("invite_code", inviteCode)
    .single()

  if (!group) throw new Error("Invalid invite code")

  // Upsert to avoid duplicate
  await supabase.from("group_members").upsert(
    {
      group_id: group.id,
      user_id: user.id,
      display_name: user.user_metadata?.full_name ?? user.email ?? "Member",
    },
    { onConflict: "group_id,user_id", ignoreDuplicates: true }
  )

  revalidatePath(`/groups/${group.id}`)
  redirect(`/groups/${group.id}`)
}

export async function joinGroupAsGuest(inviteCode: string, displayName: string) {
  const supabase = await createClient()

  const { data: group } = await supabase
    .from("groups")
    .select("id")
    .eq("invite_code", inviteCode)
    .single()

  if (!group) throw new Error("Invalid invite code")

  await supabase.from("group_members").insert({
    group_id: group.id,
    user_id: null,
    display_name: displayName,
  })

  revalidatePath(`/groups/${group.id}`)
  return group.id
}

export async function settleGroup(groupId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error("Unauthorized")

  await supabase.from("groups").update({ is_settled: true }).eq("id", groupId).eq("owner_id", user.id)
  revalidatePath(`/groups/${groupId}`)
}
