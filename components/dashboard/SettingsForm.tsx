'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { Profile } from '@/types/user'

export function SettingsForm({ profile }: { profile: Profile }) {
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [success, setSuccess] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const [form, setForm] = useState({
        full_name: profile?.full_name ?? '',
        currency: profile?.currency ?? 'CLP',
        notify_days_before: profile?.notify_days_before ?? 3,
    })

    function handleChange(
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) {
        const { name, value } = e.target
        setForm(prev => ({
            ...prev,
            [name]: name === 'notify_days_before' ? Number(value) : value,
        }))
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setLoading(true)
        setSuccess(false)
        setError(null)

        const supabase = createClient()
        const { error } = await supabase
            .from('profiles')
            .update(form)
            .eq('id', profile.id)

        if (error) {
            setError('Error al guardar. Intenta de nuevo.')
            setLoading(false)
            return
        }

        setSuccess(true)
        setLoading(false)
        router.refresh()
    }

    const inputClass = `w-full px-3 py-2 border rounded-lg bg-background text-sm
                      focus:outline-none focus:ring-2 focus:ring-primary`

    return (
        <form onSubmit={handleSubmit} className="space-y-5">

            <div className="space-y-2">
                <label className="text-sm font-medium">Nombre completo</label>
                <input
                    name="full_name"
                    value={form.full_name}
                    onChange={handleChange}
                    placeholder="Tu nombre"
                    className={inputClass}
                />
            </div>

            <div className="space-y-2">
                <label className="text-sm font-medium">Email</label>
                <input
                    value={profile?.email ?? ''}
                    disabled
                    className={`${inputClass} opacity-50 cursor-not-allowed`}
                />
                <p className="text-xs text-muted-foreground">
                    El email no se puede cambiar
                </p>
            </div>

            <div className="space-y-2">
                <label className="text-sm font-medium">Moneda por defecto</label>
                <select
                    name="currency"
                    value={form.currency}
                    onChange={handleChange}
                    className={inputClass}
                >
                    <option value="CLP">CLP — Peso chileno</option>
                    <option value="USD">USD — Dólar americano</option>
                    <option value="EUR">EUR — Euro</option>
                </select>
            </div>

            <div className="space-y-2">
                <label className="text-sm font-medium">
                    Alertas — días antes del cobro
                </label>
                <select
                    name="notify_days_before"
                    value={form.notify_days_before}
                    onChange={handleChange}
                    className={inputClass}
                >
                    <option value={1}>1 día antes</option>
                    <option value={2}>2 días antes</option>
                    <option value={3}>3 días antes</option>
                    <option value={5}>5 días antes</option>
                    <option value={7}>7 días antes</option>
                </select>
                <p className="text-xs text-muted-foreground">
                    Recibirás un email de alerta este número de días antes de cada cobro
                </p>
            </div>

            {error && (
                <p className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-lg">
                    {error}
                </p>
            )}

            {success && (
                <p className="text-sm text-green-600 bg-green-50 px-3 py-2 rounded-lg">
                    ✓ Cambios guardados correctamente
                </p>
            )}

            <button
                type="submit"
                disabled={loading}
                className="w-full py-2 px-4 bg-primary text-primary-foreground font-medium
                   rounded-lg hover:opacity-90 transition disabled:opacity-50"
            >
                {loading ? 'Guardando...' : 'Guardar cambios'}
            </button>

        </form>
    )
}