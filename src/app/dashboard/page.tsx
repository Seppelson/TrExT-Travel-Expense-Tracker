import Link from "next/link"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { NavBar } from "@/components/app/nav-bar"
import { cn } from "@/lib/utils"
import type { Group } from "@/lib/types"

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: memberships } = await supabase
    .from("group_members")
    .select("group_id")
    .eq("user_id", user.id)

  const groupIds = (memberships ?? []).map((m) => m.group_id)

  let groups: Group[] = []
  if (groupIds.length > 0) {
    const { data } = await supabase
      .from("groups")
      .select("*")
      .in("id", groupIds)
      .order("created_at", { ascending: false })
    groups = data ?? []
  }

  return (
    <div className="min-h-screen flex flex-col">
      <NavBar user={user} />
      <main className="flex-1 container max-w-2xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Your Groups</h1>
          <Link href="/groups/new" className={cn(buttonVariants())}>
            New group
          </Link>
        </div>

        {groups.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              <p>No groups yet.</p>
              <p className="text-sm mt-1">Create one to start tracking expenses.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="flex flex-col gap-3">
            {groups.map((group) => (
              <Link key={group.id} href={`/groups/${group.id}`}>
                <Card className="hover:bg-accent transition-colors cursor-pointer">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{group.name}</CardTitle>
                      <div className="flex gap-2 items-center">
                        <Badge variant="outline">{group.payout_currency}</Badge>
                        {group.is_settled && <Badge variant="secondary">Settled</Badge>}
                      </div>
                    </div>
                    <CardDescription>
                      Created {new Date(group.created_at).toLocaleDateString()}
                    </CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
