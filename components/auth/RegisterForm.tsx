'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export function RegisterForm() {
    const router = useRouter()
    const [fullName, setFullName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState<string | null>(null)
    const [loading, setLoading] = useState(false)

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setLoading(true)
        setError(null)

        if (password.length < 6) {
            setError('La contraseña debe tener al menos 6 caracteres')
            setLoading(false)
            return
        }

        const supabase = createClient()
        const { error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: { full_name: fullName }
            }
        })

        if (error) {
            setError(error.message)
            setLoading(false)
            return
        }

        router.push('/dashboard')
        router.refresh()
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4">

            <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="fullName">
                    Nombre completo
                </label>
                <input
                    id="fullName"
                    type="text"
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    placeholder="Juan Pérez"
                    required
                    className="w-full px-3 py-2 border rounded-lg bg-background text-sm
                     focus:outline-none focus:ring-2 focus:ring-primary"
                />
            </div>

            <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="email">
                    Email
                </label>
                <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="tu@email.com"
                    required
                    className="w-full px-3 py-2 border rounded-lg bg-background text-sm
                     focus:outline-none focus:ring-2 focus:ring-primary"
                />
            </div>

            <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="password">
                    Contraseña
                </label>
                <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    required
                    className="w-full px-3 py-2 border rounded-lg bg-background text-sm
                     focus:outline-none focus:ring-2 focus:ring-primary"
                />
            </div>

            {error && (
                <p className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-lg">
                    {error}
                </p>
            )}

            <button
                type="submit"
                disabled={loading}
                className="w-full py-2 px-4 bg-primary text-primary-foreground font-medium
                   rounded-lg hover:opacity-90 transition disabled:opacity-50"
            >
                {loading ? 'Creando cuenta...' : 'Crear cuenta'}
            </button>

        </form>
    )
}