export function haQuanto(ms: number | null, idioma: 'pt' | 'es' = 'pt') {
  if (!ms) return ''
  const s = Math.max(0, Math.round((Date.now() - ms) / 1000))
  const es = idioma === 'es'
  if (s < 60) return es ? 'ahora' : 'agora'
  const m = Math.round(s / 60)
  if (m < 60) return es ? `hace ${m} min` : `há ${m} min`
  const h = Math.round(m / 60)
  if (h < 24) return es ? `hace ${h} h` : `há ${h} h`
  return new Date(ms).toLocaleDateString(es ? 'es' : 'pt-BR')
}
export const hora = (ms: number | null) => (ms ? new Date(ms).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : '')

/** Aceita "@fulano", "fulano" ou link do perfil e devolve "fulano" (ou '' se inválido). */
export function limparInstagram(v: string) {
  let t = v.trim()
  const m = /instagram\.com\/([^/?#]+)/i.exec(t)
  if (m) t = m[1]
  t = t.replace(/^@+/, '').toLowerCase()
  return /^[a-z0-9._]{1,30}$/.test(t) ? t : ''
}

export function idYoutube(v: string) {
  const t = v.trim()
  if (/^[\w-]{11}$/.test(t)) return t
  const m = /(?:v=|youtu\.be\/|embed\/|live\/|shorts\/)([\w-]{11})/.exec(t)
  return m ? m[1] : ''
}

export const formatarNumero = (n: number) => n.toLocaleString('pt-BR')
