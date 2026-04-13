'use client'

import { useState } from 'react'
import { SubscriptionForm } from './SubscriptionForm'

export function AddSubscriptionButton() {
    const [open, setOpen] = useState(false)

    return (
        <>
            <button
                onClick={() => setOpen(true)}
                className="px-4 py-2 bg-primary text-primary-foreground font-medium
                   rounded-lg hover:opacity-90 transition"
            >
                + Agregar suscripción
            </button>

            {open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
                    style={{ background: 'rgba(0,0,0,0.5)' }}>
                    <div className="bg-card border rounded-xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between p-6 border-b">
                            <h2 className="text-xl font-semibold">Nueva suscripción</h2>
                            <button
                                onClick={() => setOpen(false)}
                                className="text-muted-foreground hover:text-foreground transition"
                            >
                                ✕
                            </button>
                        </div>
                        <div className="p-6">
                            <SubscriptionForm onSuccess={() => setOpen(false)} />
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}