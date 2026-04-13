import Link from 'next/link'
import { RegisterForm } from '@/components/auth/RegisterForm'

export default function RegisterPage() {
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
                    <h2 className="text-2xl font-semibold mb-6">Crear cuenta</h2>
                    <RegisterForm />
                </div>

                <p className="text-center text-sm text-muted-foreground">
                    ¿Ya tienes cuenta?{' '}
                    <Link href="/login" className="text-primary font-medium hover:underline">
                        Inicia sesión
                    </Link>
                </p>

            </div>
        </div>
    )
}