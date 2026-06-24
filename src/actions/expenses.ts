"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import { getExchangeRate } from "@/lib/currency"

export async function createExpense(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error("Unauthorized")

  const groupId = formData.get("group_id") as string
  const paidByMemberId = formData.get("paid_by_member_id") as string
  const description = formData.get("description") as string
  const amount = parseFloat(formData.get("amount") as string)
  const currency = formData.get("currency") as string
  const date = formData.get("date") as string
  const participantIds = formData.getAll("participant_ids") as string[]

  // Verify user is a member
  const { data: membership } = await supabase
    .from("group_members")
    .select("id")
    .eq("group_id", groupId)
    .eq("user_id", user.id)
    .single()

  if (!membership) throw new Error("Not a member of this group")

  // Get payout currency
  const { data: group } = await supabase
    .from("groups")
    .select("payout_currency")
    .eq("id", groupId)
    .single()

  if (!group) throw new Error("Group not found")

  const exchangeRate = await getExchangeRate(currency, group.payout_currency)
  const convertedAmount = Math.round(amount * exchangeRate * 100) / 100

  const { data: expense, error } = await supabase
    .from("expenses")
    .insert({
      group_id: groupId,
      paid_by_member_id: paidByMemberId,
      description,
      amount,
      currency,
      exchange_rate: exchangeRate,
      converted_amount: convertedAmount,
      date,
    })
    .select()
    .single()

  if (error || !expense) throw new Error(error?.message ?? "Failed to create expense")

  const participantRows = participantIds.map((memberId) => ({
    expense_id: expense.id,
    member_id: memberId,
  }))
  await supabase.from("expense_participants").insert(participantRows)

  revalidatePath(`/groups/${groupId}`)
}

export async function deleteExpense(expenseId: string, groupId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error("Unauthorized")

  await supabase.from("expenses").delete().eq("id", expenseId)
  revalidatePath(`/groups/${groupId}`)
}
