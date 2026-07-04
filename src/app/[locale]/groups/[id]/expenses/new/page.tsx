import { notFound } from "next/navigation"
import { getLocale } from "next-intl/server"
import { redirect } from "@/i18n/navigation"
import { createClient } from "@/lib/supabase/server"
import { createExpense } from "@/actions/expenses"
import { NavBar } from "@/components/app/nav-bar"
import { NewExpenseForm } from "@/components/app/new-expense-form"

export default async function NewExpensePage({ params }: { params: Promise<{ id: string }> }) {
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

  return (
    <div className="min-h-screen flex flex-col">
      <NavBar user={user} />
      <main className="flex-1 container max-w-lg mx-auto px-4 py-8">
        <NewExpenseForm
          groupId={id}
          groupName={group.name}
          payoutCurrency={group.payout_currency}
          members={members ?? []}
          action={createExpense}
        />
      </main>
    </div>
  )
}
