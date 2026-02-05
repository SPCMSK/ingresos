import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
    title: 'Sistema de Órdenes de Servicio | Taller Audio Pro',
    description: 'Sistema de gestión de órdenes de servicio para equipos de audio de alta gama',
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="es" className="dark">
            <body className={inter.className}>{children}</body>
        </html>
    )
}
