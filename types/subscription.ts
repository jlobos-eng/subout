export type BillingCycle = 'monthly' | 'yearly' | 'weekly' | 'quarterly'

export type Category =
    | 'streaming'
    | 'music'
    | 'gaming'
    | 'software'
    | 'cloud'
    | 'ai'
    | 'news'
    | 'fitness'
    | 'food'
    | 'other'

export type Currency = 'CLP' | 'USD' | 'EUR'

export interface Subscription {
    id: string
    user_id: string
    name: string
    description: string | null
    amount: number
    currency: Currency
    billing_cycle: BillingCycle
    next_billing_date: string
    category: Category
    cancel_url: string | null
    logo_url: string | null
    is_active: boolean
    notes: string | null
    created_at: string
    updated_at: string
}

export interface SubscriptionFormData {
    name: string
    description?: string
    amount: number
    currency: Currency
    billing_cycle: BillingCycle
    next_billing_date: string
    category: Category
    cancel_url?: string
    notes?: string
}

export interface SubscriptionStats {
    totalMonthly: number
    totalYearly: number
    activeCount: number
    upcomingCount: number
    byCategory: Record<Category, number>
}