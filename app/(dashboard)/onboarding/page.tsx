'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const steps = [
    {
        id: 1,
        emoji: '👋',
        title: '¡Bienvenido a SubOut!',
        description: 'SubOut te ayuda a controlar todas tus suscripciones en un solo lugar. Nunca más olvides un cobro.',
        action: 'Siguiente',
    },
    {
        id: 2,
        emoji: '📧',
        title: 'Conecta tu email',
        description: 'Conecta tu Gmail para detectar suscripciones automáticamente desde tus facturas y recibos. Es rápido y seguro.',
        action: 'Conectar Gmail',
        skip: 'Hacerlo después',
    },
    {
        id: 3,
        emoji: '➕',
        title: 'Agrega tu primera suscripción',
        description: 'Puedes agregar suscripciones manualmente. Solo escribe el nombre y SubOut completará el link de cancelación automáticamente.',
        action: 'Agregar suscripción',
        skip: 'Hacerlo después',
    },
    {
        id: 4,
        emoji: '🔔',
        title: 'Activa las alertas',
        description: 'SubOut te avisará por email días antes de cada cobro. Puedes configurar cuántos días de anticipación quieres.',
        action: '¡Listo, ir al dashboard!',
    },
]

export default function OnboardingPage() {
    const router = useRouter()
    const [step, setStep] = useState(0)
    const [loading, setLoading] = useState(false)

    const current = steps[step]
    const isLast = step === steps.length - 1

    async function handleComplete() {
        setLoading(true)
        const supabase = createClient()
        const { data: { user } } = await supabase.auth.getUser()
        await supabase
            .from('profiles')
            .update({ onboarding_completed: true })
            .eq('id', user!.id)
        router.push('/dashboard')
    }

    async function handleAction() {
        if (isLast) {
            await handleComplete()
            return
        }
        if (current.id === 2) {
            // Conectar Gmail
            const params = new URLSearchParams({
                client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? '',
                redirect_uri: `${window.location.origin}/api/auth/callback/google`,
                response_type: 'code',
                scope: 'https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/userinfo.email',
                access_type: 'offline',
                prompt: 'consent',
            })
            window.location.href = `https://accounts.google.com/o/oauth2/v2/auth?${params}`
            return
        }
        if (current.id === 3) {
            router.push('/subscriptions')
            return
        }
        setStep(step + 1)
    }

    function handleSkip() {
        if (isLast) {
            handleComplete()
        } else {
            setStep(step + 1)
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-background p-4">
            <div className="w-full max-w-lg">

                {/* Progress */}
                <div className="flex gap-2 mb-8">
                    {steps.map((s, i) => (
                        <div
                            key={s.id}
                            className={`h-1.5 flex-1 rounded-full transition-colors ${i <= step ? 'bg-primary' : 'bg-muted'
                                }`}
                        />
                    ))}
                </div>

                {/* Card */}
                <div className="bg-card border rounded-2xl p-8 text-center space-y-6">
                    <div className="text-6xl">{current.emoji}</div>
                    <div className="space-y-2">
                        <h2 className="text-2xl font-bold">{current.title}</h2>
                        <p className="text-muted-foreground">{current.description}</p>
                    </div>

                    <div className="space-y-3">
                        <button
                            onClick={handleAction}
                            disabled={loading}
                            className="w-full py-3 px-6 bg-primary text-primary-foreground
                         font-medium rounded-xl hover:opacity-90 transition
                         disabled:opacity-50 text-base"
                        >
                            {loading ? 'Cargando...' : current.action}
                        </button>

                        {current.skip && (
                            <button
                                onClick={handleSkip}
                                className="w-full py-2 text-sm text-muted-foreground
                           hover:text-foreground transition"
                            >
                                {current.skip}
                            </button>
                        )}
                    </div>
                </div>

                {/* Step counter */}
                <p className="text-center text-sm text-muted-foreground mt-4">
                    Paso {step + 1} de {steps.length}
                </p>

            </div>
        </div>
    )
}