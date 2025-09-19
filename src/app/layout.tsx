import type { Metadata } from 'next'
import './globals.css'
import { AppProviders } from '@/components/app-providers'
import { AppLayout } from '@/components/app-layout'
import React from 'react'
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import { AppSidebar } from '@/components/land_tokenization/app-sidebar'

export const metadata: Metadata = {
  title: 'Land Tokenization',
  description: 'Tokeniza Land on Solana',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`antialiased bg-white text-black`}>
        <SidebarProvider defaultOpen={false}>
        <AppSidebar />
        <AppProviders>
          <AppLayout >
          <SidebarTrigger />
            {children}
          </AppLayout>
        </AppProviders>
        </SidebarProvider>
      </body>
    </html>
  )
}
// Patch BigInt so we can log it using JSON.stringify without any errors
declare global {
  interface BigInt {
    toJSON(): string
  }
}

BigInt.prototype.toJSON = function () {
  return this.toString()
}
