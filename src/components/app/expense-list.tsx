"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"
import { deleteExpense } from "@/actions/expenses"
import type { ExpenseWithDetails } from "@/lib/types"
import { formatAmount } from "@/lib/currency"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

export function ExpenseList({
  expenses,
  payoutCurrency,
  groupId,
  isSettled,
}: {
  expenses: ExpenseWithDetails[]
  payoutCurrency: string
  groupId: string
  isSettled: boolean
}) {
  const t = useTranslations("ExpenseList")
  const [deleting, setDeleting] = useState<string | null>(null)

  async function handleDelete(expenseId: string) {
    setDeleting(expenseId)
    await deleteExpense(expenseId, groupId)
    setDeleting(null)
  }

  if (expenses.length === 0) {
    return (
      <p className="text-sm text-muted-foreground text-center py-8">
        {t("empty")}
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      {expenses.map((expense) => (
        <div
          key={expense.id}
          className="flex items-start justify-between gap-3 rounded-lg border p-3"
        >
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="font-medium truncate">{expense.description}</span>
            <span className="text-xs text-muted-foreground">
              {t("paidByPrefix")} <strong>{expense.payer?.display_name}</strong> · {expense.date}
            </span>
            <div className="flex flex-wrap gap-1 mt-1">
              {expense.participants.map((p) => (
                <Badge key={p.id} variant="outline" className="text-xs">
                  {p.display_name}
                </Badge>
              ))}
            </div>
          </div>
          <div className="flex flex-col items-end gap-1 shrink-0">
            <span className="font-semibold">
              {formatAmount(expense.amount, expense.currency)}
            </span>
            {expense.currency !== payoutCurrency && (
              <span className="text-xs text-muted-foreground">
                ≈ {formatAmount(expense.converted_amount, payoutCurrency)}
              </span>
            )}
            {!isSettled && (
              <Button
                variant="ghost"
                size="sm"
                className="h-6 px-2 text-xs text-destructive hover:text-destructive"
                onClick={() => handleDelete(expense.id)}
                disabled={deleting === expense.id}
              >
                {deleting === expense.id ? t("deleting") : t("delete")}
              </Button>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
