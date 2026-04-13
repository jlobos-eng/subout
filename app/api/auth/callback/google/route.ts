import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url)
    const code = searchParams.get('code')
    const error = searchParams.get('error')

    if (error || !code) {
        return NextResponse.redirect(
            new URL('/settings?error=gmail_denied', process.env.NEXT_PUBLIC_APP_URL!)
        )
    }

    try {
        // Intercambiar código por tokens
        const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({
                code,
                client_id: process.env.GOOGLE_CLIENT_ID!,
                client_secret: process.env.GOOGLE_CLIENT_SECRET!,
                redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/callback/google`,
                grant_type: 'authorization_code',
            }),
        })

        const tokens = await tokenRes.json()

        if (!tokens.access_token) {
            throw new Error('No access token received')
        }

        // Obtener email del usuario de Google
        const profileRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
            headers: { Authorization: `Bearer ${tokens.access_token}` },
        })
        const profile = await profileRes.json()

        // Guardar en Supabase
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()

        await supabase.from('email_connections').upsert({
            user_id: user!.id,
            provider: 'gmail',
            email: profile.email,
            access_token: tokens.access_token,
            refresh_token: tokens.refresh_token ?? null,
            expires_at: tokens.expires_in
                ? new Date(Date.now() + tokens.expires_in * 1000).toISOString()
                : null,
        }, { onConflict: 'user_id,email' })

        return NextResponse.redirect(
            new URL('/settings?success=gmail_connected', process.env.NEXT_PUBLIC_APP_URL!)
        )
    } catch (err) {
        console.error('Gmail OAuth error:', err)
        return NextResponse.redirect(
            new URL('/settings?error=gmail_failed', process.env.NEXT_PUBLIC_APP_URL!)
        )
    }
}