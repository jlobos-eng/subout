import { createClient } from '@/lib/supabase/server'
import { calculateStats, formatCurrency, CATEGORY_CONFIG } from '@/lib/utils'
import { StatsCharts } from '@/components/dashboard/StatsCharts'
import type { Subscription } from '@/types/subscription'

export default async function DashboardPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    const { data: subscriptions } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', user!.id)
        .eq('is_active', true)
        .order('next_billing_date', { ascending: true })

    const subs = (subscriptions as Subscription[]) ?? []
    const stats = calculateStats(subs)

    return (
        <div className="p-8 space-y-8">

            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold">Dashboard</h1>
                <p className="text-muted-foreground mt-1">
                    Resumen de tus suscripciones activas
                </p>
            </div>

            {/* Stats cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-card border rounded-xl p-6">
                    <p className="text-sm text-muted-foreground">Gasto mensual</p>
                    <p className="text-3xl font-bold text-primary mt-2">
                        {formatCurrency(stats.totalMonthly)}
                    </p>
                </div>
                <div className="bg-card border rounded-xl p-6">
                    <p className="text-sm text-muted-foreground">Gasto anual</p>
                    <p className="text-3xl font-bold mt-2">
                        {formatCurrency(stats.totalYearly)}
                    </p>
                </div>
                <div className="bg-card border rounded-xl p-6">
                    <p className="text-sm text-muted-foreground">Suscripciones activas</p>
                    <p className="text-3xl font-bold mt-2">{stats.activeCount}</p>
                </div>
                <div className="bg-card border rounded-xl p-6">
                    <p className="text-sm text-muted-foreground">Cobros esta semana</p>
                    <p className="text-3xl font-bold text-amber-500 mt-2">
                        {stats.upcomingCount}
                    </p>
                </div>
            </div>

            {/* Gráficos */}
            <StatsCharts subscriptions={subs} stats={stats} />

            {/* Próximos cobros */}
            <div>
                <h2 className="text-xl font-semibold mb-4">Próximos cobros</h2>
                {stats.upcomingCount === 0 ? (
                    <div className="bg-card border rounded-xl p-8 text-center text-muted-foreground">
                        No tienes cobros próximos en los siguientes 7 días
                    </div>
                ) : (
                    <div className="bg-card border rounded-xl divide-y">
                        {subs
                            .filter(s => {
                                const days = Math.ceil(
                                    (new Date(s.next_billing_date).getTime() - Date.now()) /
                                    (1000 * 60 * 60 * 24)
                                )
                                return days <= 7
                            })
                            .map(s => (
                                <div key={s.id} className="flex items-center justify-between p-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-9 h-9 rounded-lg overflow-hidden bg-muted flex items-center justify-center shrink-0">
                                            {s.cancel_url ? (
                                                <img
                                                    src={`https://www.google.com/s2/favicons?domain=${new URL(s.cancel_url).hostname}&sz=64`}
                                                    alt={s.name}
                                                    className="w-7 h-7"
                                                    onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                                                />
                                            ) : (
                                                <span className="text-lg">{CATEGORY_CONFIG[s.category]?.emoji}</span>
                                            )}
                                        </div>
                                        <div>
                                            <p className="font-medium">{s.name}</p>
                                            <p className="text-sm text-muted-foreground">
                                                {new Date(s.next_billing_date).toLocaleDateString('es-CL')}
                                            </p>
                                        </div>
                                    </div>
                                    <p className="font-semibold text-primary">
                                        {formatCurrency(s.amount, s.currency)}
                                    </p>
                                </div>
                            ))}
                    </div>
                )}
            </div>

        </div>
    )
}