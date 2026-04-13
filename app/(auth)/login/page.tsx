import Link from 'next/link'
import { LoginForm } from '@/components/auth/LoginForm'

export default function LoginPage() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-background p-4">
            <div className="w-full max-w-md space-y-8">

                <div className="text-center">
                    <h1 className="text-4xl font-bold text-primary">SubOut</h1>
                    <p className="mt-2 text-muted-foreground">
                        Controla tus suscripciones, recupera tu dinero
                    </p>
                </div>

                <div className="bg-card border rounded-xl p-8 shadow-sm">
                    <h2 className="text-2xl font-semibold mb-6">Iniciar sesión</h2>
                    <LoginForm />
                </div>

                <p className="text-center text-sm text-muted-foreground">
                    ¿No tienes cuenta?{' '}
                    <Link href="/register" className="text-primary font-medium hover:underline">
                        Regístrate gratis
                    </Link>
                </p>

            </div>
        </div>
    )
}