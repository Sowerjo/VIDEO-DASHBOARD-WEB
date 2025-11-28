export function getYouTubeId(url: string): string | null {
  if (!url) return null
  try {
    const u = new URL(url)
    const v = u.searchParams.get('v')
    if (v) return v
    const host = u.hostname.replace(/^m\./, '')
    const parts = u.pathname.split('/').filter(Boolean)
    if (host.includes('youtu.be')) {
      return parts[0] || null
    }
    if (host.includes('youtube.com')) {
      if (parts[0] === 'embed' && parts[1]) return parts[1]
      if (parts[0] === 'shorts' && parts[1]) return parts[1]
    }
  } catch {}
  const regex = /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([^&\n?#]+)/
  const match = url.match(regex)
  return match ? match[1] : null
}
