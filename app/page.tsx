'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import QuestionPanel from '@/components/question-panel'
import EditorPanel from '@/components/editor-panel'

export default function Home() {
  const [selectedQuestion, setSelectedQuestion] = useState(0)
  const [results, setResults] = useState<any[] | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sqlCode, setSqlCode] = useState('')

  const questions = [
    {
      id: 1,
      title: 'Select All Students',
      description: 'Display all student information from the students table.',
      hint: 'SELECT * FROM students',
      expectedQuery: 'SELECT * FROM students',
    },
    {
      id: 2,
      title: 'Calculate Salary Increase',
      description: 'If all teacher salaries are increased by 10%, what is the total cost?',
      hint: 'SELECT SUM(salary * 1.10) AS total_after_increase FROM teachers',
      expectedQuery: 'SELECT SUM(salary * 1.10) AS total_after_increase FROM teachers',
    },
    {
      id: 3,
      title: 'Find ENG101 Students',
      description: 'Get the first and last names of students enrolled in ENG101.',
      hint: 'Use JOIN between students and student_enrollment tables',
      expectedQuery:
        "SELECT s.first_name, s.last_name FROM students s JOIN student_enrollment e ON s.student_id = e.student_id WHERE e.class_id = 'ENG101'",
    },
    {
      id: 4,
      title: 'Roosevelt Teachers',
      description: 'Find all teachers who work at schools with "Roosevelt" in the name.',
      hint: 'Use LIKE with % wildcards for pattern matching',
      expectedQuery: "SELECT first_name, last_name FROM teachers WHERE school LIKE '%Roosevelt%'",
    },
    {
      id: 5,
      title: 'Salary Increase Preview',
      description: 'Show each teacher with their name and new salary after a 5% raise.',
      hint: 'SELECT first_name, last_name, salary * 1.05 AS new_salary FROM teachers',
      expectedQuery: 'SELECT first_name, last_name, salary * 1.05 AS new_salary FROM teachers',
    },
    {
      id: 6,
      title: 'Add New Teacher',
      description: 'Insert a new teacher: Michael Brown at F.D. Roosevelt HS, hired 2022-08-01, salary 40000.',
      hint: 'INSERT INTO teachers (id, first_name, last_name, school, hire_date, salary) VALUES...',
      expectedQuery:
        "INSERT INTO teachers (id, first_name, last_name, school, hire_date, salary) VALUES (7, 'Michael', 'Brown', 'F.D. Roosevelt HS', '2022-08-01', 40000)",
    },
    {
      id: 7,
      title: 'Delete Teacher',
      description: 'Remove the teacher named Lee from the database.',
      hint: 'DELETE FROM teachers WHERE first_name = "Lee"',
      expectedQuery: "DELETE FROM teachers WHERE first_name = 'Lee'",
    },
    {
      id: 8,
      title: 'Salary Statistics',
      description: 'Find the maximum and minimum salary among all teachers.',
      hint: 'SELECT MAX(salary) AS max_salary, MIN(salary) AS min_salary FROM teachers',
      expectedQuery: 'SELECT MAX(salary) AS max_salary, MIN(salary) AS min_salary FROM teachers',
    },
    {
      id: 9,
      title: 'Total Salary Budget',
      description: 'Calculate the total amount spent on all teacher salaries.',
      hint: 'SELECT SUM(salary) AS total_salary FROM teachers',
      expectedQuery: 'SELECT SUM(salary) AS total_salary FROM teachers',
    },
    {
      id: 10,
      title: 'Distinct Schools',
      description: 'List all unique school names (without duplicates).',
      hint: 'SELECT DISTINCT school FROM teachers',
      expectedQuery: 'SELECT DISTINCT school FROM teachers',
    },
  ]

  const handleRun = async () => {
    if (!sqlCode.trim()) {
      setError('Please write a SQL query first')
      return
    }

    setLoading(true)
    setError(null)
    setResults(null)

    try {
      const response = await fetch('/api/execute-sql', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sql: sqlCode }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Failed to execute query')
      } else {
        setResults(data.results)
      }
    } catch (err) {
      setError('Error executing query. Check console for details.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleReset = async () => {
    setLoading(true)
    try {
      await fetch('/api/reset-db', { method: 'POST' })
      setResults(null)
      setSqlCode('')
      setError(null)
    } catch (err) {
      setError('Failed to reset database')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex h-screen bg-background">
      <QuestionPanel
        questions={questions}
        selectedQuestion={selectedQuestion}
        onSelectQuestion={setSelectedQuestion}
      />

      <EditorPanel
        sqlCode={sqlCode}
        onSqlCodeChange={setSqlCode}
        onRun={handleRun}
        onReset={handleReset}
        results={results}
        loading={loading}
        error={error}
        currentQuestion={questions[selectedQuestion]}
      />
    </main>
  )
}
