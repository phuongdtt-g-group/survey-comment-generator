'use server'

import { createClient } from '@/lib/supabase/server'

export async function claimAnswer(questionType: 'q3' | 'q4') {
  if (!questionType || !['q3', 'q4'].includes(questionType)) {
    return { error: 'Invalid question type' }
  }

  const supabase = await createClient()

  // Note: We use the Supabase JS client to invoke our custom RPC function `claim_answer`.
  const { data, error } = await supabase
    .rpc('claim_answer', { p_question_type: questionType })

  if (error) {
    console.error('Error claiming answer:', error)
    return { error: 'Failed to claim an answer. Please try again.' }
  }

  // RPC returns an array (or empty array if no rows were returned)
  if (!data || data.length === 0) {
    return { empty: true }
  }

  return { data: data[0] }
}

export async function getRemainingCounts() {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('answer_stats')
    .select('question_type, remaining_count')

  if (error) {
    console.error('Error fetching remaining counts:', error)
    return { error: 'Failed to fetch counts' }
  }

  // Format the array into an easier object { q3: count, q4: count }
  const counts = { q3: 0, q4: 0 }
  if (data) {
    data.forEach((row: { question_type: string, remaining_count: string | number }) => {
      if (row.question_type === 'q3') counts.q3 = Number(row.remaining_count)
      if (row.question_type === 'q4') counts.q4 = Number(row.remaining_count)
    })
  }

  return { data: counts }
}
