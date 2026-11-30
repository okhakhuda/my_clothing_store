import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { getToken } from 'next-auth/jwt'

export async function POST(request) {
  try {
    const session = await auth()

    let backendAccessToken = null

    if (session?.user) {
      const token = await getToken({
        req: request,
        secret: process.env.AUTH_SECRET,
      })

      if (!token?.backendAccessToken) {
        return NextResponse.json({ message: 'Backend token missing' }, { status: 401 })
      }

      backendAccessToken = token.backendAccessToken
    }

    const orderData = await request.json()

    const headers = {
      'Content-Type': 'application/json',
    }

    if (backendAccessToken) {
      headers.Authorization = `Bearer ${backendAccessToken}`
    }

    const response = await fetch(`${process.env.BACKEND_URL}/api/orders`, {
      method: 'POST',
      headers,
      body: JSON.stringify(orderData),
      cache: 'no-store',
    })

    const data = await response.json().catch(() => null)

    return NextResponse.json(data, {
      status: response.status,
    })
  } catch (error) {
    console.error('[CREATE ORDER ERROR]', error)

    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
