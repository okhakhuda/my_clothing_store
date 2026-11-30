'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import s from './layout.module.scss'

export default function DashboardContent({ children }) {
  const pathname = usePathname()

  const isActive = path => (pathname === path || pathname.startsWith(`${path}/`) ? s.active : '')

  return (
    <div className={s.dashboard}>
      <nav className={s.sidebar}>
        <ul className={s.menu}>
          <li>
            <Link href="/dashboard/orders" className={isActive('/dashboard/orders')}>
              Замовлення
            </Link>
          </li>
          <li>
            <Link href="/dashboard/products" className={isActive('/dashboard/products')}>
              Продукти
            </Link>
          </li>
          <li>
            <Link href="/dashboard/categories" className={isActive('/dashboard/categories')}>
              Категорії
            </Link>
          </li>
          <li>
            <Link href="/dashboard/mainCategories" className={isActive('/dashboard/mainCategories')}>
              Головні категорії
            </Link>
          </li>
        </ul>
      </nav>

      <main className={s.content}>{children}</main>
    </div>
  )
}
