'use client'

import { useState, useEffect } from 'react'
// import { useAppDispatch, useAppSelector } from '@/app/redux/hooks'
// import { loginThunk } from '../../redux/features/auth/thunks'
import { signIn, getSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import ValidatedInput from '../ui/ValidatedInput/ValidatedInput'
import { useFormValidation } from '../hooks/useFormValidation'
import s from './Login.module.scss'

function Login() {
  const [serverError, setServerError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  // const dispatch = useAppDispatch()
  const router = useRouter()

  // const token = useAppSelector(state => state.auth.token)
  // const user = useAppSelector(state => state.auth.user)

  // useEffect(() => {
  //   if (token && user?.role === 'administrator') {
  //     router.push('/dashboard/orders')
  //   } else if (token && user?.role === 'user') {
  //     router.push('/')
  //   }
  // }, [router, token, user?.role])

  const { values, errors, handleChange, hasErrors, reset } = useFormValidation(true)

  const isFormValid =
    !hasErrors &&
    // values.phone &&
    values.email &&
    values.password &&
    !isLoading

  const handleSubmit = async e => {
    e.preventDefault()

    if (!isFormValid) return

    setIsLoading(true)
    try {
      // await dispatch(loginThunk({ email: values.email, password: values.password })).unwrap()
      const result = await signIn('credentials', {
        email: values.email,
        password: values.password,
        redirect: false,
      })

      if (!result || result.error) {
        throw new Error('Неправильний email або пароль')
      }

      // Отримуємо актуальну сесію
      const session = await getSession()
      reset()
      // Перенаправлення залежно від ролі
      if (session?.user?.role === 'administrator') {
        router.replace('/dashboard/orders')
      } else {
        router.replace('/')
      }
    } catch (error) {
      setServerError(error.message || 'Помилка авторизації')
      // handleChange('email', values.email)
      // handleChange('password', values.password)
    } finally {
      setIsLoading(false)
    }
  }

  const handleGoogleLogin = async () => {
    setIsLoading(true)
    setServerError('')

    try {
      await signIn('google', {
        callbackUrl: '/',
      })
    } catch {
      setServerError('Не вдалося увійти через Google')
      setIsLoading(false)
    }
  }

  return (
    <div className={s.loginWrapper}>
      <div className={s.loginContainer}>
        <div className={s.loginCard}>
          <h2 className={s.loginTitle}>Вхід в акаунт</h2>

          <form className={s.loginForm} onSubmit={handleSubmit}>
            <div className={s.formGroup}>
              <ValidatedInput
                name="email"
                type="email"
                label="Email *"
                value={values.email}
                onChange={value => handleChange('email', value)}
                error={errors.email}
                disabled={isLoading}
                className={s.formField}
              />
            </div>

            <div className={s.formGroup}>
              <ValidatedInput
                name="password"
                type="password"
                label="Пароль *"
                value={values.password}
                onChange={value => handleChange('password', value)}
                error={errors.password}
                disabled={isLoading}
                placeholder="Введіть ваш пароль"
                className={s.formField}
              />
            </div>
            {serverError && <p className={s.serverError}>{serverError}</p>}

            <button
              className={`${s.submitButton} ${!isFormValid ? s.submitButtonDisabled : ''}`}
              type="submit"
              disabled={!isFormValid || isLoading}
            >
              {isLoading ? (
                <>
                  <span className={s.spinner}></span>
                  Увійти...
                </>
              ) : (
                'Увійти'
              )}
            </button>
          </form>

          <div className={s.googleLogin}>
            <div className={s.divider}>
              <span>або</span>
            </div>

            <button type="button" className={s.googleButton} onClick={handleGoogleLogin} disabled={isLoading}>
              Увійти через Google
            </button>
          </div>

          <div className={s.loginFooter}>
            <button type="button" className={s.resetButton} onClick={reset} disabled={isLoading}>
              Очистити
            </button>
            {/* <p className={s.helpText}>
              Потрібна допомога?{' '}
              <a href="/forgot-password" className={s.helpLink}>
                Відновити пароль
              </a>
            </p> */}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login
