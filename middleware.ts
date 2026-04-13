import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
    let supabaseResponse = NextResponse.next({ request })

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                getAll() {
                    return request.cookies.getAll()
                },
                setAll(cookiesToSet: { name: string; value: string; options?: object }[]) {
                    cookiesToSet.forEach(({ name, value }) =>
                        request.cookies.set(name, value)
                    )
                    supabaseResponse = NextResponse.next({ request })
                    cookiesToSet.forEach(({ name, value, options }) =>
                        supabaseResponse.cookies.set(name, value, options)
                    )
                },
            },
        }
    )

    const { data: { user } } = await supabase.auth.getUser()

    const path = request.nextUrl.pathname

    // Si no hay sesión y trata de acceder a rutas protegidas → login
    if (!user && (
        path.startsWith('/dashboard') ||
        path.startsWith('/subscriptions') ||
        path.startsWith('/notifications') ||
        path.startsWith('/settings') ||
        path.startsWith('/onboarding')
    )) {
        return NextResponse.redirect(new URL('/login', request.url))
    }

    // Si hay sesión y trata de acceder a login/register → dashboard
    if (user && (path === '/login' || path === '/register')) {
        return NextResponse.redirect(new URL('/dashboard', request.url))
    }

    // Verificar onboarding solo para usuarios autenticados
    if (user && path === '/dashboard') {
        const { data: profile } = await supabase
            .from('profiles')
            .select('onboarding_completed')
            .eq('id', user.id)
            .single()

        if (profile && !profile.onboarding_completed) {
            return NextResponse.redirect(new URL('/onboarding', request.url))
        }
    }

    return supabaseResponse
}

export const config = {
    matcher: [
        '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
    ],
}