import { executeQueryOnMockData } from '../mock-db'

export async function POST(request: Request) {
  try {
    const { sql: userSql } = await request.json()

    if (!userSql || typeof userSql !== 'string') {
      return Response.json({ error: 'Invalid SQL query' }, { status: 400 })
    }

    const results = executeQueryOnMockData(userSql)

    return Response.json({ results })
  } catch (error: any) {
    console.error('SQL Error:', error.message)
    return Response.json(
      { error: error.message || 'Failed to execute query' },
      { status: 400 }
    )
  }
}
