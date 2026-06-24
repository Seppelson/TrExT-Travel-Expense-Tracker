export interface Group {
  id: string
  name: string
  owner_id: string
  payout_currency: string
  invite_code: string
  is_settled: boolean
  created_at: string
}

export interface GroupMember {
  id: string
  group_id: string
  user_id: string | null
  display_name: string
  joined_at: string
}

export interface Expense {
  id: string
  group_id: string
  paid_by_member_id: string
  description: string
  amount: number
  currency: string
  exchange_rate: number
  converted_amount: number
  date: string
  created_at: string
}

export interface ExpenseParticipant {
  expense_id: string
  member_id: string
}

export interface Adjustment {
  id: string
  group_id: string
  from_member_id: string
  to_member_id: string
  amount: number
  note: string | null
  created_at: string
}

export interface ExpenseWithDetails extends Expense {
  payer: GroupMember
  participants: GroupMember[]
}

export interface MemberBalance {
  member: GroupMember
  totalPaid: number
  totalShare: number
  balance: number // positive = owed money, negative = owes money
}

export interface Transfer {
  from: GroupMember
  to: GroupMember
  amount: number
}

export const CURRENCIES = [
  "AED", "AUD", "BRL", "CAD", "CHF", "CNY", "CZK", "DKK", "EUR", "GBP",
  "HKD", "HUF", "IDR", "ILS", "INR", "JPY", "KRW", "MXN", "MYR", "NOK",
  "NZD", "PHP", "PLN", "RON", "SEK", "SGD", "THB", "TRY", "USD", "ZAR",
]
