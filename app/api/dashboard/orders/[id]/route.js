import { NextResponse } from 'next/server'
import { backendRequest } from '@/lib/server/backend-request'

// Отримати одне замовлення
export async function GET(request, { params }) {
  const { id } = params

  const result = await backendRequest(request, `/api/orders/${encodeURIComponent(id)}`)

  if (result.error) {
    return NextResponse.json({ message: result.error }, { status: result.status })
  }

  return NextResponse.json(result.data, {
    status: result.status,
  })
}

// Оновити замовлення
export async function PUT(request, { params }) {
  const { id } = params

  const body = await request.json()

  const result = await backendRequest(request, `/api/orders/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })

  if (result.error) {
    return NextResponse.json({ message: result.error }, { status: result.status })
  }

  return NextResponse.json(result.data, {
    status: result.status,
  })
}

// Видалити замовлення
export async function DELETE(request, { params }) {
  const { id } = params

  const result = await backendRequest(request, `/api/orders/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })

  if (result.error) {
    return NextResponse.json({ message: result.error }, { status: result.status })
  }

  return NextResponse.json(result.data, {
    status: result.status,
  })
}
