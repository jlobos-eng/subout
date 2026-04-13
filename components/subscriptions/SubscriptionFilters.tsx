'use client'

import { useState, useEffect } from 'react'
import { CATEGORY_CONFIG } from '@/lib/utils'
import type { Category } from '@/types/subscription'

interface Props {
    onFilter: (search: string, category: string, sortBy: string) => void
}

export function SubscriptionFilters({ onFilter }: Props) {
    const [search, setSearch] = useState('')
    const [category, setCategory] = useState('all')
    const [sortBy, setSortBy] = useState('date')

    useEffect(() => {
        onFilter(search, category, sortBy)
    }, [search, category, sortBy])

    const inputClass = `px-3 py-2 border rounded-lg bg-background text-sm
                      focus:outline-none focus:ring-2 focus:ring-primary`

    return (
        <div className="flex flex-wrap gap-3 items-center">

            {/* Búsqueda */}
            <input
                type="text"
                placeholder="🔍 Buscar suscripción..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className={`${inputClass} min-w-48 flex-1`}
            />

            {/* Categoría */}
            <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className={inputClass}
            >
                <option value="all">Todas las categorías</option>
                {Object.entries(CATEGORY_CONFIG).map(([key, { label, emoji }]) => (
                    <option key={key} value={key}>{emoji} {label}</option>
                ))}
            </select>

            {/* Ordenar */}
            <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value)}
                className={inputClass}
            >
                <option value="date">Ordenar por fecha</option>
                <option value="name">Ordenar por nombre</option>
                <option value="amount_asc">Menor precio</option>
                <option value="amount_desc">Mayor precio</option>
            </select>

        </div>
    )
}