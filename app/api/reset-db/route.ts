import { neon } from '@neondatabase/serverless'

const sql = neon(process.env.DATABASE_URL || '')

export async function POST() {
  try {
    // Mock database is reset on each app load, this endpoint just confirms success
    return Response.json({ success: true, message: 'Mock database ready' })
  } catch (error: any) {
    console.error('Reset Error:', error)
    return Response.json({ error: error.message }, { status: 400 })
  }
}
