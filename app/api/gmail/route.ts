import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { KNOWN_SERVICES } from '@/lib/utils/services'

function extractServiceName(from: string, subject: string): string | null {
    const nameMatch = from.match(/^"?([^"<]+)"?\s*</)?.[1]?.trim()
    if (nameMatch && nameMatch.length > 1 && nameMatch.length < 40) {
        const generic = ['noreply', 'no-reply', 'info', 'hello', 'support', 'billing', 'accounts', 'team', 'mail', 'newsletter']
        const isGeneric = generic.some(g => nameMatch.toLowerCase().includes(g))
        if (!isGeneric) return nameMatch
    }

    const emailMatch = from.match(/@([^.>]+)\./)?.[1]
    if (emailMatch && emailMatch.length > 2) {
        const skip = ['gmail', 'yahoo', 'hotmail', 'outlook', 'icloud', 'googlemail', 'statuspage', 'stripe', 'paypal', 'paddle']
        if (!skip.includes(emailMatch.toLowerCase())) {
            return emailMatch.charAt(0).toUpperCase() + emailMatch.slice(1)
        }
    }

    const subjectPatterns = [
        /recibo de ([A-Za-z][A-Za-z0-9\s]{1,20}?)(?:\s+n[°º.]|\s+#|\s+\d|$)/i,
        /invoice from ([A-Za-z][A-Za-z0-9\s]{1,20}?)(?:\s|$)/i,
        /payment to ([A-Za-z][A-Za-z0-9\s]{1,20}?)(?:\s+LLC|\s+Inc|\s+Ltd|\s|$)/i,
        /receipt from ([A-Za-z][A-Za-z0-9\s]{1,20}?)(?:\s|$)/i,
        /your ([A-Za-z][A-Za-z0-9\s]{1,20}?) subscription/i,
        /suscripci[oó]n a ([A-Za-z][A-Za-z0-9\s]{1,20}?)(?:\s|$)/i,
        /([A-Za-z][A-Za-z0-9\s]{1,20}?) subscription confirmed/i,
        /([A-Za-z][A-Za-z0-9\s]{1,20}?) membership/i,
    ]

    for (const pattern of subjectPatterns) {
        const match = subject.match(pattern)?.[1]?.trim()
        if (match && match.length > 2) return match
    }

    return null
}

function extractAmount(subject: string, from: string): number | null {
    const text = `${subject} ${from}`
    const patterns = [
        /\$\s*([\d,]+\.?\d*)/,
        /USD\s*([\d,]+\.?\d*)/i,
        /CLP\s*([\d,]+\.?\d*)/i,
        /EUR\s*([\d,]+\.?\d*)/i,
        /([\d,]+\.?\d*)\s*USD/i,
        /([\d,]+\.?\d*)\s*CLP/i,
    ]
    for (const pattern of patterns) {
        const match = text.match(pattern)?.[1]
        if (match) {
            const amount = parseFloat(match.replace(/,/g, ''))
            if (amount > 0 && amount < 1000000) return amount
        }
    }
    return null
}

function extractCurrency(subject: string, from: string): string {
    const text = `${subject} ${from}`.toUpperCase()
    if (text.includes('CLP')) return 'CLP'
    if (text.includes('EUR')) return 'EUR'
    return 'USD'
}

async function refreshAccessToken(refreshToken: string): Promise<string | null> {
    try {
        const res = await fetch('https://oauth2.googleapis.com/token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({
                client_id: process.env.GOOGLE_CLIENT_ID!,
                client_secret: process.env.GOOGLE_CLIENT_SECRET!,
                refresh_token: refreshToken,
                grant_type: 'refresh_token',
            }),
        })
        const data = await res.json()
        return data.access_token ?? null
    } catch {
        return null
    }
}

export async function POST(request: Request) {
    try {
        const { email } = await request.json()
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const queryBuilder = email
            ? supabase.from('email_connections').select('*').eq('user_id', user.id).eq('email', email).single()
            : supabase.from('email_connections').select('*').eq('user_id', user.id).eq('provider', 'gmail').single()

        const { data: connection } = await queryBuilder

        if (!connection) {
            return NextResponse.json({ error: 'Gmail not connected' }, { status: 400 })
        }

        let accessToken = connection.access_token
        const isExpired = connection.expires_at
            ? new Date(connection.expires_at) < new Date()
            : true

        if (isExpired && connection.refresh_token) {
            const newToken = await refreshAccessToken(connection.refresh_token)
            if (newToken) {
                accessToken = newToken
                await supabase
                    .from('email_connections')
                    .update({
                        access_token: newToken,
                        expires_at: new Date(Date.now() + 3600 * 1000).toISOString(),
                    })
                    .eq('email', connection.email)
            }
        }

        const gmailQuery = [
            'subject:(receipt OR invoice OR payment OR cobro OR factura OR suscripcion OR subscription OR charge OR billing OR "order confirmation" OR renovacion OR renewed OR recibo OR "tu pedido")',
            'newer_than:365d',
        ].join(' ')

        const searchRes = await fetch(
            `https://gmail.googleapis.com/gmail/v1/users/me/messages?q=${encodeURIComponent(gmailQuery)}&maxResults=100`,
            { headers: { Authorization: `Bearer ${accessToken}` } }
        )

        const searchData = await searchRes.json()

        if (!searchData.messages || searchData.messages.length === 0) {
            return NextResponse.json({ suggestions: [] })
        }

        const suggestions: {
            name: string
            cancel_url: string
            category: string
            emoji: string
            email_subject: string
            amount?: number
            currency?: string
        }[] = []

        const foundNames = new Set<string>()

        for (const msg of searchData.messages.slice(0, 80)) {
            const msgRes = await fetch(
                `https://gmail.googleapis.com/gmail/v1/users/me/messages/${msg.id}?format=metadata&metadataHeaders=Subject&metadataHeaders=From`,
                { headers: { Authorization: `Bearer ${accessToken}` } }
            )
            const msgData = await msgRes.json()

            const headers = msgData.payload?.headers ?? []
            const subject = headers.find((h: any) => h.name.toLowerCase() === 'subject')?.value ?? ''
            const from = headers.find((h: any) => h.name.toLowerCase() === 'from')?.value ?? ''
            const combined = `${subject} ${from}`.toLowerCase()

            let matched = false
            for (const service of KNOWN_SERVICES) {
                if (foundNames.has(service.name)) continue
                if (combined.includes(service.name.toLowerCase())) {
                    foundNames.add(service.name)
                    const amount = extractAmount(subject, from)
                    suggestions.push({
                        ...service,
                        email_subject: subject,
                        amount: amount ?? undefined,
                        currency: extractCurrency(subject, from),
                    })
                    matched = true
                    break
                }
            }

            if (!matched) {
                const serviceName = extractServiceName(from, subject)
                if (serviceName && !foundNames.has(serviceName)) {
                    foundNames.add(serviceName)
                    const amount = extractAmount(subject, from)
                    suggestions.push({
                        name: serviceName,
                        cancel_url: '',
                        category: 'other',
                        emoji: '📦',
                        email_subject: subject,
                        amount: amount ?? undefined,
                        currency: extractCurrency(subject, from),
                    })
                }
            }
        }

        console.log('Suggestions found:', suggestions.map(s => `${s.name} ($${s.amount ?? 0})`))

        await supabase.from('email_scans').insert({
            user_id: user.id,
            provider: 'gmail',
            status: 'completed',
            found_count: suggestions.length,
        })

        return NextResponse.json({ suggestions })
    } catch (error) {
        console.error('Gmail scan error:', error)
        return NextResponse.json({ error: 'Scan failed' }, { status: 500 })
    }
}