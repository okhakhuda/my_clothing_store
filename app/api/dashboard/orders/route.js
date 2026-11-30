import { NextResponse } from 'next/server'
import { backendRequest } from '@/lib/server/backend-request'

export async function GET(request) {
  const { searchParams } = new URL(request.url)

  const page = searchParams.get('page') || '1'
  const limit = searchParams.get('limit') || '10'

  const skip = (Number(page) - 1) * Number(limit)

  const result = await backendRequest(request, `/api/orders/?limit=${limit}&skip=${skip}`)

  if (result.error) {
    return NextResponse.json({ message: result.error }, { status: result.status })
  }

  return NextResponse.json(result.data, {
    status: result.status,
  })
}
