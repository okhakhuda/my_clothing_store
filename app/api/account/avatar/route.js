import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { getToken } from 'next-auth/jwt'

export const dynamic = 'force-dynamic'

export async function PATCH(request) {
  try {
    const session = await auth()
    console.log('[AUTH DEBUG]', {
      hasSession: !!session,
      userId: session?.user?.id,
      cookieNames: request.cookies.getAll().map(cookie => cookie.name),
    })

    if (!session?.user?.id) {
      return NextResponse.json({ message: 'Необхідно авторизуватися' }, { status: 401 })
    }

    const cookieName = process.env.NODE_ENV === 'production' ? '__Secure-authjs.session-token' : 'authjs.session-token'

    const token = await getToken({
      req: request,
      secret: process.env.AUTH_SECRET,
      cookieName,
      salt: cookieName,
      secureCookie: process.env.NODE_ENV === 'production',
    })

    console.log('[TOKEN DEBUG]', {
      hasToken: !!token,
      hasBackendAccessToken: !!token?.backendAccessToken,
    })

    if (!token?.backendAccessToken) {
      console.error('[AVATAR] Backend JWT missing')

      return NextResponse.json({ message: 'Backend token не знайдено' }, { status: 401 })
    }

    const incomingFormData = await request.formData()
    const avatar = incomingFormData.get('avatarUrl')

    if (!avatar || typeof avatar === 'string') {
      return NextResponse.json({ message: 'Файл аватара не вибрано' }, { status: 400 })
    }

    const formData = new FormData()
    formData.append('avatarUrl', avatar, avatar.name)

    const response = await fetch(`${process.env.BACKEND_URL}/api/users/avatar`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token.backendAccessToken}`,
      },
      body: formData,
      cache: 'no-store',
    })

    const data = await response.json().catch(() => null)

    console.log('[AVATAR] Backend status:', response.status)

    return NextResponse.json(data, {
      status: response.status,
    })
  } catch (error) {
    console.error('[AVATAR UPLOAD ERROR]', error)

    return NextResponse.json({ message: error.message || 'Помилка завантаження аватара' }, { status: 500 })
  }
}
