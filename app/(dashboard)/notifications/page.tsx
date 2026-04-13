import { createClient } from '@/lib/supabase/server'
import { formatCurrency, daysUntilBilling, CATEGORY_CONFIG } from '@/lib/utils'
import type { Subscription } from '@/types/subscription'

export default async function NotificationsPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    const { data: subscriptions } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', user!.id)
        .eq('is_active', true)
        .order('next_billing_date', { ascending: true })

    const subs = (subscriptions as Subscription[]) ?? []

    const today = subs.filter(s => daysUntilBilling(s.next_billing_date) === 0)
    const thisWeek = subs.filter(s => {
        const d = daysUntilBilling(s.next_billing_date)
        return d > 0 && d <= 7
    })
    const thisMonth = subs.filter(s => {
        const d = daysUntilBilling(s.next_billing_date)
        return d > 7 && d <= 30
    })

    return (
        <div className="p-8 space-y-8">

            <div>
                <h1 className="text-3xl font-bold">Alertas</h1>
                <p className="text-muted-foreground mt-1">
                    Próximos cobros de tus suscripciones
                </p>
            </div>

            {/* Hoy */}
            {today.length > 0 && (
                <section>
                    <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-destructive inline-block" />
                        Cobros hoy
                    </h2>
                    <div className="bg-card border border-destructive/30 rounded-xl divide-y">
                        {today.map(s => (
                            <SubRow key={s.id} sub={s} urgent />
                        ))}
                    </div>
                </section>
            )}

            {/* Esta semana */}
            {thisWeek.length > 0 && (
                <section>
                    <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
                        Esta semana
                    </h2>
                    <div className="bg-card border rounded-xl divide-y">
                        {thisWeek.map(s => (
                            <SubRow key={s.id} sub={s} />
                        ))}
                    </div>
                </section>
            )}

            {/* Este mes */}
            {thisMonth.length > 0 && (
                <section>
                    <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-blue-500 inline-block" />
                        Este mes
                    </h2>
                    <div className="bg-card border rounded-xl divide-y">
                        {thisMonth.map(s => (
                            <SubRow key={s.id} sub={s} />
                        ))}
                    </div>
                </section>
            )}

            {today.length === 0 && thisWeek.length === 0 && thisMonth.length === 0 && (
                <div className="bg-card border rounded-xl p-12 text-center">
                    <p className="text-4xl mb-4">🎉</p>
                    <p className="text-lg font-medium">No tienes cobros próximos</p>
                    <p className="text-muted-foreground mt-1">
                        No hay suscripciones con cobros en los próximos 30 días
                    </p>
                </div>
            )}

        </div>
    )
}

function SubRow({ sub, urgent }: { sub: Subscription; urgent?: boolean }) {
    const days = daysUntilBilling(sub.next_billing_date)
    const category = CATEGORY_CONFIG[sub.category]

    return (
        <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
                <span className="text-xl">{category.emoji}</span>
                <div>
                    <p className="font-medium">{sub.name}</p>
                    <p className={`text-sm ${urgent ? 'text-destructive' : 'text-muted-foreground'}`}>
                        {days === 0 ? '¡Se cobra hoy!' : `En ${days} día${days === 1 ? '' : 's'}`}
                        {' · '}{new Date(sub.next_billing_date).toLocaleDateString('es-CL')}
                    </p>
                </div>
            </div>
            <div className="flex items-center gap-3">
                <p className="font-semibold">{formatCurrency(sub.amount, sub.currency)}</p>
                {sub.cancel_url && (
                    <a href={sub.cancel_url} target="_blank" rel="noopener noreferrer"
                        className="text-xs px-3 py-1.5 border rounded-lg text-destructive
                       border-destructive/30 hover:bg-destructive/10 transition">
                        Cancelar
                    </a>
                )}
            </div>
        </div>
    )
}