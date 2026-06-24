import type { ExpenseWithDetails, Adjustment, GroupMember, MemberBalance, Transfer } from "./types"

export function computeBalances(
  members: GroupMember[],
  expenses: ExpenseWithDetails[],
  adjustments: Adjustment[]
): MemberBalance[] {
  const paid = new Map<string, number>()
  const share = new Map<string, number>()

  for (const m of members) {
    paid.set(m.id, 0)
    share.set(m.id, 0)
  }

  for (const expense of expenses) {
    const perPerson = expense.converted_amount / expense.participants.length
    paid.set(expense.paid_by_member_id, (paid.get(expense.paid_by_member_id) ?? 0) + expense.converted_amount)
    for (const p of expense.participants) {
      share.set(p.id, (share.get(p.id) ?? 0) + perPerson)
    }
  }

  // Adjustments: from owes to an extra `amount`
  const adjBalance = new Map<string, number>()
  for (const m of members) adjBalance.set(m.id, 0)
  for (const adj of adjustments) {
    adjBalance.set(adj.from_member_id, (adjBalance.get(adj.from_member_id) ?? 0) - adj.amount)
    adjBalance.set(adj.to_member_id, (adjBalance.get(adj.to_member_id) ?? 0) + adj.amount)
  }

  return members.map((m) => {
    const totalPaid = paid.get(m.id) ?? 0
    const totalShare = share.get(m.id) ?? 0
    const adj = adjBalance.get(m.id) ?? 0
    return {
      member: m,
      totalPaid,
      totalShare,
      balance: round(totalPaid - totalShare + adj),
    }
  })
}

export function minimizeTransfers(balances: MemberBalance[]): Transfer[] {
  // Work on mutable copies
  const debtors = balances
    .filter((b) => b.balance < -0.005)
    .map((b) => ({ member: b.member, balance: b.balance }))
    .sort((a, b) => a.balance - b.balance)

  const creditors = balances
    .filter((b) => b.balance > 0.005)
    .map((b) => ({ member: b.member, balance: b.balance }))
    .sort((a, b) => b.balance - a.balance)

  const transfers: Transfer[] = []
  let i = 0
  let j = 0

  while (i < debtors.length && j < creditors.length) {
    const amount = round(Math.min(-debtors[i].balance, creditors[j].balance))
    transfers.push({ from: debtors[i].member, to: creditors[j].member, amount })
    debtors[i].balance = round(debtors[i].balance + amount)
    creditors[j].balance = round(creditors[j].balance - amount)
    if (Math.abs(debtors[i].balance) < 0.005) i++
    if (Math.abs(creditors[j].balance) < 0.005) j++
  }

  return transfers
}

function round(n: number) {
  return Math.round(n * 100) / 100
}
