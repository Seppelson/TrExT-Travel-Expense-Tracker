import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 px-4 text-center">
      <div className="flex flex-col items-center gap-3">
        <span className="text-5xl font-bold tracking-tight">TrExT</span>
        <p className="text-muted-foreground text-lg">Travel Expense Tracker</p>
        <p className="max-w-md text-sm text-muted-foreground">
          Split group travel expenses fairly. Log costs in any currency, settle up in your chosen
          one — no spreadsheets needed.
        </p>
      </div>

      <div className="flex gap-3">
        <Link href="/login" className={cn(buttonVariants())}>
          Get started
        </Link>
        <Link href="/login" className={cn(buttonVariants({ variant: "outline" }))}>
          Log in
        </Link>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-6 text-sm text-muted-foreground max-w-lg">
        <div className="flex flex-col gap-1 items-center">
          <span className="text-2xl">🌍</span>
          <span>Multi-currency</span>
        </div>
        <div className="flex flex-col gap-1 items-center">
          <span className="text-2xl">⚡</span>
          <span>Live exchange rates</span>
        </div>
        <div className="flex flex-col gap-1 items-center">
          <span className="text-2xl">🧮</span>
          <span>Minimal transfers</span>
        </div>
      </div>
    </div>
  )
}
