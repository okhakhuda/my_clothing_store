'use client'

import React, { useState, useEffect, useRef } from 'react'
import { useSession } from 'next-auth/react'
import { useAppSelector, useAppDispatch } from '@/app/redux/hooks'
import { fetchOrderByUserThunk } from '@/app/redux/features/order/thunks'
import { repeatIsSendEmailThunk, updateAvatarThunk } from '@/app/redux/features/auth/thunks'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import s from './Profile.module.scss'

const Profile = () => {
  const [activeTab, setActiveTab] = useState('info')
  const [sendEmail, setSendEmail] = useState(false)
  const [selectedAvatar, setSelectedAvatar] = useState(null)
  const [avatarPreview, setAvatarPreview] = useState(null)
  const [avatarLoading, setAvatarLoading] = useState(false)
  const [avatarError, setAvatarError] = useState('')
  const [avatarVersion, setAvatarVersion] = useState(Date.now())

  const avatarInputRef = useRef(null)

  const { data: session, status, update } = useSession()
  const user = session?.user

  const orders = useAppSelector(state => state.orderByUser.items || [])
  const dispatch = useAppDispatch()
  const router = useRouter()

  // Перевірка авторизації
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.replace('/login')
    }
  }, [status, router])

  // Завантаження замовлень користувача
  useEffect(() => {
    if (status === 'authenticated' && user?.id) {
      dispatch(fetchOrderByUserThunk())
    }
  }, [status, user?.id, dispatch])

  // Повторне надсилання листа верифікації
  const isVerifyEmailUser = async () => {
    if (!user?.email) return

    try {
      const action = await dispatch(repeatIsSendEmailThunk())

      if (action.payload?.status === 'success') {
        setSendEmail(true)
      }
    } catch (error) {
      console.error('Verification email error:', error)
    }
  }

  const handleAvatarChange = event => {
    const file = event.target.files?.[0]

    if (!file) return

    setAvatarError('')

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']

    if (!allowedTypes.includes(file.type)) {
      setAvatarError('Дозволені формати: JPG, PNG або WEBP')
      event.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setAvatarError('Розмір фото не повинен перевищувати 5 МБ')
      event.target.value = ''
      return
    }

    setSelectedAvatar(file)
    setAvatarPreview(URL.createObjectURL(file))
  }

  const handleAvatarUpload = async () => {
    if (!selectedAvatar || avatarLoading) return

    try {
      setAvatarLoading(true)
      setAvatarError('')

      const formData = new FormData()
      formData.append('avatarUrl', selectedAvatar)

      // Завантажуємо фото через Redux thunk
      const uploadResult = await dispatch(updateAvatarThunk(formData)).unwrap()

      // Оновлюємо NextAuth session актуальними даними з backend

      await update({})

      setAvatarVersion(Date.now())

      setSelectedAvatar(null)
      setAvatarPreview(null)

      if (avatarInputRef.current) {
        avatarInputRef.current.value = ''
      }
    } catch (error) {
      console.error('Avatar upload error:', error)

      setAvatarError(typeof error === 'string' ? error : error?.message || 'Не вдалося завантажити аватар')
    } finally {
      setAvatarLoading(false)
    }
  }

  const handleAvatarCancel = () => {
    setSelectedAvatar(null)
    setAvatarPreview(null)
    setAvatarError('')

    if (avatarInputRef.current) {
      avatarInputRef.current.value = ''
    }
  }

  useEffect(() => {
    return () => {
      if (avatarPreview) {
        URL.revokeObjectURL(avatarPreview)
      }
    }
  }, [avatarPreview])

  if (status === 'loading' || status === 'unauthenticated') {
    return null
  }

  if (!user) return null

  // Якщо email не підтверджений
  if (!user.verify) {
    return (
      <div>
        <p>Щоб верифікувати свій акаунт, перейдіть до електронної пошти і підтвердіть свій email.</p>

        <button className={s.btnRepeat} type="button" onClick={isVerifyEmailUser}>
          Відправити ще!
        </button>

        {sendEmail && <p>Лист для підтвердження email надіслано повторно.</p>}
      </div>
    )
  }

  return (
    <section className={s.profile}>
      <div className={s.container}>
        <h1 className={s.title}>Мій профіль</h1>

        <div className={s.tabs}>
          <button
            type="button"
            className={activeTab === 'info' ? s.tabActive : s.tab}
            onClick={() => setActiveTab('info')}
          >
            Особиста інформація
          </button>

          <button
            type="button"
            className={activeTab === 'orders' ? s.tabActive : s.tab}
            onClick={() => setActiveTab('orders')}
          >
            Замовлення ({orders.length})
          </button>
        </div>

        <div className={s.content}>
          {activeTab === 'info' && (
            <div className={s.infoSection}>
              <div className={s.avatarSection}>
                <div className={s.avatarWrapper}>
                  {avatarPreview || user?.avatarUrl ? (
                    <Image
                      key={user.avatarUrl}
                      src={avatarPreview || user.avatarUrl}
                      alt="Аватар користувача"
                      width={100}
                      height={100}
                      unoptimized
                      className={s.avatar}
                    />
                  ) : (
                    <div className={s.avatarPlaceholder}>
                      {user.firstName?.[0] || ''}
                      {user.lastName?.[0] || ''}
                    </div>
                  )}
                </div>

                <div className={s.avatarControls}>
                  <label htmlFor="avatarInput" className={s.avatarSelect}>
                    Вибрати фото
                  </label>

                  <input
                    ref={avatarInputRef}
                    id="avatarInput"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleAvatarChange}
                    hidden
                  />

                  {selectedAvatar && (
                    <div className={s.avatarActions}>
                      <button
                        type="button"
                        onClick={handleAvatarUpload}
                        disabled={avatarLoading}
                        className={s.avatarSave}
                      >
                        {avatarLoading ? 'Завантаження...' : 'Зберегти фото'}
                      </button>

                      <button
                        type="button"
                        onClick={handleAvatarCancel}
                        disabled={avatarLoading}
                        className={s.avatarCancel}
                      >
                        Скасувати
                      </button>
                    </div>
                  )}

                  {avatarError && <p className={s.avatarError}>{avatarError}</p>}

                  <span className={s.avatarHint}>JPG, PNG або WEBP. Максимальний розмір — 5 МБ.</span>
                </div>
              </div>

              <div className={s.infoGrid}>
                <div className={s.infoItem}>
                  <span className={s.label}>Ім’я</span>
                  <span>{user.firstName || '—'}</span>
                </div>

                <div className={s.infoItem}>
                  <span className={s.label}>Прізвище</span>
                  <span>{user.lastName || '—'}</span>
                </div>

                <div className={s.infoItem}>
                  <span className={s.label}>Електронна пошта</span>
                  <span>{user.email || '—'}</span>
                </div>

                <div className={s.infoItem}>
                  <span className={s.label}>Телефон</span>
                  <span>{user.phone || '—'}</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className={s.ordersSection}>
              {orders.length === 0 ? (
                <div className={s.empty}>
                  <p>У вас ще немає замовлень.</p>
                </div>
              ) : (
                <ul className={s.orderList}>
                  {orders.map(order => (
                    <li key={order.id || order.orderNumber} className={s.orderCard}>
                      <div className={s.orderHeader}>
                        <h3>Замовлення № {order.orderNumber}</h3>

                        <span className={s.date}>{new Date(order.createdAt).toLocaleDateString('uk-UA')}</span>
                      </div>

                      <div className={s.products}>
                        {order.products.slice(0, 3).map((product, index) => (
                          <div key={product.id || `${product.productId}-${index}`} className={s.product}>
                            {product.image && (
                              <Image
                                src={product.image}
                                alt={product.name || 'Товар'}
                                width={60}
                                height={60}
                                className={s.productImage}
                              />
                            )}

                            <div className={s.productInfo}>
                              <h4>{product.name}</h4>
                              <p>
                                {product.size}, {product.color}
                              </p>
                              <p>Кількість: {product.quantity}</p>
                            </div>
                          </div>
                        ))}

                        {order.products.length > 3 && (
                          <div className={s.more}>+ {order.products.length - 3} товарів</div>
                        )}
                      </div>

                      <div className={s.orderFooter}>
                        <span className={s.address}>
                          {order.address?.city}, {order.address?.department}
                        </span>

                        <span className={s.total}>{order.totalPrice} грн.</span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default Profile
