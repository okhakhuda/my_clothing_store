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

    const cookieName = process.env.NODE_ENV === 'production' ? '__Secure-authjs.session-token' : 'authjs.session-token'

    const token = await getToken({
      req: request,
      secret: process.env.AUTH_SECRET,
      cookieName,
      salt: cookieName,
      secureCookie: process.env.NODE_ENV === 'production',
    })

    if (!token?.backendAccessToken) {
      console.error('[USER ORDERS] Backend JWT missing')

      return NextResponse.json({ message: 'Backend token missing' }, { status: 401 })
    }

    const response = await fetch(`${process.env.BACKEND_URL}/api/orders/user/${session.user.id}`, {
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
