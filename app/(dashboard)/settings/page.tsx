import { createClient } from '@/lib/supabase/server'
import { SettingsForm } from '@/components/dashboard/SettingsForm'
import { EmailConnections } from '@/components/dashboard/EmailConnections'
import type { Profile } from '@/types/user'

export default async function SettingsPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user!.id)
        .single()

    const { data: connections } = await supabase
        .from('email_connections')
        .select('provider, email, created_at')
        .eq('user_id', user!.id)

    return (
        <div className="p-8 max-w-2xl space-y-8">

            <div>
                <h1 className="text-3xl font-bold">Configuración</h1>
                <p className="text-muted-foreground mt-1">
                    Personaliza tu cuenta y preferencias
                </p>
            </div>

            {/* Perfil */}
            <div className="bg-card border rounded-xl p-6">
                <h2 className="text-lg font-semibold mb-6">Perfil</h2>
                <SettingsForm profile={profile as Profile} />
            </div>

            {/* Integración de email */}
            <div className="bg-card border rounded-xl p-6">
                <h2 className="text-lg font-semibold mb-2">
                    Conectar email
                </h2>
                <p className="text-sm text-muted-foreground mb-6">
                    Conecta tu email para detectar suscripciones automáticamente
                    desde tus facturas y recibos
                </p>
                <EmailConnections connections={connections ?? []} />
            </div>

        </div>
    )
}