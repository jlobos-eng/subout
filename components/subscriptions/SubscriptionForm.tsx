'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { BILLING_CYCLE_LABELS, CATEGORY_CONFIG } from '@/lib/utils'
import { findService } from '@/lib/utils/services'
import type { SubscriptionFormData } from '@/types/subscription'

export function SubscriptionForm({
    onSuccess,
    initial,
    id,
}: {
    onSuccess: () => void
    initial?: Partial<SubscriptionFormData>
    id?: string
}) {
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [autoDetected, setAutoDetected] = useState(false)

    const [form, setForm] = useState<SubscriptionFormData>({
        name: initial?.name ?? '',
        description: initial?.description ?? '',
        amount: initial?.amount ?? 0,
        currency: initial?.currency ?? 'CLP',
        billing_cycle: initial?.billing_cycle ?? 'monthly',
        next_billing_date: initial?.next_billing_date ?? '',
        category: initial?.category ?? 'other',
        cancel_url: initial?.cancel_url ?? '',
        notes: initial?.notes ?? '',
    })

    function handleChange(
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
    ) {
        const { name, value } = e.target

        if (name === 'name') {
            const service = findService(value)
            if (service) {
                setAutoDetected(true)
                setForm(prev => ({
                    ...prev,
                    name: value,
                    cancel_url: service.cancel_url,
                    category: service.category as SubscriptionFormData['category'],
                }))
                return
            } else {
                setAutoDetected(false)
            }
        }

        setForm(prev => ({
            ...prev,
            [name]: name === 'amount' ? Number(value) : value,
        }))
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setLoading(true)
        setError(null)

        const supabase = createClient()
        const { data: { user } } = await supabase.auth.getUser()

        const payload = {
            ...form,
            user_id: user!.id,
            description: form.description || null,
            cancel_url: form.cancel_url || null,
            notes: form.notes || null,
        }

        const { error, data } = id
            ? await supabase.from('subscriptions').update(payload).eq('id', id).select().single()
            : await supabase.from('subscriptions').insert(payload).select().single()

        if (error) {
            setError('Error al guardar. Intenta de nuevo.')
            setLoading(false)
            return
        }

        // Registrar historial
        await supabase.from('subscription_history').insert({
            user_id: user!.id,
            subscription_id: data.id,
            action: id ? 'updated' : 'created',
            changes: { name: form.name, amount: form.amount },
        })

        router.refresh()
        onSuccess()
    }

    const inputClass = `w-full px-3 py-2 border rounded-lg bg-background text-sm
                      focus:outline-none focus:ring-2 focus:ring-primary`

    return (
        <form onSubmit={handleSubmit} className="space-y-4">

            <div className="space-y-2">
                <label className="text-sm font-medium">Nombre *</label>
                <input name="name" value={form.name} onChange={handleChange}
                    placeholder="Netflix, Spotify..." required className={inputClass} />
                {autoDetected && (
                    <p className="text-xs text-green-600 flex items-center gap-1">
                        ✓ Servicio reconocido — link de cancelación agregado automáticamente
                    </p>
                )}
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <label className="text-sm font-medium">Monto *</label>
                    <input name="amount" type="number" min="0" step="0.01"
                        value={form.amount} onChange={handleChange}
                        required className={inputClass} />
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium">Moneda</label>
                    <select name="currency" value={form.currency}
                        onChange={handleChange} className={inputClass}>
                        <option value="CLP">CLP</option>
                        <option value="USD">USD</option>
                        <option value="EUR">EUR</option>
                    </select>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <label className="text-sm font-medium">Ciclo de cobro *</label>
                    <select name="billing_cycle" value={form.billing_cycle}
                        onChange={handleChange} className={inputClass}>
                        {Object.entries(BILLING_CYCLE_LABELS).map(([value, label]) => (
                            <option key={value} value={value}>{label}</option>
                        ))}
                    </select>
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium">Próximo cobro *</label>
                    <input name="next_billing_date" type="date"
                        value={form.next_billing_date} onChange={handleChange}
                        required className={inputClass} />
                </div>
            </div>

            <div className="space-y-2">
                <label className="text-sm font-medium">Categoría</label>
                <select name="category" value={form.category}
                    onChange={handleChange} className={inputClass}>
                    {Object.entries(CATEGORY_CONFIG).map(([value, { label, emoji }]) => (
                        <option key={value} value={value}>{emoji} {label}</option>
                    ))}
                </select>
            </div>

            <div className="space-y-2">
                <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">Link de cancelación</label>
                    {autoDetected && (
                        <span className="text-xs text-green-600">✓ Auto-completado</span>
                    )}
                </div>
                <input name="cancel_url" type="url" value={form.cancel_url ?? ''}
                    onChange={handleChange} placeholder="https://..."
                    className={inputClass} />
                <p className="text-xs text-muted-foreground">
                    Para servicios conocidos se completa solo
                </p>
            </div>

            <div className="space-y-2">
                <label className="text-sm font-medium">Notas</label>
                <textarea name="notes" value={form.notes ?? ''} onChange={handleChange}
                    placeholder="Notas adicionales..." rows={2}
                    className={inputClass} />
            </div>

            {error && (
                <p className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-lg">
                    {error}
                </p>
            )}

            <button type="submit" disabled={loading}
                className="w-full py-2 px-4 bg-primary text-primary-foreground font-medium
                   rounded-lg hover:opacity-90 transition disabled:opacity-50">
                {loading ? 'Guardando...' : id ? 'Guardar cambios' : 'Agregar suscripción'}
            </button>

        </form>
    )
}