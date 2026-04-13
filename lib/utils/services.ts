export interface KnownService {
    name: string
    cancel_url: string
    category: string
    emoji: string
}

export const KNOWN_SERVICES: KnownService[] = [
    // Streaming
    { name: 'Netflix', cancel_url: 'https://www.netflix.com/cancelplan', category: 'streaming', emoji: '🎬' },
    { name: 'Disney+', cancel_url: 'https://www.disneyplus.com/account', category: 'streaming', emoji: '🎬' },
    { name: 'HBO Max', cancel_url: 'https://www.max.com/account', category: 'streaming', emoji: '🎬' },
    { name: 'Amazon Prime', cancel_url: 'https://www.amazon.com/mc', category: 'streaming', emoji: '🎬' },
    { name: 'Apple TV+', cancel_url: 'https://tv.apple.com/settings', category: 'streaming', emoji: '🎬' },
    { name: 'Paramount+', cancel_url: 'https://www.paramountplus.com/account', category: 'streaming', emoji: '🎬' },
    { name: 'Star+', cancel_url: 'https://www.starplus.com/account', category: 'streaming', emoji: '🎬' },
    { name: 'Crunchyroll', cancel_url: 'https://www.crunchyroll.com/account', category: 'streaming', emoji: '🎬' },
    { name: 'Mubi', cancel_url: 'https://mubi.com/account', category: 'streaming', emoji: '🎬' },
    { name: 'Plex', cancel_url: 'https://www.plex.tv/plex-pass', category: 'streaming', emoji: '🎬' },

    // Música
    { name: 'Spotify', cancel_url: 'https://www.spotify.com/account/subscription', category: 'music', emoji: '🎵' },
    { name: 'Apple Music', cancel_url: 'https://music.apple.com/account', category: 'music', emoji: '🎵' },
    { name: 'YouTube Music', cancel_url: 'https://music.youtube.com/paid_memberships', category: 'music', emoji: '🎵' },
    { name: 'Tidal', cancel_url: 'https://account.tidal.com', category: 'music', emoji: '🎵' },
    { name: 'Deezer', cancel_url: 'https://www.deezer.com/account', category: 'music', emoji: '🎵' },
    { name: 'Amazon Music', cancel_url: 'https://www.amazon.com/mc', category: 'music', emoji: '🎵' },

    // Gaming
    { name: 'Xbox Game Pass', cancel_url: 'https://account.microsoft.com/services', category: 'gaming', emoji: '🎮' },
    { name: 'PlayStation Plus', cancel_url: 'https://www.playstation.com/account/subscriptions', category: 'gaming', emoji: '🎮' },
    { name: 'Nintendo Online', cancel_url: 'https://accounts.nintendo.com/profile/subscriptions', category: 'gaming', emoji: '🎮' },
    { name: 'EA Play', cancel_url: 'https://myaccount.ea.com/cp-ui/subscriptions', category: 'gaming', emoji: '🎮' },
    { name: 'Steam', cancel_url: 'https://store.steampowered.com/subscribe', category: 'gaming', emoji: '🎮' },
    { name: 'Ubisoft+', cancel_url: 'https://store.ubisoft.com/ubisoftplus', category: 'gaming', emoji: '🎮' },

    // Software
    { name: 'Adobe Creative', cancel_url: 'https://account.adobe.com/plans', category: 'software', emoji: '💻' },
    { name: 'Microsoft 365', cancel_url: 'https://account.microsoft.com/services', category: 'software', emoji: '💻' },
    { name: 'Notion', cancel_url: 'https://www.notion.so/profile/billing', category: 'software', emoji: '💻' },
    { name: 'Figma', cancel_url: 'https://www.figma.com/settings/billing', category: 'software', emoji: '💻' },
    { name: 'Canva', cancel_url: 'https://www.canva.com/settings/billing', category: 'software', emoji: '💻' },
    { name: 'Slack', cancel_url: 'https://app.slack.com/plans', category: 'software', emoji: '💻' },
    { name: 'Zoom', cancel_url: 'https://zoom.us/billing', category: 'software', emoji: '💻' },
    { name: 'Loom', cancel_url: 'https://www.loom.com/settings/subscriptions', category: 'software', emoji: '💻' },
    { name: 'Grammarly', cancel_url: 'https://account.grammarly.com/subscription', category: 'software', emoji: '💻' },
    { name: 'LastPass', cancel_url: 'https://lastpass.com/subscription', category: 'software', emoji: '💻' },
    { name: 'Dashlane', cancel_url: 'https://app.dashlane.com/settings/subscription', category: 'software', emoji: '💻' },
    { name: '1Password', cancel_url: 'https://my.1password.com/billing', category: 'software', emoji: '💻' },
    { name: 'Evernote', cancel_url: 'https://www.evernote.com/Billing.action', category: 'software', emoji: '💻' },
    { name: 'Linear', cancel_url: 'https://linear.app/settings/billing', category: 'software', emoji: '💻' },
    { name: 'Jira', cancel_url: 'https://admin.atlassian.com', category: 'software', emoji: '💻' },
    { name: 'Confluence', cancel_url: 'https://admin.atlassian.com', category: 'software', emoji: '💻' },
    { name: 'Trello', cancel_url: 'https://trello.com/billing', category: 'software', emoji: '💻' },
    { name: 'Asana', cancel_url: 'https://app.asana.com/admin', category: 'software', emoji: '💻' },
    { name: 'Monday.com', cancel_url: 'https://monday.com/account-settings/billing', category: 'software', emoji: '💻' },
    { name: 'Webflow', cancel_url: 'https://webflow.com/dashboard/account/billing', category: 'software', emoji: '💻' },
    { name: 'Framer', cancel_url: 'https://framer.com/account/billing', category: 'software', emoji: '💻' },

    // Cloud
    { name: 'Google One', cancel_url: 'https://one.google.com/storage', category: 'cloud', emoji: '☁️' },
    { name: 'Google Workspace', cancel_url: 'https://admin.google.com/ac/billing', category: 'cloud', emoji: '☁️' },
    { name: 'iCloud+', cancel_url: 'https://appleid.apple.com/account/manage', category: 'cloud', emoji: '☁️' },
    { name: 'OneDrive', cancel_url: 'https://account.microsoft.com/services', category: 'cloud', emoji: '☁️' },
    { name: 'Dropbox', cancel_url: 'https://www.dropbox.com/account/plan', category: 'cloud', emoji: '☁️' },
    { name: 'Box', cancel_url: 'https://app.box.com/account', category: 'cloud', emoji: '☁️' },
    { name: 'AWS', cancel_url: 'https://console.aws.amazon.com/billing', category: 'cloud', emoji: '☁️' },
    { name: 'Google Cloud', cancel_url: 'https://console.cloud.google.com/billing', category: 'cloud', emoji: '☁️' },
    { name: 'Vercel', cancel_url: 'https://vercel.com/account/billing', category: 'cloud', emoji: '☁️' },
    { name: 'Netlify', cancel_url: 'https://app.netlify.com/teams/billing', category: 'cloud', emoji: '☁️' },
    { name: 'Supabase', cancel_url: 'https://supabase.com/dashboard/account/billing', category: 'cloud', emoji: '☁️' },
    { name: 'Railway', cancel_url: 'https://railway.app/account/billing', category: 'cloud', emoji: '☁️' },
    { name: 'PlanetScale', cancel_url: 'https://app.planetscale.com/settings/billing', category: 'cloud', emoji: '☁️' },
    { name: 'MongoDB Atlas', cancel_url: 'https://cloud.mongodb.com/v2/billing', category: 'cloud', emoji: '☁️' },

    // IA
    { name: 'ChatGPT Plus', cancel_url: 'https://chat.openai.com/account/billing', category: 'ai', emoji: '🤖' },
    { name: 'ChatGPT Pro', cancel_url: 'https://chat.openai.com/account/billing', category: 'ai', emoji: '🤖' },
    { name: 'Claude Pro', cancel_url: 'https://claude.ai/settings/billing', category: 'ai', emoji: '🤖' },
    { name: 'Claude', cancel_url: 'https://claude.ai/settings/billing', category: 'ai', emoji: '🤖' },
    { name: 'Gemini Advanced', cancel_url: 'https://gemini.google.com/advanced', category: 'ai', emoji: '🤖' },
    { name: 'Copilot', cancel_url: 'https://github.com/settings/billing', category: 'ai', emoji: '🤖' },
    { name: 'GitHub Copilot', cancel_url: 'https://github.com/settings/billing', category: 'ai', emoji: '🤖' },
    { name: 'Midjourney', cancel_url: 'https://www.midjourney.com/account', category: 'ai', emoji: '🤖' },
    { name: 'Leonardo AI', cancel_url: 'https://app.leonardo.ai/settings/billing', category: 'ai', emoji: '🤖' },
    { name: 'Suno', cancel_url: 'https://suno.com/account/billing', category: 'ai', emoji: '🤖' },
    { name: 'Udio', cancel_url: 'https://www.udio.com/account', category: 'ai', emoji: '🤖' },
    { name: 'ElevenLabs', cancel_url: 'https://elevenlabs.io/subscription', category: 'ai', emoji: '🤖' },
    { name: 'Runway', cancel_url: 'https://app.runwayml.com/account/plans', category: 'ai', emoji: '🤖' },
    { name: 'Pika', cancel_url: 'https://pika.art/account', category: 'ai', emoji: '🤖' },
    { name: 'Perplexity', cancel_url: 'https://www.perplexity.ai/settings/account', category: 'ai', emoji: '🤖' },
    { name: 'Grok', cancel_url: 'https://x.com/i/premium_sign_up', category: 'ai', emoji: '🤖' },
    { name: 'Jasper', cancel_url: 'https://app.jasper.ai/billing', category: 'ai', emoji: '🤖' },
    { name: 'Copy.ai', cancel_url: 'https://app.copy.ai/account/billing', category: 'ai', emoji: '🤖' },
    { name: 'Notion AI', cancel_url: 'https://www.notion.so/profile/billing', category: 'ai', emoji: '🤖' },
    { name: 'Cursor', cancel_url: 'https://www.cursor.com/settings', category: 'ai', emoji: '🤖' },
    { name: 'Windsurf', cancel_url: 'https://codeium.com/account/billing', category: 'ai', emoji: '🤖' },
    { name: 'Replit', cancel_url: 'https://replit.com/account/billing', category: 'ai', emoji: '🤖' },
    { name: 'Stability AI', cancel_url: 'https://platform.stability.ai/account/credits', category: 'ai', emoji: '🤖' },
    { name: 'Hugging Face', cancel_url: 'https://huggingface.co/settings/billing', category: 'ai', emoji: '🤖' },
    { name: 'Cohere', cancel_url: 'https://dashboard.cohere.com/billing', category: 'ai', emoji: '🤖' },
    { name: 'Anthropic API', cancel_url: 'https://console.anthropic.com/settings/billing', category: 'ai', emoji: '🤖' },
    { name: 'OpenAI API', cancel_url: 'https://platform.openai.com/account/billing', category: 'ai', emoji: '🤖' },
    { name: 'Kling AI', cancel_url: 'https://klingai.com/account', category: 'ai', emoji: '🤖' },
    { name: 'Hailuo AI', cancel_url: 'https://hailuoai.com/account', category: 'ai', emoji: '🤖' },
    { name: 'InVideo AI', cancel_url: 'https://invideo.io/account/billing', category: 'ai', emoji: '🤖' },
    { name: 'Descript', cancel_url: 'https://www.descript.com/account/billing', category: 'ai', emoji: '🤖' },
    { name: 'Synthesia', cancel_url: 'https://app.synthesia.io/account/billing', category: 'ai', emoji: '🤖' },

    // Noticias
    { name: 'The New York Times', cancel_url: 'https://myaccount.nytimes.com/seg', category: 'news', emoji: '📰' },
    { name: 'The Washington Post', cancel_url: 'https://account.washingtonpost.com', category: 'news', emoji: '📰' },
    { name: 'El País', cancel_url: 'https://elpais.com/subscriptions', category: 'news', emoji: '📰' },
    { name: 'The Economist', cancel_url: 'https://www.economist.com/account', category: 'news', emoji: '📰' },
    { name: 'Substack', cancel_url: 'https://substack.com/account/subscriptions', category: 'news', emoji: '📰' },

    // Fitness
    { name: 'Peloton', cancel_url: 'https://members.onepeloton.com/profile/subscription', category: 'fitness', emoji: '💪' },
    { name: 'Calm', cancel_url: 'https://www.calm.com/subscribe', category: 'fitness', emoji: '💪' },
    { name: 'Headspace', cancel_url: 'https://www.headspace.com/account', category: 'fitness', emoji: '💪' },
    { name: 'Strava', cancel_url: 'https://www.strava.com/settings/subscription', category: 'fitness', emoji: '💪' },
    { name: 'Nike Training', cancel_url: 'https://www.nike.com/membership', category: 'fitness', emoji: '💪' },

    // Comida
    { name: 'Rappi Prime', cancel_url: 'https://www.rappi.com/prime', category: 'food', emoji: '🍔' },
    { name: 'Uber One', cancel_url: 'https://www.uber.com/account/uber-one', category: 'food', emoji: '🍔' },
    { name: 'DoorDash', cancel_url: 'https://www.doordash.com/account/dashpass', category: 'food', emoji: '🍔' },

    // Herramientas y otros
    { name: 'Book Bolt', cancel_url: 'https://bookbolt.io/account', category: 'software', emoji: '💻' },
    { name: 'NinjaSuite', cancel_url: 'https://ninjasuite.us/account', category: 'software', emoji: '💻' },
    { name: 'Hotmart', cancel_url: 'https://app.hotmart.com/account', category: 'other', emoji: '📦' },
    { name: 'Amazon KDP', cancel_url: 'https://kdp.amazon.com', category: 'other', emoji: '📦' },
]

// Buscar servicio por nombre (búsqueda parcial)
export function findService(name: string): KnownService | null {
    if (!name || name.length < 2) return null
    const lower = name.toLowerCase()
    return KNOWN_SERVICES.find(s =>
        s.name.toLowerCase().includes(lower) ||
        lower.includes(s.name.toLowerCase())
    ) ?? null
}