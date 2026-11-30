'use client'

import React, { useEffect } from 'react'
import s from './Header.module.scss'
import Logo from '../Logo/Logo'
import Sidebar from '../Sidebar/Sidebar'
import Search from '../Search/Search'
import CartBtn from '../CartBtn/CartBtn'
import Link from 'next/link'
import { SlHeart } from 'react-icons/sl'
import { FaUser } from 'react-icons/fa'
import { useAppSelector } from '@/app/redux/hooks'
import Image from 'next/image'
import { useState } from 'react'
import { useSession } from 'next-auth/react'

const Header = () => {
  // const [letter, setLetter] = useState('')
  const { data: session, status } = useSession()

  const user = session?.user

  const avatar = user?.avatarUrl

  const firstName = user?.firstName || ''
  const lastName = user?.lastName || ''

  // const avatar = useAppSelector(state => state.auth.user?.avatarUrl)
  // const firstName = useAppSelector(state => state.auth.user?.firstName)
  // const lastName = useAppSelector(state => state.auth.user?.lastName)

  // useEffect(() => {
  //   if (!avatar) {
  //     const firstLetter = firstName?.charAt(0).toUpperCase() ?? ''
  //     const lastLetter = lastName?.charAt(0).toUpperCase() ?? ''
  //     setLetter(`${firstLetter}${lastLetter}`)
  //   }
  // }, [avatar, firstName, lastName])

  const letter = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()

  return (
    <header className={s.header}>
      <div className={s.left_side}>
        <Sidebar />
        {/* <Search /> */}
      </div>
      <Logo />
      <div className={s.right_side}>
        <Link href={user ? '/profile' : '/login'}>
          <div className={s.avatar}>
            {status === 'loading' ? null : avatar ? (
              <Image className={s.avatar_img} src={avatar} alt="Мій аватар" width={50} height={50} />
            ) : user ? (
              <p className={s.avatar_letter}>{letter || <FaUser />}</p>
            ) : (
              <FaUser />
            )}
          </div>
        </Link>
        <div className={s.favorites}>
          <Link href="/favorite" rel="preload">
            <span className={s.favorite_icon}>
              <SlHeart />
            </span>
            <div className={s.counter}>0</div>
          </Link>
        </div>
        <CartBtn />
      </div>
    </header>
  )
}

export default Header
