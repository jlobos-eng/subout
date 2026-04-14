'use client'

interface Props {
    name: string
    cancelUrl: string | null
    emoji: string
    size?: 'sm' | 'md'
}

export function ServiceLogo({ name, cancelUrl, emoji, size = 'md' }: Props) {
    const dim = size === 'sm' ? 'w-7 h-7' : 'w-8 h-8'
    const container = size === 'sm' ? 'w-9 h-9' : 'w-10 h-10'

    return (
        <div className={`${container} rounded-lg overflow-hidden bg-muted flex items-center justify-center shrink-0`}>
            {cancelUrl ? (
                <img
                    src={`https://www.google.com/s2/favicons?domain=${new URL(cancelUrl).hostname}&sz=64`}
                    alt={name}
                    className={dim}
                    onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                />
            ) : (
                <span className="text-xl">{emoji}</span>
            )}
        </div>
    )
}