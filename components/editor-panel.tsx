'use client'

import { useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import CodeMirror from '@uiw/react-codemirror'
import { sql } from '@codemirror/lang-sql'
import { dracula } from '@uiw/codemirror-theme-dracula'
import { Loader2, Play, RotateCcw } from 'lucide-react'

interface EditorPanelProps {
  sqlCode: string
  onSqlCodeChange: (code: string) => void
  onRun: () => void
  onReset: () => void
  results: any[] | null
  loading: boolean
  error: string | null
  currentQuestion: any
}

export default function EditorPanel({
  sqlCode,
  onSqlCodeChange,
  onRun,
  onReset,
  results,
  loading,
  error,
  currentQuestion,
}: EditorPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [results])

  return (
    <div className="flex-1 flex flex-col bg-background">
      <div className="border-b border-border p-6">
        <h2 className="text-xl font-bold text-foreground mb-2">
          {currentQuestion?.title}
        </h2>
        <p className="text-sm text-muted-foreground">{currentQuestion?.description}</p>
      </div>

      <div className="flex-1 flex flex-col gap-4 p-6 overflow-hidden">
        <div className="flex-1 rounded-lg border border-border overflow-hidden bg-muted/30">
          <CodeMirror
            value={sqlCode}
            onChange={onSqlCodeChange}
            extensions={[sql()]}
            theme={dracula}
            height="100%"
            className="text-sm"
            options={{
              lineNumbers: true,
            }}
          />
        </div>

        <div className="flex gap-2">
          <Button
            onClick={onRun}
            disabled={loading}
            className="flex items-center gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
            {loading ? 'Running...' : 'Run Query'}
          </Button>
          <Button
            onClick={onReset}
            disabled={loading}
            variant="outline"
            className="flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Database
          </Button>
        </div>

        {error && (
          <Card className="bg-destructive/10 border-destructive/30 p-4">
            <p className="text-sm text-destructive font-mono">{error}</p>
          </Card>
        )}

        {results && (
          <div className="space-y-2">
            <p className="text-sm font-semibold text-foreground">
              Results ({results.length} rows)
            </p>
            <div
              ref={scrollRef}
              className="flex-1 overflow-auto rounded-lg border border-border bg-card"
            >
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    {results.length > 0 &&
                      Object.keys(results[0]).map((key) => (
                        <th
                          key={key}
                          className="px-4 py-2 text-left font-semibold text-foreground"
                        >
                          {key}
                        </th>
                      ))}
                  </tr>
                </thead>
                <tbody>
                  {results.map((row, idx) => (
                    <tr
                      key={idx}
                      className="border-b border-border hover:bg-muted/50 transition"
                    >
                      {Object.values(row).map((value, idx) => (
                        <td key={idx} className="px-4 py-2 text-foreground">
                          {value === null ? (
                            <span className="text-muted-foreground italic">NULL</span>
                          ) : (
                            String(value)
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
