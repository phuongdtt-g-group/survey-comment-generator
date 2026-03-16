import { MessageSquareText } from 'lucide-react'

export function Header() {
  return (
    <header className="w-full max-w-2xl flex items-center gap-3 mb-10 w-full">
      <div className="p-2.5 rounded-2xl bg-primary/10 border-2 border-foreground/80">
        <MessageSquareText className="w-7 h-7 text-foreground" />
      </div>
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight">
          Auto Comment Generator
        </h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          Copy the suggested answers and paste them into the survey form.
        </p>
      </div>
    </header>
  )
}
