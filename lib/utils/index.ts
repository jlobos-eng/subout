import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, differenceInDays } from 'date-fns'
import { es } from 'date-fns/locale'
import type { BillingCycle, Category, SubscriptionStats, Subscription } from '@/types/subscription'
import { convertToCLP } from '@/lib/utils/currency'

// Combinar clases de Tailwind sin conflictos
export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

// Formatear moneda
export function formatCurrency(amount: number, currency: string = 'CLP'): string {
    return new Intl.NumberFormat('es-CL', {
        style: 'currency',
        currency,
        minimumFractionDigits: 0,
    }).format(amount)
}

// Formatear fecha
export function formatDate(date: string): string {
    return format(new Date(date), "d 'de' MMMM yyyy", { locale: es })
}

// Días hasta el próximo cobro
export function daysUntilBilling(nextBillingDate: string): number {
    return differenceInDays(new Date(nextBillingDate), new Date())
}

// Convertir cualquier ciclo a mensual en CLP
export function toMonthlyAmount(amount: number, cycle: BillingCycle, currency: string = 'CLP'): number {
    const inCLP = convertToCLP(amount, currency)
    switch (cycle) {
        case 'weekly': return inCLP * 4.33
        case 'monthly': return inCLP
        case 'quarterly': return inCLP / 3
        case 'yearly': return inCLP / 12
    }
}

// Convertir cualquier ciclo a anual en CLP
export function toYearlyAmount(amount: number, cycle: BillingCycle, currency: string = 'CLP'): number {
    const inCLP = convertToCLP(amount, currency)
    switch (cycle) {
        case 'weekly': return inCLP * 52
        case 'monthly': return inCLP * 12
        case 'quarterly': return inCLP * 4
        case 'yearly': return inCLP
    }
}

export function calculateStats(subscriptions: Subscription[]): SubscriptionStats {
    const active = subscriptions.filter(s => s.is_active)

    const totalMonthly = active.reduce(
        (sum, s) => sum + toMonthlyAmount(s.amount, s.billing_cycle, s.currency), 0
    )

    const totalYearly = active.reduce(
        (sum, s) => sum + toYearlyAmount(s.amount, s.billing_cycle, s.currency), 0
    )

    const upcomingCount = active.filter(
        s => daysUntilBilling(s.next_billing_date) <= 7
    ).length

    const byCategory = active.reduce((acc, s) => {
        acc[s.category] = (acc[s.category] || 0) + toMonthlyAmount(s.amount, s.billing_cycle, s.currency)
        return acc
    }, {} as Record<Category, number>)

    return {
        totalMonthly,
        totalYearly,
        activeCount: active.length,
        upcomingCount,
        byCategory,
    }
}

// Etiquetas legibles para ciclos de facturación
export const BILLING_CYCLE_LABELS: Record<BillingCycle, string> = {
    weekly: 'Semanal',
    monthly: 'Mensual',
    quarterly: 'Trimestral',
    yearly: 'Anual',
}

// Etiquetas y colores para categorías
export const CATEGORY_CONFIG: Record<Category, { label: string; color: string; emoji: string }> = {
    streaming: { label: 'Streaming', color: 'bg-red-100 text-red-800', emoji: '🎬' },
    music: { label: 'Música', color: 'bg-pink-100 text-pink-800', emoji: '🎵' },
    gaming: { label: 'Gaming', color: 'bg-blue-100 text-blue-800', emoji: '🎮' },
    software: { label: 'Software', color: 'bg-purple-100 text-purple-800', emoji: '💻' },
    cloud: { label: 'Cloud', color: 'bg-sky-100 text-sky-800', emoji: '☁️' },
    ai: { label: 'Inteligencia Artificial', color: 'bg-violet-100 text-violet-800', emoji: '🤖' },
    news: { label: 'Noticias', color: 'bg-yellow-100 text-yellow-800', emoji: '📰' },
    fitness: { label: 'Fitness', color: 'bg-green-100 text-green-800', emoji: '💪' },
    food: { label: 'Comida', color: 'bg-orange-100 text-orange-800', emoji: '🍔' },
    other: { label: 'Otro', color: 'bg-gray-100 text-gray-800', emoji: '📦' },
}

// Calcular próxima fecha de cobro basado en el ciclo
export function getNextBillingDate(currentDate: string, cycle: BillingCycle): string {
    const date = new Date(currentDate)
    switch (cycle) {
        case 'weekly':
            date.setDate(date.getDate() + 7)
            break
        case 'monthly':
            date.setMonth(date.getMonth() + 1)
            break
        case 'quarterly':
            date.setMonth(date.getMonth() + 3)
            break
        case 'yearly':
            date.setFullYear(date.getFullYear() + 1)
            break
    }
    return date.toISOString().split('T')[0]
}