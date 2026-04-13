import currency from 'currency.js'

// Tasas de cambio aproximadas base CLP
// En producción estas se actualizarían con una API
const RATES: Record<string, number> = {
    CLP: 1,
    USD: 950,
    EUR: 1050,
}

export function convertToCLP(amount: number, from: string): number {
    if (from === 'CLP') return amount
    const rate = RATES[from] ?? 1
    return currency(amount).multiply(rate).value
}

export function convertFromCLP(amount: number, to: string): number {
    if (to === 'CLP') return amount
    const rate = RATES[to] ?? 1
    return currency(amount).divide(rate).value
}

export function convertCurrency(
    amount: number,
    from: string,
    to: string
): number {
    if (from === to) return amount
    const inCLP = convertToCLP(amount, from)
    return convertFromCLP(inCLP, to)
}

export const CURRENCY_SYMBOLS: Record<string, string> = {
    CLP: '$',
    USD: 'US$',
    EUR: '€',
}

export const CURRENCY_NAMES: Record<string, string> = {
    CLP: 'Peso chileno',
    USD: 'Dólar americano',
    EUR: 'Euro',
}