'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { CATEGORY_CONFIG } from '@/lib/utils'
import type { Category } from '@/types/subscription'

interface Connection {
    id?: string
    provider: string
    email: string
    created_at: string
}

interface Suggestion {
    name: string
    cancel_url: string
    category: string
    emoji: string
    email_subject: string
    amount?: number
    currency?: string
}

export function EmailConnections({ connections }: { connections: Connection[] }) {
    const router = useRouter()
    const [scanning, setScanning] = useState<string | null>(null)
    const [suggestions, setSuggestions] = useState<Suggestion[]>([])
    const [selected, setSelected] = useState<Set<string>>(new Set())
    const [saving, setSaving] = useState(false)
    const [done, setDone] = useState(false)

    const gmailConnections = connections.filter(c => c.provider === 'gmail')

    function handleConnectGmail() {
        const params = new URLSearchParams({
            client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? '',
            redirect_uri: `${window.location.origin}/api/auth/callback/google`,
            response_type: 'code',
            scope: 'https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/userinfo.email',
            access_type: 'offline',
            prompt: 'consent',
        })
        window.location.href = `https://accounts.google.com/o/oauth2/v2/auth?${params}`
    }

    async function handleDisconnect(email: string) {
        if (!confirm(`¿Desconectar ${email}?`)) return
        const supabase = createClient()
        await supabase.from('email_connections').delete().eq('email', email)
        router.refresh()
    }

    async function handleScan(email: string) {
        setScanning(email)
        setSuggestions([])
        setDone(false)

        const res = await fetch('/api/gmail', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email }),
        })
        const data = await res.json()

        setSuggestions(data.suggestions ?? [])
        setSelected(new Set(data.suggestions?.map((s: Suggestion) => s.name) ?? []))
        setScanning(null)
    }

    function toggleSelect(name: string) {
        setSelected(prev => {
            const next = new Set(prev)
            next.has(name) ? next.delete(name) : next.add(name)
            return next
        })
    }

    async function handleSave() {
        setSaving(true)
        const supabase = createClient()
        const { data: { user } } = await supabase.auth.getUser()

        const toSave = suggestions.filter(s => selected.has(s.name))

        // Obtener suscripciones existentes para evitar duplicados
        const { data: existing } = await supabase
            .from('subscriptions')
            .select('name')
            .eq('user_id', user!.id)

        const existingNames = new Set(
            existing?.map(s => s.name.toLowerCase()) ?? []
        )

        for (const s of toSave) {
            // Saltar si ya existe
            if (existingNames.has(s.name.toLowerCase())) continue

            await supabase.from('subscriptions').insert({
                user_id: user!.id,
                name: s.name,
                amount: s.amount ?? 0,
                currency: s.currency ?? 'CLP',
                billing_cycle: 'monthly',
                next_billing_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
                    .toISOString().split('T')[0],
                category: s.category as Category,
                cancel_url: s.cancel_url || null,
                is_active: true,
            })
        }

        setSaving(false)
        setDone(true)
        setSuggestions([])
        router.refresh()
    }

    return (
        <div className="space-y-4">

            {/* Cuentas Gmail conectadas */}
            {gmailConnections.length > 0 && (
                <div className="space-y-2">
                    {gmailConnections.map(conn => (
                        <div key={conn.email}
                            className="flex items-center justify-between p-4 border rounded-xl">
                            <div className="flex items-center gap-3">
                                <span className="text-2xl">📧</span>
                                <div>
                                    <p className="font-medium text-sm">{conn.email}</p>
                                    <p className="text-xs text-muted-foreground">
                                        Gmail · Conectado el{' '}
                                        {new Date(conn.created_at).toLocaleDateString('es-CL')}
                                    </p>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => handleScan(conn.email)}
                                    disabled={scanning === conn.email}
                                    className="px-3 py-1.5 bg-primary text-primary-foreground
                             text-xs font-medium rounded-lg hover:opacity-90
                             transition disabled:opacity-50"
                                >
                                    {scanning === conn.email ? '🔍 Escaneando...' : '🔍 Escanear'}
                                </button>
                                <button
                                    onClick={() => handleDisconnect(conn.email)}
                                    className="px-3 py-1.5 border text-xs font-medium rounded-lg
                             text-destructive border-destructive/30
                             hover:bg-destructive/10 transition"
                                >
                                    Desconectar
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Botón agregar Gmail */}
            <button
                onClick={handleConnectGmail}
                className="w-full flex items-center justify-center gap-2 p-4 border-2
                   border-dashed rounded-xl text-sm font-medium text-muted-foreground
                   hover:border-primary hover:text-primary transition-colors"
            >
                <span>+</span>
                {gmailConnections.length === 0 ? 'Conectar Gmail' : 'Conectar otro Gmail'}
            </button>

            {/* Outlook — próximamente */}
            <div className="flex items-center justify-between p-4 border rounded-xl opacity-60">
                <div className="flex items-center gap-3">
                    <span className="text-2xl">📨</span>
                    <div>
                        <p className="font-medium">Outlook</p>
                        <p className="text-sm text-muted-foreground">Próximamente</p>
                    </div>
                </div>
                <span className="text-xs px-3 py-1 bg-muted rounded-full text-muted-foreground">
                    En desarrollo
                </span>
            </div>

            {/* Sugerencias detectadas */}
            {suggestions.length > 0 && (
                <div className="border rounded-xl p-5 space-y-4">
                    <div>
                        <h3 className="font-semibold">
                            🎯 {suggestions.length} suscripciones detectadas
                        </h3>
                        <p className="text-sm text-muted-foreground mt-1">
                            Selecciona las que quieres agregar — puedes editar el monto después
                        </p>
                    </div>

                    <div className="space-y-2">
                        {suggestions.map(s => {
                            const isSelected = selected.has(s.name)
                            const config = CATEGORY_CONFIG[s.category as Category]
                            return (
                                <div
                                    key={s.name}
                                    onClick={() => toggleSelect(s.name)}
                                    className={`flex items-center justify-between p-3 rounded-lg
                              border cursor-pointer transition-colors ${isSelected ? 'border-primary bg-primary/5' : 'border-border hover:bg-accent'
                                        }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <span className="text-xl">{s.emoji}</span>
                                        <div>
                                            <p className="font-medium text-sm">{s.name}</p>
                                            <p className="text-xs text-muted-foreground truncate max-w-xs">
                                                {s.email_subject}
                                            </p>
                                            {s.amount && s.amount > 0 && (
                                                <p className="text-xs text-primary font-medium mt-0.5">
                                                    {s.currency} {s.amount.toLocaleString('es-CL')}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className={`text-xs px-2 py-0.5 rounded-full ${config?.color}`}>
                                            {config?.label}
                                        </span>
                                        <div className={`w-5 h-5 rounded-full border-2 flex items-center
                                    justify-center transition-colors ${isSelected ? 'border-primary bg-primary' : 'border-muted-foreground'
                                            }`}>
                                            {isSelected && <span className="text-white text-xs">✓</span>}
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>

                    <button
                        onClick={handleSave}
                        disabled={saving || selected.size === 0}
                        className="w-full py-2 px-4 bg-primary text-primary-foreground
                       font-medium rounded-lg hover:opacity-90 transition disabled:opacity-50"
                    >
                        {saving ? 'Agregando...' : `Agregar ${selected.size} suscripción${selected.size === 1 ? '' : 'es'}`}
                    </button>
                </div>
            )}

            {done && (
                <p className="text-sm text-green-600 bg-green-50 dark:bg-green-950 px-4 py-3 rounded-lg">
                    ✓ Suscripciones agregadas — recuerda actualizar los montos en Suscripciones
                </p>
            )}

        </div>
    )
}