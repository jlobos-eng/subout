import { createClient } from '@/lib/supabase/server'
import { calculateStats, formatCurrency } from '@/lib/utils'
import type { Subscription } from '@/types/subscription'
import { SubscriptionList } from '@/components/subscriptions/SubscriptionList'
import { AddSubscriptionButton } from '@/components/subscriptions/AddSubscriptionButton'
import { ExportButton } from '@/components/subscriptions/ExportButton'

export default async function SubscriptionsPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    const { data: subscriptions } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', user!.id)
        .order('next_billing_date', { ascending: true })

    const subs = (subscriptions as Subscription[]) ?? []
    const stats = calculateStats(subs)
    const zeroPriceSubs = subs.filter(s => s.is_active && s.amount === 0)

    return (
        <div className="p-8 space-y-6">

            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Suscripciones</h1>
                    <p className="text-muted-foreground mt-1">
                        {stats.activeCount} activas · {formatCurrency(stats.totalMonthly)}/mes
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <ExportButton subscriptions={subs} />
                    <AddSubscriptionButton />
                </div>
            </div>

            {/* Alerta de montos en $0 */}
            {zeroPriceSubs.length > 0 && (
                <div className="bg-amber-50 dark:bg-amber-950 border border-amber-200
                        dark:border-amber-800 rounded-xl p-4">
                    <p className="font-medium text-amber-800 dark:text-amber-200">
                        ⚠️ {zeroPriceSubs.length} suscripción{zeroPriceSubs.length > 1 ? 'es' : ''} sin monto
                    </p>
                    <p className="text-sm text-amber-700 dark:text-amber-300 mt-1">
                        Las siguientes suscripciones tienen monto $0 —
                        haz clic en <strong>Editar</strong> para completar el precio:
                    </p>
                    <div className="flex flex-wrap gap-2 mt-2">
                        {zeroPriceSubs.map(s => (
                            <span key={s.id}
                                className="text-xs px-2 py-1 bg-amber-100 dark:bg-amber-900
                           text-amber-800 dark:text-amber-200 rounded-lg">
                                {s.name}
                            </span>
                        ))}
                    </div>
                </div>
            )}

            {/* Lista */}
            <SubscriptionList subscriptions={subs} />

        </div>
    )
}