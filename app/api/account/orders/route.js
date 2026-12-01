export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { getToken } from 'next-auth/jwt'

export async function GET(request) {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const token = await getToken({
      req: request,
      secret: process.env.AUTH_SECRET,
    })

    if (!token?.backendAccessToken) {
      return NextResponse.json({ message: 'Backend token missing' }, { status: 401 })
    }

    const response = await fetch(`${process.env.BACKEND_URL}/api/orders/user`, {
      headers: {
        Authorization: `Bearer ${token.backendAccessToken}`,
      },
      cache: 'no-store',
    })

    const data = await response.json().catch(() => null)

    return NextResponse.json(data, {
      status: response.status,
    })
  } catch (error) {
    console.error('[USER ORDERS ERROR]', error)

    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
