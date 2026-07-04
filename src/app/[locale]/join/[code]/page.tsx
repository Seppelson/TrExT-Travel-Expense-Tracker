import { createClient } from "@/lib/supabase/server"
import { JoinGroupView } from "@/components/app/join-group-view"

export default async function JoinPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: group } = await supabase
    .from("groups")
    .select("id, name, payout_currency")
    .eq("invite_code", code)
    .single()

  return <JoinGroupView group={group} inviteCode={code} user={user} />
}
