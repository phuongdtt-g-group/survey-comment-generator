import { Header } from '@/components/Header'
import { QuestionCard } from '@/components/QuestionCard'
import { getRemainingCounts } from '@/lib/actions/claimAnswer'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function Home() {
  const result = await getRemainingCounts()
  const counts = result.data || { q3: 0, q4: 0 }

  return (
    <main className="min-h-screen bg-background px-4 py-10 md:py-16 flex flex-col items-center">
      <Header />
      
      <div className="w-full max-w-2xl flex flex-col gap-6">
        <QuestionCard 
          questionType="q3"
          questionNumber="Question 3"
          title="What do you like about this policy?"
          initialRemaining={counts.q3}
        />
        
        <QuestionCard 
          questionType="q4"
          questionNumber="Question 4"
          title="How can this policy be improved?"
          initialRemaining={counts.q4}
        />
        
        <div className="text-center pt-6 pb-12 text-sm font-medium text-muted-foreground w-full">
          Each generated answer is unique and removed from the pool once shown.
        </div>
      </div>
    </main>
  )
}
