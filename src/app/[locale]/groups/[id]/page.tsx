import { notFound } from "next/navigation"
import { getLocale, getTranslations } from "next-intl/server"
import { createClient } from "@/lib/supabase/server"
import { Link, redirect } from "@/i18n/navigation"
import { buttonVariants } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { NavBar } from "@/components/app/nav-bar"
import { MemberList } from "@/components/app/member-list"
import { ExpenseList } from "@/components/app/expense-list"
import { cn } from "@/lib/utils"
import type { ExpenseWithDetails } from "@/lib/types"

export default async function GroupPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const t = await getTranslations("GroupDetail")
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
    .order("date", { ascending: false })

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

  const inviteUrl = `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/${locale}/join/${group.invite_code}`
  const isOwner = group.owner_id === user.id

  return (
    <div className="min-h-screen flex flex-col">
      <NavBar user={user} />
      <main className="flex-1 container max-w-2xl mx-auto px-4 py-8 flex flex-col gap-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl font-bold">{group.name}</h1>
            <Badge variant="outline">{group.payout_currency}</Badge>
            {group.is_settled && <Badge variant="secondary">{t("settled")}</Badge>}
          </div>
          {!group.is_settled && (
            <div className="flex gap-2 shrink-0">
              <Link href={`/groups/${id}/expenses/new`} className={cn(buttonVariants({ size: "sm" }))}>
                {t("addExpense")}
              </Link>
              <Link href={`/groups/${id}/settle`} className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
                {t("settleUp")}
              </Link>
            </div>
          )}
        </div>

        <Separator />

        <MemberList
          members={members ?? []}
          groupId={id}
          inviteUrl={inviteUrl}
          isOwner={isOwner}
          currentUserId={user.id}
        />

        <Separator />

        <div>
          <h2 className="text-lg font-semibold mb-3">{t("expenses")}</h2>
          <ExpenseList
            expenses={expensesWithDetails}
            payoutCurrency={group.payout_currency}
            groupId={id}
            isSettled={group.is_settled}
          />
        </div>
      </main>
    </div>
  )
}
