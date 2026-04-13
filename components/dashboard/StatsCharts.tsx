'use client'

import {
    BarChart, Bar, XAxis, YAxis, Tooltip,
    PieChart, Pie, Cell, ResponsiveContainer, Legend
} from 'recharts'
import { formatCurrency, CATEGORY_CONFIG } from '@/lib/utils'
import type { Subscription } from '@/types/subscription'
import type { SubscriptionStats } from '@/types/subscription'

const COLORS = ['#7c3aed', '#db2777', '#2563eb', '#16a34a', '#d97706', '#dc2626', '#0891b2', '#65a30d']

export function StatsCharts({
    subscriptions,
    stats,
}: {
    subscriptions: Subscription[]
    stats: SubscriptionStats
}) {
    // Datos para gráfico de torta por categoría
    const pieData = Object.entries(stats.byCategory)
        .filter(([, value]) => value > 0)
        .map(([key, value]) => ({
            name: CATEGORY_CONFIG[key as keyof typeof CATEGORY_CONFIG].label,
            value: Math.round(value),
        }))

    // Datos para gráfico de barras — próximos 6 meses
    const barData = getNext6Months(subscriptions)

    if (subscriptions.length === 0) return null

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* Gasto por categoría */}
            <div className="bg-card border rounded-xl p-6">
                <h3 className="font-semibold mb-4">Gasto por categoría</h3>
                <ResponsiveContainer width="100%" height={240}>
                    <PieChart>
                        <Pie
                            data={pieData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={90}
                            paddingAngle={3}
                            dataKey="value"
                        >
                            {pieData.map((_, i) => (
                                <Cell key={i} fill={COLORS[i % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip formatter={(v: number) => formatCurrency(v)} />
                        <Legend />
                    </PieChart>
                </ResponsiveContainer>
            </div>

            {/* Gasto próximos 6 meses */}
            <div className="bg-card border rounded-xl p-6">
                <h3 className="font-semibold mb-4">Próximos 6 meses</h3>
                <ResponsiveContainer width="100%" height={240}>
                    <BarChart data={barData}>
                        <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                        <YAxis tick={{ fontSize: 12 }} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} />
                        <Tooltip formatter={(v: number) => formatCurrency(v)} />
                        <Bar dataKey="total" fill="#7c3aed" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>

        </div>
    )
}

function getNext6Months(subscriptions: Subscription[]) {
    const months: { month: string; total: number }[] = []
    const now = new Date()

    for (let i = 0; i < 6; i++) {
        const date = new Date(now.getFullYear(), now.getMonth() + i, 1)
        const label = date.toLocaleDateString('es-CL', { month: 'short', year: '2-digit' })

        const total = subscriptions
            .filter(s => s.is_active)
            .reduce((sum, s) => {
                const billing = new Date(s.next_billing_date)
                if (
                    billing.getMonth() === date.getMonth() &&
                    billing.getFullYear() === date.getFullYear()
                ) {
                    return sum + s.amount
                }
                return sum
            }, 0)

        months.push({ month: label, total })
    }

    return months
}