import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { Budget } from '../types'

export function useBudgets(month: string) {
  return useQuery({
    queryKey: ['budgets', month],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('budgets')
        .select('*, category:categories(*)')
        .eq('month', month)
      
      if (error) throw error
      return data as Budget[]
    },
  })
}

export function useUpsertBudget() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (budget: Omit<Budget, 'id' | 'user_id' | 'created_at'>) => {
      const { data, error } = await supabase
        .from('budgets')
        .upsert(budget, { onConflict: 'user_id,category_id,month' })
        .select()
        .single()
      
      if (error) throw error
      return data
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['budgets', variables.month] })
    },
  })
}