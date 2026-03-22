import { Inter } from 'next/font/google'
import '../globals.css'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { notFound } from 'next/navigation'
import { locales } from '@/i18n'
import enMessages from '../../messages/en.json'
import zhMessages from '../../messages/zh.json'
import Providers from '@/components/providers'
import type { Locale } from '@/i18n'

const inter = Inter({ subsets: ['latin'] })

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

export default async function LocaleLayout({
  children,
  params: { locale }
}: {
  children: React.ReactNode
  params: { locale: Locale }
}) {
  if (!locales.includes(locale)) notFound()

  const session = await getServerSession(authOptions)
  const messages = locale === 'zh' ? zhMessages : enMessages

  return (
    <html lang={locale} className="h-full">
      <body className={`${inter.className} h-full`}>
        <Providers locale={locale} messages={messages} session={session}>
          {children}
        </Providers>
      </body>
    </html>
  )
}