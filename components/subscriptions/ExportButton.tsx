'use client'

import { useState } from 'react'
import type { Subscription } from '@/types/subscription'
import { formatCurrency, BILLING_CYCLE_LABELS, CATEGORY_CONFIG } from '@/lib/utils'

export function ExportButton({ subscriptions }: { subscriptions: Subscription[] }) {
    const [open, setOpen] = useState(false)

    async function exportPDF() {
        setOpen(false)
        const { default: jsPDF } = await import('jspdf')
        const { default: autoTable } = await import('jspdf-autotable')

        const doc = new jsPDF()

        doc.setFontSize(20)
        doc.text('SubOut — Mis Suscripciones', 14, 20)

        doc.setFontSize(11)
        doc.setTextColor(100)
        doc.text(`Generado el ${new Date().toLocaleDateString('es-CL')}`, 14, 28)

        const active = subscriptions.filter(s => s.is_active)
        const monthly = active.reduce((sum, s) => {
            const m = s.billing_cycle === 'yearly' ? s.amount / 12
                : s.billing_cycle === 'quarterly' ? s.amount / 3
                    : s.billing_cycle === 'weekly' ? s.amount * 4.33
                        : s.amount
            return sum + m
        }, 0)

        doc.setTextColor(0)
        doc.setFontSize(12)
        doc.text(`Total mensual: ${formatCurrency(monthly)}`, 14, 38)
        doc.text(`Suscripciones activas: ${active.length}`, 14, 46)

        autoTable(doc, {
            startY: 55,
            head: [['Nombre', 'Categoría', 'Monto', 'Ciclo', 'Próximo cobro', 'Estado']],
            body: subscriptions.map(s => [
                s.name,
                CATEGORY_CONFIG[s.category]?.label ?? s.category,
                formatCurrency(s.amount, s.currency),
                BILLING_CYCLE_LABELS[s.billing_cycle],
                new Date(s.next_billing_date).toLocaleDateString('es-CL'),
                s.is_active ? 'Activa' : 'Pausada',
            ]),
            styles: { fontSize: 10 },
            headStyles: { fillColor: [124, 58, 237] },
        })

        doc.save('subout-suscripciones.pdf')
    }

    async function exportExcel() {
        setOpen(false)
        const XLSX = await import('xlsx')

        const data = subscriptions.map(s => ({
            Nombre: s.name,
            Categoría: CATEGORY_CONFIG[s.category]?.label ?? s.category,
            Monto: s.amount,
            Moneda: s.currency,
            Ciclo: BILLING_CYCLE_LABELS[s.billing_cycle],
            'Próximo cobro': new Date(s.next_billing_date).toLocaleDateString('es-CL'),
            Estado: s.is_active ? 'Activa' : 'Pausada',
            'Link cancelar': s.cancel_url ?? '',
        }))

        const ws = XLSX.utils.json_to_sheet(data)
        const wb = XLSX.utils.book_new()
        XLSX.utils.book_append_sheet(wb, ws, 'Suscripciones')
        XLSX.writeFile(wb, 'subout-suscripciones.xlsx')
    }

    return (
        <div className="relative">
            <button
                onClick={() => setOpen(!open)}
                className="px-4 py-2 border rounded-lg text-sm font-medium
                   hover:bg-accent transition-colors"
            >
                ↓ Exportar
            </button>

            {open && (
                <>
                    <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
                    <div className="absolute right-0 top-10 z-20 bg-card border rounded-xl
                          shadow-lg p-1 min-w-40">
                        <button
                            onClick={exportPDF}
                            className="w-full text-left px-4 py-2.5 text-sm rounded-lg
                         hover:bg-accent transition-colors flex items-center gap-2"
                        >
                            📄 Exportar PDF
                        </button>
                        <button
                            onClick={exportExcel}
                            className="w-full text-left px-4 py-2.5 text-sm rounded-lg
                         hover:bg-accent transition-colors flex items-center gap-2"
                        >
                            📊 Exportar Excel
                        </button>
                    </div>
                </>
            )}
        </div>
    )
}