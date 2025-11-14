'use client'

interface Question {
  id: number
  title: string
  description: string
  hint: string
  expectedRows: number
}

interface QuestionPanelProps {
  questions: Question[]
  selectedQuestion: number
  onSelectQuestion: (index: number) => void
}

export default function QuestionPanel({
  questions,
  selectedQuestion,
  onSelectQuestion,
}: QuestionPanelProps) {
  const current = questions[selectedQuestion]

  return (
    <div className="w-80 border-r border-border bg-card p-6 overflow-y-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground mb-2">SQL Learner</h1>
        <p className="text-sm text-muted-foreground">
          Practice SQL queries with interactive exercises
        </p>
      </div>

      <div className="space-y-3">
        <p className="text-xs font-semibold text-muted-foreground uppercase">
          Questions
        </p>
        {questions.map((question, index) => (
          <button
            key={question.id}
            onClick={() => onSelectQuestion(index)}
            className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
              selectedQuestion === index
                ? 'border-primary bg-primary/10 text-foreground'
                : 'border-border bg-background hover:bg-muted text-foreground'
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-bold opacity-50">Q{question.id}</span>
              <span className="text-sm font-semibold">{question.title}</span>
            </div>
            <p className="text-xs text-muted-foreground line-clamp-1">
              {question.description}
            </p>
          </button>
        ))}
      </div>

      {current && (
        <div className="mt-8 p-4 bg-muted rounded-lg border border-border">
          <p className="text-xs font-semibold text-muted-foreground mb-2">Hint</p>
          <p className="text-sm text-foreground font-mono bg-background/50 p-2 rounded">
            {current.hint}
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            Expected rows: {current.expectedRows}
          </p>
        </div>
      )}
    </div>
  )
}
