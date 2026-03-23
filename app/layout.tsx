import type { Metadata } from 'next'
import { Inter, JetBrains_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const _inter = Inter({ subsets: ["latin"], variable: '--font-sans' });
const _jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: '--font-mono' });

export const metadata: Metadata = {
  title: 'PictoPy - Shared Album',
  description: 'View and download shared photos from PictoPy',
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/128x128.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/128x128.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/128x128.png',
        type: 'image/svg+xml',
      },
    ],
    apple: '/128x128.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans antialiased" suppressHydrationWarning>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
