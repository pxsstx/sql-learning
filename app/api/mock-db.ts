export const mockDatabase = {
  students: [
    {
      student_id: 'ABRILDAO02',
      first_name: 'Abril',
      last_name: 'Davis',
      dob: '1999-01-10',
    },
    {
      student_id: 'CHRISPAO04',
      first_name: 'Chris',
      last_name: 'Park',
      dob: '1996-04-10',
    },
    {
      student_id: 'DAVISHEO10',
      first_name: 'Davis',
      last_name: 'Hernandez',
      dob: '1987-09-14',
    },
    {
      student_id: 'RILEYPHOO2',
      first_name: 'Riley',
      last_name: 'Phelps',
      dob: '1996-06-15',
    },
  ],
  student_enrollment: [
    { student_id: 'CHRISPAO04', class_id: 'COMP SCI 101', class_section: 3, semester: 'Fall 2017' },
    { student_id: 'DAVISHEO10', class_id: 'COMP SCI 101', class_section: 3, semester: 'Fall 2017' },
    { student_id: 'ABRILDAO02', class_id: 'ENG101', class_section: 40, semester: 'Fall 2017' },
    { student_id: 'DAVISHEO10', class_id: 'ENG101', class_section: 40, semester: 'Fall 2017' },
    { student_id: 'RILEYPHOO2', class_id: 'ENG101', class_section: 40, semester: 'Fall 2017' },
  ],
  teachers: [
    {
      id: 1,
      first_name: 'Janet',
      last_name: 'Smith',
      school: 'F.D. Roosevelt HS',
      hire_date: '2011-10-30',
      salary: 36200,
    },
    {
      id: 2,
      first_name: 'Lee',
      last_name: 'Reynolds',
      school: 'F.D. Roosevelt HS',
      hire_date: '1993-03-26',
      salary: 65000,
    },
    {
      id: 3,
      first_name: 'Samuel',
      last_name: 'Cole',
      school: 'Myers Middle School',
      hire_date: '2005-08-01',
      salary: 43500,
    },
    {
      id: 4,
      first_name: 'Samantha',
      last_name: 'Bush',
      school: 'Myers Middle School',
      hire_date: '2013-03-10',
      salary: 36200,
    },
    {
      id: 5,
      first_name: 'Betty',
      last_name: 'Diaz',
      school: 'Myers Middle School',
      hire_date: '2015-02-14',
      salary: 38000,
    },
    {
      id: 6,
      first_name: 'Kathleen',
      last_name: 'Roush',
      school: 'F.D. Roosevelt HS',
      hire_date: '2010-10-22',
      salary: 36500,
    },
  ],
}

// Simple SQL query parser for basic SELECT queries
export function executeQueryOnMockData(sql: string): any[] {
  const query = sql.trim().toUpperCase()

  // SELECT * FROM table
  if (query.match(/^SELECT \* FROM (\w+)$/i)) {
    const table = query.match(/FROM (\w+)$/i)?.[1]?.toLowerCase()
    if (table && table in mockDatabase) {
      return (mockDatabase as any)[table]
    }
    throw new Error(`Table "${table}" not found`)
  }

  // SELECT columns FROM table
  const selectMatch = query.match(/^SELECT (.+) FROM (\w+)(?:\s+WHERE\s+(.+))?$/i)
  if (selectMatch) {
    const [, columns, table, whereClause] = selectMatch
    const tableData = (mockDatabase as any)[table.toLowerCase()]

    if (!tableData) {
      throw new Error(`Table "${table}" not found`)
    }

    let results = [...tableData]

    // Handle WHERE clause
    if (whereClause) {
      const whereUpper = whereClause.toUpperCase()
      results = results.filter((row) => {
        if (whereUpper.includes('LIKE')) {
          const likeMatch = whereClause.match(/(\w+)\s+LIKE\s+'%(.+)%'/i)
          if (likeMatch) {
            const [, field, searchTerm] = likeMatch
            return String(row[field.toLowerCase()]).includes(searchTerm)
          }
        } else if (whereUpper.includes('=')) {
          const eqMatch = whereClause.match(/(\w+)\s*=\s*'(.+)'/i)
          if (eqMatch) {
            const [, field, value] = eqMatch
            return row[field.toLowerCase()] === value
          }
        }
        return true
      })
    }

    // Handle column selection
    if (columns.trim() !== '*') {
      const columnList = columns.split(',').map((c) => c.trim().toLowerCase())
      return results.map((row) => {
        const filtered: any = {}
        columnList.forEach((col) => {
          if (col in row) {
            filtered[col] = row[col]
          }
        })
        return filtered
      })
    }

    return results
  }

  // SUM query
  const sumMatch = query.match(/SELECT\s+SUM$$(\w+)\s*\*\s*([\d.]+)$$\s+(?:AS\s+(\w+))?\s+FROM\s+(\w+)/i)
  if (sumMatch) {
    const [, field, multiplier, alias, table] = sumMatch
    const tableData = (mockDatabase as any)[table.toLowerCase()]
    if (!tableData) throw new Error(`Table "${table}" not found`)

    const sum = tableData.reduce((acc: number, row: any) => {
      return acc + row[field.toLowerCase()] * parseFloat(multiplier)
    }, 0)

    return [{ [alias || 'total_after_increase']: Math.round(sum * 100) / 100 }]
  }

  // COUNT query
  if (query.includes('COUNT') && query.includes('GROUP BY')) {
    const countMatch = query.match(/SELECT\s+COUNT$$.*?$$\s+(?:AS\s+(\w+))?\s+FROM\s+(\w+)/i)
    if (countMatch) {
      const table = countMatch[2].toLowerCase()
      const tableData = (mockDatabase as any)[table]
      if (!tableData) throw new Error(`Table "${table}" not found`)
      return [{ count: tableData.length }]
    }
  }

  // MAX/MIN query
  const maxMinMatch = query.match(
    /SELECT\s+MAX$$(\w+)$$\s+AS\s+(\w+),\s+MIN$$(\w+)$$\s+AS\s+(\w+)\s+FROM\s+(\w+)/i
  )
  if (maxMinMatch) {
    const [, maxField, maxAlias, minField, minAlias, table] = maxMinMatch
    const tableData = (mockDatabase as any)[table.toLowerCase()]
    if (!tableData) throw new Error(`Table "${table}" not found`)

    const values = tableData.map((r: any) => r[maxField.toLowerCase()])
    return [
      {
        [maxAlias]: Math.max(...values),
        [minAlias]: Math.min(...values),
      },
    ]
  }

  // DISTINCT query
  const distinctMatch = query.match(/SELECT\s+DISTINCT\s+(\w+)\s+FROM\s+(\w+)/i)
  if (distinctMatch) {
    const [, column, table] = distinctMatch
    const tableData = (mockDatabase as any)[table.toLowerCase()]
    if (!tableData) throw new Error(`Table "${table}" not found`)

    const unique = [...new Set(tableData.map((r: any) => r[column.toLowerCase()]))]
    return unique.map((val) => ({ [column.toLowerCase()]: val }))
  }

  // JOIN query
  const joinMatch = query.match(
    /SELECT\s+(.+?)\s+FROM\s+(\w+)\s+s\s+JOIN\s+(\w+)\s+e\s+ON\s+s\.(\w+)\s*=\s*e\.(\w+)(?:\s+WHERE\s+(.+))?/i
  )
  if (joinMatch) {
    const [, columns, table1, table2, joinField1, joinField2, whereClause] = joinMatch
    const data1 = (mockDatabase as any)[table1.toLowerCase()]
    const data2 = (mockDatabase as any)[table2.toLowerCase()]

    if (!data1 || !data2) throw new Error('Tables not found')

    let results = data1.flatMap((row1: any) =>
      data2
        .filter((row2: any) => row1[joinField1.toLowerCase()] === row2[joinField2.toLowerCase()])
        .map((row2: any) => ({ ...row1, ...row2 }))
    )

    if (whereClause) {
      const whereUpper = whereClause.toUpperCase()
      results = results.filter((row) => {
        if (whereUpper.includes('=')) {
          const match = whereClause.match(/(\w+)\s*=\s*'(.+)'/i)
          if (match) {
            return row[match[1].toLowerCase()] === match[2]
          }
        }
        return true
      })
    }

    const columnList = columns.split(',').map((c) => {
      const parts = c.trim().split('.')
      return parts[parts.length - 1].toLowerCase()
    })

    return results.map((row) => {
      const filtered: any = {}
      columnList.forEach((col) => {
        if (col in row) filtered[col] = row[col]
      })
      return filtered
    })
  }

  throw new Error(`Query not supported: ${sql}`)
}
