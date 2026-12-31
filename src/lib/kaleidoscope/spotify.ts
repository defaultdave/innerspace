/** Turns a pasted playlist link into its plain address, dropping invitations and tracking. Null when it is not a playlist. */
export function playlistAddress(pasted: string): string | null {
  const text = pasted.trim()
  const uri = /^spotify:playlist:([A-Za-z0-9]{22})$/.exec(text)
  if (uri) return `https://open.spotify.com/playlist/${uri[1]}`
  let url: URL
  try { url = new URL(text) } catch { return null }
  if (url.protocol !== 'https:' || url.hostname !== 'open.spotify.com' || url.port !== '') return null
  const path = /^\/(?:intl-[a-z-]+\/)?playlist\/([A-Za-z0-9]{22})\/?$/.exec(url.pathname)
  return path ? `https://open.spotify.com/playlist/${path[1]}` : null
}
