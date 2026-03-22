import { notFound } from 'next/navigation'
import { getRequestConfig } from 'next-intl/server'

export const locales = ['en', 'zh'] as const
export type Locale = typeof locales[number]

export const defaultLocale: Locale = 'zh'

export default getRequestConfig(async ({ locale }) => {
  if (!locales.includes(locale as any)) notFound()

  return {
    messages: (await import(`../messages/${locale}.json`)).default,
  }
})

export function getLocaleFromPath(pathname: string): Locale {
  const pathLocale = pathname.split('/')[1] as Locale
  return locales.includes(pathLocale) ? pathLocale : defaultLocale
}

export function getPathWithoutLocale(pathname: string): string {
  const pathLocale = pathname.split('/')[1] as Locale
  if (locales.includes(pathLocale)) {
    return pathname.replace(`/${pathLocale}`, '')
  }
  return pathname
}