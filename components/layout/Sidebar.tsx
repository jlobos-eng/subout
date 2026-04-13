'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useTheme } from 'next-themes'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'

const links = [
    { href: '/dashboard', label: 'Dashboard', emoji: '📊' },
    { href: '/subscriptions', label: 'Suscripciones', emoji: '📋' },
    { href: '/notifications', label: 'Alertas', emoji: '🔔' },
    { href: '/settings', label: 'Configuración', emoji: '⚙️' },
]

export function Sidebar() {
    const pathname = usePathname()
    const router = useRouter()
    const { theme, setTheme } = useTheme()
    const [mounted, setMounted] = useState(false)
    const [collapsed, setCollapsed] = useState(false)

    useEffect(() => setMounted(true), [])

    async function handleLogout() {
        const supabase = createClient()
        await supabase.auth.signOut()
        router.push('/login')
        router.refresh()
    }

    return (
        <aside className={cn(
            'border-r bg-card flex flex-col h-screen transition-all duration-300',
            collapsed ? 'w-16' : 'w-64'
        )}>

            {/* Logo + toggle */}
            <div className="p-4 border-b flex items-center justify-between">
                {!collapsed && (
                    <div>
                        <h1 className="text-2xl font-bold text-primary">SubOut</h1>
                        <p className="text-xs text-muted-foreground mt-0.5">
                            Gestión de suscripciones
                        </p>
                    </div>
                )}
                <button
                    onClick={() => setCollapsed(!collapsed)}
                    className={cn(
                        'p-1.5 rounded-lg hover:bg-accent transition-colors text-muted-foreground',
                        collapsed && 'mx-auto'
                    )}
                    title={collapsed ? 'Expandir menú' : 'Minimizar menú'}
                >
                    {collapsed ? '→' : '←'}
                </button>
            </div>

            {/* Nav links */}
            <nav className="flex-1 p-2 space-y-1">
                {links.map(link => (
                    <Link
                        key={link.href}
                        href={link.href}
                        title={collapsed ? link.label : undefined}
                        className={cn(
                            'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                            collapsed ? 'justify-center' : '',
                            pathname === link.href
                                ? 'bg-primary text-primary-foreground'
                                : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                        )}
                    >
                        <span className="text-base shrink-0">{link.emoji}</span>
                        {!collapsed && link.label}
                    </Link>
                ))}
            </nav>

            {/* Theme toggle + Logout */}
            <div className="p-2 border-t space-y-1">

                {mounted && (
                    <button
                        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                        title={collapsed ? (theme === 'dark' ? 'Modo claro' : 'Modo oscuro') : undefined}
                        className={cn(
                            'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm',
                            'font-medium text-muted-foreground hover:bg-accent',
                            'hover:text-accent-foreground transition-colors',
                            collapsed && 'justify-center'
                        )}
                    >
                        <span className="shrink-0">{theme === 'dark' ? '☀️' : '🌙'}</span>
                        {!collapsed && (theme === 'dark' ? 'Modo claro' : 'Modo oscuro')}
                    </button>
                )}

                <button
                    onClick={handleLogout}
                    title={collapsed ? 'Cerrar sesión' : undefined}
                    className={cn(
                        'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm',
                        'font-medium text-muted-foreground hover:bg-destructive/10',
                        'hover:text-destructive transition-colors',
                        collapsed && 'justify-center'
                    )}
                >
                    <span className="shrink-0">🚪</span>
                    {!collapsed && 'Cerrar sesión'}
                </button>

            </div>
        </aside>
    )
}