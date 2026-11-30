import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { getToken } from 'next-auth/jwt'

export async function POST(request) {
  try {
    const session = await auth()

    if (!session?.user?.email) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const token = await getToken({
      req: request,
      secret: process.env.AUTH_SECRET,
    })

    if (!token?.backendAccessToken) {
      return NextResponse.json({ message: 'Backend token missing' }, { status: 401 })
    }

    const response = await fetch(`${process.env.BACKEND_URL}/api/users/verify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.backendAccessToken}`,
      },
      body: JSON.stringify({
        email: session.user.email,
      }),
      cache: 'no-store',
    })

    const data = await response.json().catch(() => null)

    return NextResponse.json(data, {
      status: response.status,
    })
  } catch (error) {
    console.error('[REPEAT VERIFY EMAIL ERROR]', error)

    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
