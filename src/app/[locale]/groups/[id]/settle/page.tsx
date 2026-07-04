import { notFound } from "next/navigation"
import { getLocale } from "next-intl/server"
import { redirect } from "@/i18n/navigation"
import { createClient } from "@/lib/supabase/server"
import { NavBar } from "@/components/app/nav-bar"
import { SettleView } from "@/components/app/settle-view"
import { computeBalances, minimizeTransfers } from "@/lib/settlement"
import type { ExpenseWithDetails } from "@/lib/types"

export default async function SettlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const locale = await getLocale()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return redirect({ href: "/login", locale })

  const { data: group } = await supabase.from("groups").select("*").eq("id", id).single()
  if (!group) notFound()

  const { data: membership } = await supabase
    .from("group_members")
    .select("id")
    .eq("group_id", id)
    .eq("user_id", user.id)
    .single()

  if (!membership) notFound()

  const { data: members } = await supabase
    .from("group_members")
    .select("*")
    .eq("group_id", id)
    .order("joined_at")

  const { data: expenses } = await supabase
    .from("expenses")
    .select("*")
    .eq("group_id", id)

  const expensesWithDetails: ExpenseWithDetails[] = []
  for (const expense of expenses ?? []) {
    const { data: participantRows } = await supabase
      .from("expense_participants")
      .select("member_id")
      .eq("expense_id", expense.id)

    const participantIds = (participantRows ?? []).map((r) => r.member_id)
    const participants = (members ?? []).filter((m) => participantIds.includes(m.id))
    const payer = (members ?? []).find((m) => m.id === expense.paid_by_member_id)!
    expensesWithDetails.push({ ...expense, payer, participants })
  }

  const { data: adjustments } = await supabase
    .from("adjustments")
    .select("*")
    .eq("group_id", id)
    .order("created_at")

  const balances = computeBalances(members ?? [], expensesWithDetails, adjustments ?? [])
  const transfers = minimizeTransfers(balances)

  return (
    <div className="min-h-screen flex flex-col">
      <NavBar user={user} />
      <main className="flex-1 container max-w-2xl mx-auto px-4 py-8">
        <SettleView
          group={group}
          members={members ?? []}
          balances={balances}
          transfers={transfers}
          adjustments={adjustments ?? []}
          isOwner={group.owner_id === user.id}
        />
      </main>
    </div>
  )
}
