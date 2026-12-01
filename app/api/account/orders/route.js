export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { getToken } from 'next-auth/jwt'

export async function GET(request) {
  try {
    const session = await auth()
    console.log('[AUTH DEBUG]', {
      hasSession: !!session,
      userId: session?.user?.id,
      cookieNames: request.cookies.getAll().map(cookie => cookie.name),
    })

    if (!session?.user?.id) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const cookieName = process.env.NODE_ENV === 'production' ? '__Secure-authjs.session-token' : 'authjs.session-token'

    // const token = await getToken({
    //   req: request,
    //   secret: process.env.AUTH_SECRET,
    //   cookieName,
    //   salt: cookieName,
    //   secureCookie: process.env.NODE_ENV === 'production',
    // })
    const token = await getToken({
      req: request,
      secret: process.env.AUTH_SECRET,
      cookieName: 'authjs.session-token',
      salt: 'authjs.session-token',
      secureCookie: false,
    })

    console.log('[TOKEN DEBUG]', {
      hasToken: !!token,
      hasBackendAccessToken: !!token?.backendAccessToken,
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

    // return NextResponse.json(data, {
    //   status: response.status,
    // })
    return NextResponse.json({
      hasSession: !!session,
      hasUserId: !!session?.user?.id,
      hasToken: !!token,
      hasBackendAccessToken: !!token?.backendAccessToken,
      cookieNames: request.cookies.getAll().map(c => c.name),
    })
  } catch (error) {
    console.error('[USER ORDERS ERROR]', error)

    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
