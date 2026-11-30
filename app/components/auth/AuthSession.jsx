'use client'

import { useSession } from 'next-auth/react'

const AuthSession = () => {
  const { data: session, status } = useSession()

  if (status === 'loading') {
    return <p>Loading...</p>
  }

  if (!session) {
    return <p>Користувач не авторизований</p>
  }

  return (
    <div>
      <p>Ім'я: {session.user.firstName}</p>

      <p>Email: {session.user.email}</p>

      <p>Role: {session.user.role}</p>

      <p>Verify: {String(session.user.verify)}</p>
    </div>
  )
}

export default AuthSession
