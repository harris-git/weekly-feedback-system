'use client'

import { SessionProvider } from 'next-auth/react'
import { NextIntlClientProvider } from 'next-intl'
import { useState } from 'react'
import { Toaster } from '@/components/ui/sonner'
import type { ReactNode } from 'react'
import type { Session } from 'next-auth'

export default function Providers({
  children,
  locale,
  messages,
  session
}: {
  children: ReactNode
  locale: string
  messages: any
  session: Session | null
}) {
  return (
    <SessionProvider session={session}>
      <NextIntlClientProvider locale={locale} messages={messages}>
        {children}
      </NextIntlClientProvider>
    </SessionProvider>
  )
}