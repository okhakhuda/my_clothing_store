import NextAuth from 'next-auth'

import Google from 'next-auth/providers/google'
import Credentials from 'next-auth/providers/credentials'

const BACKEND_URL = process.env.BACKEND_URL

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: process.env.AUTH_SECRET,

  trustHost: true,

  session: {
    strategy: 'jwt',
    maxAge: 8 * 60 * 60,
  },

  pages: {
    signIn: '/login',
  },

  providers: [
    // ==================================
    // EMAIL + PASSWORD
    // ==================================

    Credentials({
      name: 'Credentials',

      credentials: {
        email: {
          label: 'Email',
          type: 'email',
        },

        password: {
          label: 'Password',
          type: 'password',
        },
      },

      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        const response = await fetch(`${BACKEND_URL}/api/auth/login`, {
          method: 'POST',

          headers: {
            'Content-Type': 'application/json',
          },

          body: JSON.stringify({
            email: credentials.email,
            password: credentials.password,
          }),

          cache: 'no-store',
        })

        if (!response.ok) {
          return null
        }

        const result = await response.json()

        if (!result.token || !result.user) {
          return null
        }

        return {
          ...result.user,

          backendAccessToken: result.token,
        }
      },
    }),

    // ==================================
    // GOOGLE
    // ==================================

    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
  ],

  // ==================================
  // CALLBACKS
  // ==================================

  callbacks: {
    async jwt({ token, user, account, trigger }) {
      console.log('[JWT CALLBACK]', {
        trigger,
        hasUser: !!user,
        hasAccount: !!account,
        hasBackendToken: !!token.backendAccessToken,
      })
      // Google authorization
      if (account?.provider === 'google' && account.id_token) {
        const response = await fetch(`${BACKEND_URL}/api/auth/google`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            idToken: account.id_token,
          }),
          cache: 'no-store',
        })

        const result = await response.json()

        if (!response.ok) {
          throw new Error(result.message || 'Google authentication failed')
        }

        token.backendAccessToken = result.token
        token.userId = result.user.id

        token.user = {
          id: result.user.id,
          firstName: result.user.firstName,
          lastName: result.user.lastName,
          email: result.user.email,
          phone: result.user.phone,
          avatarUrl: result.user.avatarUrl,
          role: result.user.role,
          verify: result.user.verify,
        }
      }

      // Email + password authorization
      else if (user) {
        token.backendAccessToken = user.backendAccessToken
        token.userId = user.id

        token.user = {
          id: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          phone: user.phone,
          avatarUrl: user.avatarUrl,
          role: user.role,
          verify: user.verify,
        }
      }

      // Refresh session from backend
      else if (trigger === 'update' && token.backendAccessToken) {
        try {
          const response = await fetch(`${BACKEND_URL}/api/auth/current`, {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${token.backendAccessToken}`,
              Accept: 'application/json',
            },
            cache: 'no-store',
          })

          const result = await response.json()

          if (!response.ok) {
            return token
          }

          // Враховуємо можливу вкладеність data.data
          const currentUser = result.data?.data || result.data

          if (currentUser?.id || currentUser?._id) {
            token.userId = currentUser.id || currentUser._id

            token.user = {
              ...token.user,
              id: currentUser.id || currentUser._id,
              firstName: currentUser.firstName,
              lastName: currentUser.lastName,
              email: currentUser.email,
              phone: currentUser.phone,
              avatarUrl: currentUser.avatarUrl,
              role: currentUser.role,
              verify: currentUser.verify,
            }
          } else {
            console.error('[SESSION UPDATE] User data not found:', result)
          }
        } catch (error) {
          console.error('[SESSION UPDATE ERROR]', error)
        }
      }

      return token
    },

    async session({ session, token }) {
      session.user = {
        ...session.user,
        ...token.user,
      }

      return session
    },
  },

  events: {
    async signOut({ token }) {
      if (!token?.backendAccessToken) return

      try {
        await fetch(`${process.env.BACKEND_URL}/api/auth/logout`, {
          method: 'POST',

          headers: {
            Authorization: `Bearer ${token.backendAccessToken}`,
          },

          cache: 'no-store',
        })
      } catch (error) {
        console.error('Backend logout error:', error)
      }
    },
  },
})
