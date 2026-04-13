import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function POST(request: Request) {
    try {
        const { subscription_id } = await request.json()

        const supabase = await createClient()

        // Obtener suscripción con perfil del usuario
        const { data: sub } = await supabase
            .from('subscriptions')
            .select('*, profiles(*)')
            .eq('id', subscription_id)
            .single()

        if (!sub) {
            return NextResponse.json({ error: 'Subscription not found' }, { status: 404 })
        }

        const profile = (sub as any).profiles
        const days = Math.ceil(
            (new Date(sub.next_billing_date).getTime() - Date.now()) /
            (1000 * 60 * 60 * 24)
        )

        // Enviar email
        await resend.emails.send({
            from: process.env.RESEND_FROM_EMAIL!,
            to: profile.email,
            subject: `⚠️ ${sub.name} se cobra en ${days} día${days === 1 ? '' : 's'}`,
            html: `
        <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 32px;">
          <h1 style="color: #7c3aed; font-size: 24px;">SubOut</h1>
          <h2 style="font-size: 20px; margin-top: 24px;">
            Recordatorio de cobro
          </h2>
          <p style="color: #555; font-size: 16px;">
            Hola ${profile.full_name ?? profile.email},
          </p>
          <p style="color: #555; font-size: 16px;">
            Tu suscripción a <strong>${sub.name}</strong> se cobrará en 
            <strong>${days} día${days === 1 ? '' : 's'}</strong> 
            (${new Date(sub.next_billing_date).toLocaleDateString('es-CL')}).
          </p>
          <div style="background: #f5f3ff; border-radius: 12px; padding: 20px; margin: 24px 0;">
            <p style="margin: 0; font-size: 18px; font-weight: bold; color: #7c3aed;">
              ${sub.currency} ${sub.amount.toLocaleString('es-CL')}
            </p>
            <p style="margin: 4px 0 0; color: #888; font-size: 14px;">${sub.name}</p>
          </div>
          ${sub.cancel_url ? `
          <p style="margin-top: 24px;">
            ¿Ya no necesitas esta suscripción?
            <a href="${sub.cancel_url}" 
               style="color: #dc2626; font-weight: bold;">
              Cancelar ${sub.name}
            </a>
          </p>
          ` : ''}
          <hr style="border: none; border-top: 1px solid #eee; margin: 32px 0;" />
          <p style="color: #aaa; font-size: 12px;">
            Este recordatorio fue enviado por SubOut — 
            gestión de suscripciones
          </p>
        </div>
      `,
        })

        // Registrar notificación enviada
        await supabase.from('notifications').insert({
            user_id: profile.id,
            subscription_id: sub.id,
            type: 'upcoming_billing',
            is_sent: true,
            scheduled_for: sub.next_billing_date,
            sent_at: new Date().toISOString(),
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Notification error:', error)
        return NextResponse.json({ error: 'Internal error' }, { status: 500 })
    }
}