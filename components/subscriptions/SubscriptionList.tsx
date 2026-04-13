'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { formatCurrency, daysUntilBilling, CATEGORY_CONFIG, BILLING_CYCLE_LABELS } from '@/lib/utils'
import { SubscriptionForm } from '@/components/subscriptions/SubscriptionForm'
import { SubscriptionFilters } from '@/components/subscriptions/SubscriptionFilters'
import type { Subscription } from '@/types/subscription'

export function SubscriptionList({ subscriptions }: { subscriptions: Subscription[] }) {
    const router = useRouter()
    const [editingId, setEditingId] = useState<string | null>(null)
    const [historyId, setHistoryId] = useState<string | null>(null)
    const [history, setHistory] = useState<any[]>([])
    const [search, setSearch] = useState('')
    const [category, setCategory] = useState('all')
    const [sortBy, setSortBy] = useState('date')

    async function handleDelete(id: string, name: string) {
        if (!confirm(`¿Eliminar ${name}?`)) return
        const supabase = createClient()
        const { data: { user } } = await supabase.auth.getUser()
        await supabase.from('subscription_history').insert({
            user_id: user!.id, subscription_id: id, action: 'deleted',
        })
        await supabase.from('subscriptions').delete().eq('id', id)
        router.refresh()
    }

    async function handleToggle(id: string, current: boolean, name: string) {
        const supabase = createClient()
        const { data: { user } } = await supabase.auth.getUser()
        await supabase.from('subscriptions').update({ is_active: !current }).eq('id', id)
        await supabase.from('subscription_history').insert({
            user_id: user!.id, subscription_id: id,
            action: current ? 'paused' : 'activated',
            changes: { name },
        })
        router.refresh()
    }

    async function handleShowHistory(id: string) {
        if (historyId === id) { setHistoryId(null); return }
        const supabase = createClient()
        const { data } = await supabase
            .from('subscription_history')
            .select('*')
            .eq('subscription_id', id)
            .order('created_at', { ascending: false })
            .limit(10)
        setHistory(data ?? [])
        setHistoryId(id)
    }

    function handleFilter(s: string, c: string, sort: string) {
        setSearch(s); setCategory(c); setSortBy(sort)
    }

    const ACTION_LABELS: Record<string, string> = {
        created: '✅ Creada',
        updated: '✏️ Editada',
        paused: '⏸️ Pausada',
        activated: '▶️ Activada',
        deleted: '🗑️ Eliminada',
    }

    let filtered = subscriptions.filter(sub => {
        const matchSearch = sub.name.toLowerCase().includes(search.toLowerCase())
        const matchCategory = category === 'all' || sub.category === category
        return matchSearch && matchCategory
    })

    filtered = [...filtered].sort((a, b) => {
        if (sortBy === 'name') return a.name.localeCompare(b.name)
        if (sortBy === 'amount_asc') return a.amount - b.amount
        if (sortBy === 'amount_desc') return b.amount - a.amount
        return new Date(a.next_billing_date).getTime() - new Date(b.next_billing_date).getTime()
    })

    return (
        <div className="space-y-4">

            <SubscriptionFilters onFilter={handleFilter} />

            {filtered.length === 0 && subscriptions.length > 0 && (
                <div className="bg-card border rounded-xl p-8 text-center text-muted-foreground">
                    <p className="text-2xl mb-2">🔍</p>
                    <p className="font-medium">Sin resultados</p>
                    <p className="text-sm mt-1">Prueba con otro filtro o búsqueda</p>
                </div>
            )}

            {subscriptions.length === 0 && (
                <div className="bg-card border rounded-xl p-12 text-center">
                    <p className="text-4xl mb-4">📋</p>
                    <p className="text-lg font-medium">No tienes suscripciones aún</p>
                    <p className="text-muted-foreground mt-1">
                        Agrega tu primera suscripción con el botón de arriba
                    </p>
                </div>
            )}

            {filtered.map(sub => {
                const days = daysUntilBilling(sub.next_billing_date)
                const catConfig = CATEGORY_CONFIG[sub.category]
                const isEditing = editingId === sub.id
                const showHist = historyId === sub.id

                return (
                    <div key={sub.id}
                        className={`bg-card border rounded-xl p-5 transition-opacity ${!sub.is_active ? 'opacity-50' : ''
                            }`}>

                        {isEditing ? (
                            <div>
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="font-semibold">Editando: {sub.name}</h3>
                                    <button onClick={() => setEditingId(null)}
                                        className="text-muted-foreground hover:text-foreground">✕</button>
                                </div>
                                <SubscriptionForm
                                    id={sub.id}
                                    initial={{
                                        ...sub,
                                        description: sub.description ?? undefined,
                                        cancel_url: sub.cancel_url ?? undefined,
                                        notes: sub.notes ?? undefined,
                                    }}
                                    onSuccess={() => { setEditingId(null); router.refresh() }}
                                />
                            </div>
                        ) : (
                            <>
                                <div className="flex items-center justify-between gap-4">

                                    {/* Logo + Info */}
                                    <div className="flex items-center gap-4 flex-1 min-w-0">
                                        <div className="w-10 h-10 rounded-lg overflow-hidden bg-muted flex items-center justify-center shrink-0">
                                            {sub.cancel_url ? (
                                                <img
                                                    src={`https://www.google.com/s2/favicons?domain=${new URL(sub.cancel_url).hostname}&sz=64`}
                                                    alt={sub.name}
                                                    className="w-8 h-8"
                                                    onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                                                />
                                            ) : (
                                                <span className="text-xl">{catConfig.emoji}</span>
                                            )}
                                        </div>
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <p className="font-semibold truncate">{sub.name}</p>
                                                <span className={`text-xs px-2 py-0.5 rounded-full ${catConfig.color}`}>
                                                    {catConfig.label}
                                                </span>
                                                {!sub.is_active && (
                                                    <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                                                        Pausada
                                                    </span>
                                                )}
                                                {sub.amount === 0 && (
                                                    <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                                                        ⚠️ Sin monto
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-sm text-muted-foreground mt-0.5">
                                                {BILLING_CYCLE_LABELS[sub.billing_cycle]} ·{' '}
                                                {days <= 0 ? '¡Cobro hoy!' : days <= 7 ? `⚠️ En ${days} días` : `En ${days} días`}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Monto */}
                                    <div className="text-right shrink-0">
                                        <p className="font-bold text-lg">
                                            {formatCurrency(sub.amount, sub.currency)}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {new Date(sub.next_billing_date).toLocaleDateString('es-CL')}
                                        </p>
                                    </div>

                                    {/* Acciones */}
                                    <div className="flex items-center gap-2 shrink-0 flex-wrap">
                                        {sub.cancel_url && (
                                            <a href={sub.cancel_url} target="_blank" rel="noopener noreferrer"
                                                className="text-xs px-3 py-1.5 border rounded-lg text-destructive
                                   border-destructive/30 hover:bg-destructive/10 transition">
                                                Cancelar
                                            </a>
                                        )}
                                        <button onClick={() => setEditingId(sub.id)}
                                            className="text-xs px-3 py-1.5 border rounded-lg hover:bg-accent transition">
                                            Editar
                                        </button>
                                        <button onClick={() => handleToggle(sub.id, sub.is_active, sub.name)}
                                            className="text-xs px-3 py-1.5 border rounded-lg hover:bg-accent transition">
                                            {sub.is_active ? 'Pausar' : 'Activar'}
                                        </button>
                                        <button onClick={() => handleShowHistory(sub.id)}
                                            className="text-xs px-3 py-1.5 border rounded-lg hover:bg-accent transition">
                                            📋 Historial
                                        </button>
                                        <button onClick={() => handleDelete(sub.id, sub.name)}
                                            className="text-xs px-3 py-1.5 border rounded-lg text-destructive
                                 border-destructive/30 hover:bg-destructive/10 transition">
                                            Eliminar
                                        </button>
                                    </div>

                                </div>

                                {/* Historial */}
                                {showHist && (
                                    <div className="mt-4 pt-4 border-t space-y-2">
                                        <p className="text-sm font-medium text-muted-foreground">
                                            Historial de cambios
                                        </p>
                                        {history.length === 0 ? (
                                            <p className="text-sm text-muted-foreground">Sin historial aún</p>
                                        ) : (
                                            history.map(h => (
                                                <div key={h.id} className="flex items-center justify-between text-sm">
                                                    <span>{ACTION_LABELS[h.action] ?? h.action}</span>
                                                    <span className="text-muted-foreground text-xs">
                                                        {new Date(h.created_at).toLocaleDateString('es-CL')}{' '}
                                                        {new Date(h.created_at).toLocaleTimeString('es-CL', {
                                                            hour: '2-digit', minute: '2-digit'
                                                        })}
                                                    </span>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                )
            })}
        </div>
    )
}