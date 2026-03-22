'use client'

import { SessionProvider } from 'next-auth/react'
import { NextIntlClientProvider } from 'next-intl'
import { ReactNode } from 'react'
import Navbar from '@/components/layout/navbar'

export default function DashboardLayout({
  children,
  locale,
  messages,
  session
}: {
  children: ReactNode
  locale: string
  messages: any
  session: any
}) {
  return (
    <SessionProvider session={session}>
      <NextIntlClientProvider locale={locale} messages={messages}>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <main className="py-6">{children}</main>
        </div>
      </NextIntlClientProvider>
    </SessionProvider>
  )
}