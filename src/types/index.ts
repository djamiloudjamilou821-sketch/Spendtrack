export interface Category {
  id: string
  user_id: string
  name: string
  emoji: string
  color: string
  is_default: boolean
  created_at: string
}

export interface Transaction {
  id: string
  user_id: string
  amount: number
  category_id: string | null
  note: string | null
  occurred_on: string
  created_at: string
  category?: Category
}

export interface Budget {
  id: string
  user_id: string
  category_id: string
  month: string
  amount_limit: number
  created_at: string
  category?: Category
}

export type Currency = 'USD' | 'CFA' | 'EUR' | 'GBP' | 'JPY' | 'GHS'