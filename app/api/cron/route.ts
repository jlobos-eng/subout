import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getNextBillingDate } from '@/lib/utils'

export async function GET(request: Request) {
    const authHeader = request.headers.get('authorization')
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const supabase = await createClient()
        const today = new Date().toISOString().split('T')[0]

        // Obtener todos los perfiles
        const { data: profiles } = await supabase
            .from('profiles')
            .select('id, notify_days_before')

        if (!profiles) return NextResponse.json({ processed: 0 })

        let notified = 0
        let updated = 0

        for (const profile of profiles) {
            // 1. Actualizar fechas de cobro vencidas
            const { data: overdue } = await supabase
                .from('subscriptions')
                .select('id, next_billing_date, billing_cycle')
                .eq('user_id', profile.id)
                .eq('is_active', true)
                .lte('next_billing_date', today)

            for (const sub of overdue ?? []) {
                const nextDate = getNextBillingDate(sub.next_billing_date, sub.billing_cycle)
                await supabase
                    .from('subscriptions')
                    .update({ next_billing_date: nextDate })
                    .eq('id', sub.id)
                updated++
            }

            // 2. Enviar notificaciones
            const daysAhead = profile.notify_days_before ?? 3
            const targetDate = new Date()
            targetDate.setDate(targetDate.getDate() + daysAhead)
            const targetStr = targetDate.toISOString().split('T')[0]

            const { data: subs } = await supabase
                .from('subscriptions')
                .select('id')
                .eq('user_id', profile.id)
                .eq('is_active', true)
                .eq('next_billing_date', targetStr)

            for (const sub of subs ?? []) {
                const { data: existing } = await supabase
                    .from('notifications')
                    .select('id')
                    .eq('subscription_id', sub.id)
                    .eq('scheduled_for', targetStr)
                    .eq('is_sent', true)
                    .single()

                if (existing) continue

                await fetch(
                    `${process.env.NEXT_PUBLIC_APP_URL}/api/notifications`,
                    {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ subscription_id: sub.id }),
                    }
                )
                notified++
            }
        }

        return NextResponse.json({ success: true, updated, notified })
    } catch (error) {
        console.error('Cron error:', error)
        return NextResponse.json({ error: 'Internal error' }, { status: 500 })
    }
}