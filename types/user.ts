export interface Profile {
    id: string
    email: string
    full_name: string | null
    avatar_url: string | null
    currency: string
    notify_days_before: number
    created_at: string
    updated_at: string
}

export interface Notification {
    id: string
    user_id: string
    subscription_id: string
    type: 'upcoming_billing' | 'billing_today' | 'trial_ending'
    is_sent: boolean
    scheduled_for: string
    sent_at: string | null
    created_at: string
}

export interface EmailScan {
    id: string
    user_id: string
    provider: 'gmail' | 'outlook'
    status: 'pending' | 'processing' | 'completed' | 'failed'
    found_count: number
    error_msg: string | null
    scanned_at: string
}