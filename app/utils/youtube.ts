export function extractYouTubeId(text: string): string | null {
  if (!text) return null

  const patterns = [
    /youtube\.com\/watch\?v=([a-zA-Z0-9_-]{11})/,
    /youtu\.be\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/
  ]

  for (const p of patterns) {
    const match = text.match(p)
    if (match && match[1]) return match[1]
  }

  return null
}
