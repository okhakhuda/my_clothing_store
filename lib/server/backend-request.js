import { auth } from '@/auth'
import { getToken } from 'next-auth/jwt'

export async function backendRequest(request, path, options = {}) {
  try {
    // Перевіряємо NextAuth-сесію
    const session = await auth()

    if (!session?.user) {
      return { error: 'Unauthorized', status: 401 }
    }

    // Перевіряємо роль
    if (session.user.role !== 'administrator') {
      return { error: 'Forbidden', status: 403 }
    }

    // Отримуємо backend JWT із NextAuth cookie
    const token = await getToken({
      req: request,
      secret: process.env.AUTH_SECRET,
    })

    if (!token?.backendAccessToken) {
      return { error: 'Backend token missing', status: 401 }
    }

    // Запит до Express
    const response = await fetch(`${process.env.BACKEND_URL}${path}`, {
      ...options,
      headers: {
        ...options.headers,
        Authorization: `Bearer ${token.backendAccessToken}`,
      },
      cache: 'no-store',
    })

    const data = await response.json().catch(() => null)

    return {
      data,
      status: response.status,
    }
  } catch (error) {
    console.error('[BACKEND REQUEST ERROR]', error)

    return {
      error: 'Internal server error',
      status: 500,
    }
  }
}
