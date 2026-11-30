import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { getToken } from 'next-auth/jwt'

export async function PATCH(request) {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return NextResponse.json({ message: 'Необхідно авторизуватися' }, { status: 401 })
    }

    const token = await getToken({
      req: request,
      secret: process.env.AUTH_SECRET,
    })

    if (!token?.backendAccessToken) {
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
    console.log('[AVATAR] Backend response:', data)

    return NextResponse.json(data, {
      status: response.status,
    })
  } catch (error) {
    console.error('[AVATAR UPLOAD ERROR]', error)

    return NextResponse.json({ message: error.message || 'Помилка завантаження аватара' }, { status: 500 })
  }
}
